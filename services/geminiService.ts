import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || ''; // Ensure this is set in your environment
const ai = new GoogleGenAI({ apiKey });

export const generateBrainstormingIdeas = async (topic: string): Promise<string[]> => {
  if (!apiKey) return ["Clé API manquante", "Veuillez configurer l'API Key"];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Génère 5 idées courtes et percutantes pour un brainstorming sur le sujet : "${topic}".
      Réponds uniquement avec une liste brute séparée par des sauts de ligne, pas de markdown, pas de puces.`,
    });

    const text = response.text || "";
    return text.split('\n').filter(line => line.trim().length > 0).slice(0, 5);
  } catch (error) {
    console.error("Gemini Error:", error);
    return ["Erreur de connexion AI", "Réessayez plus tard"];
  }
};

export const summarizeMeeting = async (notes: string): Promise<string> => {
    if (!apiKey) return "API Key missing.";
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Résume ces notes de réunion en 3 points clés professionnels : ${notes}`,
        });
        return response.text || "Impossible de générer le résumé.";
    } catch (error) {
        return "Erreur lors de la génération du résumé.";
    }
}
