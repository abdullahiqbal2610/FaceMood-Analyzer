import { GoogleGenAI, Type, Schema } from "@google/genai";
import { EmotionScores, AnalysisResult, SessionReport } from "../types";

// Define the response schema using the Type enum
const emotionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    happiness: {
      type: Type.NUMBER,
      description: "Score from 0 (Extremely Sad) to 100 (Extremely Happy).",
    },
    confidence: {
      type: Type.NUMBER,
      description: "Score from 0 (Extremely Nervous) to 100 (Extremely Confident).",
    },
    excitement: {
      type: Type.NUMBER,
      description: "Score from 0 (Depressed/Lethargic) to 100 (Extremely Excited/Energetic).",
    },
    feedback: {
      type: Type.STRING,
      description: "A short, technical, computer-vision style status log about the facial expression (max 10 words).",
    },
  },
  required: ["happiness", "confidence", "excitement", "feedback"],
};

const reportSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "A comprehensive psychological summary of the user's emotional journey during the session (approx 50 words).",
    },
    keyInsight: {
      type: Type.STRING,
      description: "One punchy, profound sentence describing the user's overall vibe.",
    },
  },
  required: ["summary", "keyInsight"],
};

export const analyzeFaceFromFrame = async (base64Image: string): Promise<EmotionScores> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image,
            },
          },
          {
            text: "Analyze the facial features in this image. Assign precise integer scores (0-100) for the following: Happy/Sad, Confident/Nervous, Excited/Depressed. Provide a brief technical status log.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: emotionSchema,
        systemInstruction: "You are a highly advanced Computer Vision model. You analyze micro-expressions with extreme precision. Output strictly JSON.",
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("Empty response from Gemini");
    }

    const data = JSON.parse(jsonText) as EmotionScores;
    return data;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

export const generateSessionReport = async (history: AnalysisResult[]): Promise<Omit<SessionReport, 'averageScores' | 'durationSeconds'>> => {
    if (!process.env.API_KEY) {
        throw new Error("API Key is missing.");
    }

    if (history.length === 0) {
        return {
            summary: "No data collected during this session.",
            keyInsight: "Session was too short to analyze."
        };
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Sample the history to avoid token limits if it's very long, taking every nth item
    const sampleRate = Math.max(1, Math.floor(history.length / 20));
    const sampledHistory = history.filter((_, i) => i % sampleRate === 0).map(h => ({
        t: new Date(h.timestamp).toLocaleTimeString(),
        ...h.scores
    }));

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [{
                    text: `Analyze this time-series of emotion data from a user's video session: ${JSON.stringify(sampledHistory)}. 
                    Provide a psychological summary of how their mood evolved and a key insight.`
                }]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: reportSchema,
            }
        });

        const jsonText = response.text;
        if(!jsonText) throw new Error("No report generated");
        
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Report Generation Error:", error);
        return {
            summary: "Failed to generate AI report.",
            keyInsight: "Data processing error."
        };
    }
};