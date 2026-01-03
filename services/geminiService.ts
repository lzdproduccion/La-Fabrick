
import { GoogleGenAI, Type } from "@google/genai";
import { LegoMetadata } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateLegoMetadata = async (setNumber: string): Promise<LegoMetadata> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Genera información optimizada para YouTube sobre el set de LEGO número ${setNumber}. 
    
    INSTRUCCIONES:
    1. Utiliza información REAL de https://www.lego.com/es-es para ser preciso con los detalles.
    2. TÍTULO: Debe ser muy emocionante y entusiasta (estilo clickbait de calidad).
    3. DESCRIPCIÓN: Escribe párrafos atractivos y entusiastas en ESPAÑOL.
    4. HASHTAGS: Añade un SALTO DE PÁGINA (doble salto de línea) antes de la lista de hashtags al final de la descripción.
    5. ETIQUETAS: Una lista de palabras clave separadas por comas.
    
    Busca específicamente el set LEGO ${setNumber} y genera el contenido en español.`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: "Título SEO optimizado con mucha emoción y emojis."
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

  let result;
  try {
    const rawText = response.text || "{}";
    result = JSON.parse(rawText);
  } catch (e) {
    console.error("Error parseando la respuesta de la IA:", e);
    throw new Error("La respuesta recibida no tiene el formato correcto. Inténtalo de nuevo.");
  }
  
  const sources: { title: string; uri: string; }[] = [];
  const grounding = response.candidates?.[0]?.groundingMetadata;
  if (grounding?.groundingChunks) {
    grounding.groundingChunks.forEach((chunk: any) => {
      if (chunk.web && chunk.web.uri) {
        sources.push({ 
          title: chunk.web.title || 'Lego.com', 
          uri: chunk.web.uri 
        });
      }
    });
  }

  return {
    ...result,
    sources: sources.filter((v, i, a) => a.findIndex(t => t.uri === v.uri) === i)
  } as LegoMetadata;
};
