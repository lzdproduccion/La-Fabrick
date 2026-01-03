
import { GoogleGenAI, Type } from "@google/genai";
import { LegoMetadata } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateLegoMetadata = async (setNumber: string): Promise<LegoMetadata> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Busca información exacta en https://www.lego.com/es-es sobre el set de LEGO número ${setNumber}. 
    
    INSTRUCCIONES DE CONTENIDO:
    1. TÍTULO: Debe ser muy emocionante, entusiasta y con estilo clickbait de alta calidad. Usa palabras como "¡INCREÍBLE!", "EL MEJOR", "ÉPICO", "IMPRESCINDIBLE".
    2. DESCRIPCIÓN: Escribe párrafos atractivos que describan las funciones y detalles reales del set.
    3. HASHTAGS: Añade un SALTO DE LÍNEA doble antes de la lista de hashtags al final de la descripción.
    4. ETIQUETAS: Una lista de palabras clave separadas por comas.
    
    Asegúrate de que toda la información sea veraz para el set ${setNumber} y en idioma español.`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: "Título SEO muy emocionante con emojis."
          },
          description: {
            type: Type.STRING,
            description: "Descripción detallada con salto de línea antes de los hashtags."
          },
          tags: {
            type: Type.STRING,
            description: "Etiquetas separadas por comas."
          }
        },
        required: ["title", "description", "tags"]
      }
    }
  });

  const result = JSON.parse(response.text || "{}");
  
  // Extraer fuentes para cumplir con las reglas de Google Search Grounding
  const sources: { title: string; uri: string; }[] = [];
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (chunks) {
    chunks.forEach((chunk: any) => {
      if (chunk.web && chunk.web.uri) {
        sources.push({ title: chunk.web.title || 'Lego.com', uri: chunk.web.uri });
      }
    });
  }

  return {
    ...result,
    sources: sources.filter((v, i, a) => a.findIndex(t => t.uri === v.uri) === i) // Unificar fuentes
  } as LegoMetadata;
};
