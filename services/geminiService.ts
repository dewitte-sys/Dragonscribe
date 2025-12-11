import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to determine model based on complexity, defaulting to Flash for speed/cost
const MODEL_NAME = 'gemini-2.5-flash';

export const generateDMContent = async (
  prompt: string, 
  context?: string
): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [
        {
          role: 'user',
          parts: [
            { text: context ? `Context: ${context}\n\nTask: ${prompt}` : prompt }
          ]
        }
      ],
      config: {
        systemInstruction: `You are an expert Dungeon Master for Dungeons & Dragons 5th Edition. 
        Your goal is to assist the user (the DM or player) with creative, rules-accurate, and thematic content.
        
        Guidelines:
        - Keep responses concise and formatted for easy reading during a game session (use bolding, bullet points).
        - If asked for a rule, cite the PHB or DMG mechanics clearly.
        - If asked for creative content (NPCs, descriptions, loot), be evocative but not overly wordy.
        - Format tables using Markdown.
        - Tone: High Fantasy, immersive, helpful.`,
        temperature: 0.8, // Slightly creative
      }
    });

    return response.text || "The spirits are silent (No response text).";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "The connection to the Weave has been severed. (API Error)";
  }
};

export const generateLoot = async (level: number, partySize: number): Promise<string> => {
    return generateDMContent(`Generate a level ${level} loot drop for a party of ${partySize}. Include 1 interesting magical item with a minor quirk.`);
}

export const generateNPC = async (): Promise<string> => {
    return generateDMContent(`Create a random NPC. Include: Name, Race, Class/Occupation, Appearance, Personality Quirk, and one Secret.`);
}