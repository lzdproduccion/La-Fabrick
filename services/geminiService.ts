
import { GoogleGenAI, Type } from "@google/genai";
import { LegoMetadata } from "../types";

export const generateLegoMetadata = async (setNumber: string): Promise<LegoMetadata> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Actúa como un experto consultor de canales de YouTube de LEGO. 
    Tu tarea es investigar y generar metadatos precisos para un vídeo sobre el set de LEGO número: ${setNumber}.
    
    CRÍTICO: La información DEBE corresponder exactamente al set ${setNumber}. 
    Utiliza Google Search para encontrar la página oficial en https://www.lego.com/es-es/${setNumber} o buscar específicamente dentro del dominio lego.com para confirmar el nombre exacto, piezas y precio. No mezcles sets.
    
    INSTRUCCIONES DE FORMATO:
    1. Verifica el nombre oficial, el número de piezas y el precio actual en Euros (€) directamente desde el sitio oficial de LEGO España (lego.com/es-es).
    2. TÍTULO: Crea un título SEO irresistible con emojis que incluya el nombre oficial del set.
    3. DESCRIPCIÓN: Una descripción de YouTube completa y profesional. 
       ESTRUCTURA OBLIGATORIA: 
       - Cuerpo de la descripción con detalles técnicos y opinión.
       - Un salto de línea doble (dos "enters", creando un párrafo vacío).
       - Los hashtags al final del todo.
    4. ETIQUETAS: Lista de palabras clave separadas por comas.
    5. DATOS TÉCNICOS: Nombre oficial exacto del set ${setNumber}, tema (Star Wars, Technic, etc.), año, piezas y precio oficial en España.
    6. ANÁLISIS: Proporciona 3 Pros y 3 Contras reales basados en la construcción y diseño de este set específico.
    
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
              price: { type: Type.STRING }
            },
            required: ["name", "theme", "year", "pieces", "price"]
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
