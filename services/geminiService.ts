
import { GoogleGenAI, Type } from "@google/genai";
import { LegoMetadata } from "../types";

export const generateLegoMetadata = async (setNumber: string): Promise<LegoMetadata> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Actúa como un experto consultor de canales de YouTube de LEGO. 
    Tu tarea es investigar y generar metadatos precisos para un vídeo sobre el set de LEGO número: ${setNumber}.
    
    CRÍTICO: La información DEBE corresponder exactamente al estado actual del set ${setNumber} en la web oficial de LEGO España (https://www.lego.com/es-es/).
    
    INSTRUCCIONES DE INVESTIGACIÓN (BÚSQUEDA):
    1. Localiza la página oficial: https://www.lego.com/es-es/product/${setNumber}.
    2. ESTADO DE VENTA (LITERAL): Debes copiar TEXTUALMENTE la palabra o frase que aparece justo DEBAJO del precio en la web de lego.com/es-es. 
       - Ejemplos de lo que debes buscar y poner literalmente: "Agotado", "Ya disponible", "Pendientes", "Próximamente", "Agotado temporalmente", "Retirado".
       - Si además aparece una etiqueta de "Próxima retirada" en la ficha, inclúyelo también (ej: "Agotado - Próxima retirada").
       - NO traduzcas ni resumas, usa el término exacto de la web.
    
    INSTRUCCIONES DE FORMATO:
    1. TÍTULO: Crea un título SEO irresistible con emojis que incluya el nombre oficial del set.
    2. DESCRIPCIÓN: Una descripción de YouTube completa y profesional. 
       ESTRUCTURA OBLIGATORIA: 
       - Cuerpo de la descripción detallado.
       - UN SALTO DE LÍNEA DOBLE (presiona enter dos veces, dejando un espacio vacío real) justo antes de los hashtags.
       - Sección de hashtags al final (mínimo 3).
    3. ETIQUETAS: Lista de palabras clave separadas por comas.
    4. DATOS TÉCNICOS: 
       - Nombre oficial exacto.
       - Tema (Star Wars, Technic, Icons, etc.).
       - Año de lanzamiento.
       - Número de piezas.
       - Precio oficial en España (€).
       - PRECIO POR PIEZA: Calcula el precio oficial dividido por el número de piezas.
       - ESTADO DE VENTA: EL TEXTO LITERAL que aparece bajo el precio en lego.com/es-es.
    5. ANÁLISIS: Proporciona 3 Pros y 3 Contras reales basados en la construcción y diseño de este set específico.
    
    Todo el contenido debe estar en ESPAÑOL.`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          tags: { type: Type.STRING },
          setFacts: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              theme: { type: Type.STRING },
              year: { type: Type.STRING },
              pieces: { type: Type.STRING },
              price: { type: Type.STRING },
              pricePerPiece: { type: Type.STRING },
              saleStatus: { type: Type.STRING }
            },
            required: ["name", "theme", "year", "pieces", "price", "pricePerPiece", "saleStatus"]
          },
          pros: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          cons: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["title", "description", "tags", "setFacts", "pros", "cons"]
      }
    }
  });

  let result;
  try {
    result = JSON.parse(response.text || "{}");
  } catch (e) {
    throw new Error("Error al procesar la respuesta de la IA. Por favor, intenta de nuevo.");
  }
  
  const sources: { title: string; uri: string; }[] = [];
  const grounding = response.candidates?.[0]?.groundingMetadata;
  if (grounding?.groundingChunks) {
    grounding.groundingChunks.forEach((chunk: any) => {
      if (chunk.web) {
        sources.push({ title: chunk.web.title || 'Información de LEGO', uri: chunk.web.uri });
      }
    });
  }

  return { ...result, sources };
};
