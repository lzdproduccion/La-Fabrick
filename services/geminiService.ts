
import { GoogleGenAI, Type } from "@google/genai";
import { LegoMetadata } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateLegoMetadata = async (setNumber: string): Promise<LegoMetadata> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Genera información optimizada para YouTube sobre el set de LEGO número ${setNumber}. 
    
    INSTRUCCIONES CRÍTICAS:
    1. Utiliza información oficial de https://www.lego.com/es-es para ser preciso con los detalles del set (piezas, minifiguras, funciones).
    2. TÍTULO: Debe ser muy emocionante y entusiasta (estilo clickbait de calidad). Usa palabras como "¡INCREÍBLE!", "EL MEJOR", "ÉPICO", "IMPRESCINDIBLE".
    3. DESCRIPCIÓN: Escribe 3-4 párrafos cortos y atractivos. 
    4. HASHTAGS: Añade un SALTO DE LÍNEA doble antes de la lista de hashtags al final de la descripción.
    5. ETIQUETAS: Una lista de palabras clave separadas por comas.

    Ejemplo de Título con Emoción:
    ¡El MEJOR SET de Navidad! 🎅🛷 LEGO 40499 Trineo de Papá Noel | ¡Review Épica!
    
    Busca el set ${setNumber} y genera el contenido en español.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: "Título SEO optimizado con mucha emoción y emojis. Incluye el número de set."
          },
          description: {
            type: Type.STRING,
            description: "Descripción detallada. IMPORTANTE: Deja un espacio en blanco (salto de línea) antes de los hashtags."
          },
          tags: {
            type: Type.STRING,
            description: "Etiquetas separadas por comas."
          }
        },
        required: ["title", "description", "tags"],
        propertyOrdering: ["title", "description", "tags"]
      }
    }
  });

  const result = JSON.parse(response.text || "{}");
  return result as LegoMetadata;
};
