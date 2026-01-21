import { GoogleGenAI, Type } from "@google/genai";
import { Recipe } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateRecipesFromIngredients = async (ingredients: string[]): Promise<Recipe[]> => {
  const model = "gemini-3-flash-preview";

  const prompt = `
    ACTÚA COMO: Un Chef Profesional especializado en cocina rápida para estudiantes y ejecutivos.
    TU TAREA: Generar 5 recetas basadas estrictamente en estos ingredientes: ${ingredients.join(", ")}.

    REGLAS CRÍTICAS:
    1. INGREDIENTES: Debes usar los ingredientes del usuario e incluir otros que sean económicos y fáciles de encontrar en cualquier supermercado (tienda de la esquina).
    2. TONO: Alegre, práctico y motivador.
    3. ESTÉTICA: En la descripción, sugiere una imagen mental que sea 'vívida, brillante y limpia'.
    4. FORMATO: La salida debe ser estrictamente JSON siguiendo el esquema proporcionado.

    DETALLES DE LA RESPUESTA (Mapeo al Esquema JSON):
    - title (name): Nombre creativo de la receta.
    - tiempo (cookTime): Tiempo total en formato texto (ej: "20 min").
    - ingredientes: Genera las cantidades PRE-CALCULADAS para 1, 2 y 3 personas para que la interfaz pueda ajustarlas dinámicamente.
    - instrucciones (steps): Pasos numerados y claros.
    - acompañante (sides): Guarnición sugerida.
    - bebida (drinks): Maridaje simple.
    - tip (tips): Un truco profesional de cocina.
    - categoria: Clasifica la receta (Rápida, Fitness, Comfort, etc).
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              category: { type: Type.STRING, description: "Categoría corta (ej: Rápida, Fitness)" },
              ingredients: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    item: { type: Type.STRING },
                    qty1: { type: Type.STRING, description: "Cantidad para 1 persona" },
                    qty2: { type: Type.STRING, description: "Cantidad para 2 personas" },
                    qty3: { type: Type.STRING, description: "Cantidad para 3 personas" },
                  },
                  required: ["item", "qty1", "qty2", "qty3"]
                }
              },
              prepTime: { type: Type.STRING },
              cookTime: { type: Type.STRING },
              steps: { type: Type.ARRAY, items: { type: Type.STRING } },
              sides: { type: Type.ARRAY, items: { type: Type.STRING } },
              drinks: { type: Type.ARRAY, items: { type: Type.STRING } },
              tips: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["name", "description", "category", "ingredients", "prepTime", "cookTime", "steps", "sides", "drinks", "tips"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const rawRecipes = JSON.parse(text);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recipesWithIds: Recipe[] = rawRecipes.map((r: any, index: number) => ({
      ...r,
      id: `${Date.now()}-${index}`,
    }));

    return recipesWithIds;

  } catch (error) {
    console.error("Error generating recipes:", error);
    throw new Error("El Chef está un poco ocupado. Por favor intenta de nuevo en unos segundos.");
  }
};