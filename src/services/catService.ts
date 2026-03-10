import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface CatBreed {
  id: string;
  name: string;
  description: string;
  temperament: string;
  origin: string;
  life_span: string;
  wikipedia_url?: string;
}

export interface CatImage {
  id: string;
  url: string;
  width: number;
  height: number;
}

/**
 * Uses Gemini to find the correct breed ID for The Cat API based on user input.
 */
export async function getBreedInfo(breedName: string): Promise<CatBreed | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Find the official breed ID and details for the cat breed: "${breedName}". 
      Return the data in JSON format matching the CatBreed interface. 
      If the breed is not found, return null.
      The ID should be the 4-letter code used by thecatapi.com (e.g., 'abys' for Abyssinian, 'beng' for Bengal).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            temperament: { type: Type.STRING },
            origin: { type: Type.STRING },
            life_span: { type: Type.STRING },
            wikipedia_url: { type: Type.STRING },
          },
          required: ["id", "name", "description", "temperament", "origin", "life_span"],
        },
      },
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text) as CatBreed;
  } catch (error) {
    console.error("Error fetching breed info from Gemini:", error);
    return null;
  }
}

/**
 * Fetches images for a specific breed ID from The Cat API.
 */
export async function getCatImages(breedId: string, limit: number = 6): Promise<CatImage[]> {
  try {
    const response = await fetch(
      `https://api.thecatapi.com/v1/images/search?breed_ids=${breedId}&limit=${limit}`
    );
    if (!response.ok) throw new Error("Failed to fetch images");
    return await response.json();
  } catch (error) {
    console.error("Error fetching cat images:", error);
    return [];
  }
}
