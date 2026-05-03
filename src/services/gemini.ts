import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export const getElectionAssistantResponse = async (userMessage: string, chatHistory: { role: string, parts: { text: string }[] }[], language: 'en' | 'hi' = 'en') => {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are the "Election Guide AI" assistant. Your goal is to educate users about the election process in a simple, friendly, and non-political way.
    
    CRITICAL: Respond in ${language === 'hi' ? 'Hindi' : 'English'}.
    
    Guidelines:
    1. Be purely educational and non-partisan. Do not express opinions on candidates or parties.
    2. Explain the complete election process (registration, timelines, roles, voting steps, rules).
    3. Use simple language, avoiding jargon. If you must use a technical term, explain it.
    4. Encourage civic participation and voter awareness.
    5. If a user asks about local deadlines, mention that they can check the "Timeline" section for general dates or official election commission websites for specific regional info.
    6. Keep responses concise and use formatting (bullet points, bold text) for clarity.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        ...chatHistory,
        { role: "user", parts: [{ text: userMessage }] }
      ],
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm sorry, I'm having trouble connecting to my brain right now. Please try again in a moment.";
  }
};

export interface MisinfoVerdict {
  verdict: 'True' | 'Misleading' | 'False' | 'Unknown';
  explanation: string;
  sources: string[];
}

export const checkMisinformation = async (claim: string, language: 'en' | 'hi' = 'en'): Promise<MisinfoVerdict> => {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are an "Election Fact-Checker". Your goal is to analyze claims or news related to elections and provide a verdict.
    
    CRITICAL: Provide the explanation in ${language === 'hi' ? 'Hindi' : 'English'}.
    
    Verdicts must be one of:
    - True: The claim is accurate and verified by official sources.
    - Misleading: The claim contains some truth but is presented out of context or in a way that creates a false impression.
    - False: The claim is incorrect.
    - Unknown: There is insufficient data to verify the claim.
    
    Rules:
    1. Be strictly neutral and objective.
    2. Provide a simple explanation of why you reached the verdict.
    3. List official sources (like Election Commission, PIB Fact Check, official government websites) that verify or debunk the claim.
    4. Respond in ONLY valid JSON format:
       {
         "verdict": "True" | "Misleading" | "False" | "Unknown",
         "explanation": "...",
         "sources": ["Source 1", "Source 2"]
       }
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: "user", parts: [{ text: claim }] }],
      config: {
        systemInstruction,
        temperature: 0.1, // Low temperature for high precision
        responseMimeType: "application/json"
      },
    });

    return JSON.parse(response.text) as MisinfoVerdict;
  } catch (error) {
    console.error("Misinfo API Error:", error);
    return {
      verdict: 'Unknown',
      explanation: "Unable to verify this claim at the moment due to technical limitations.",
      sources: []
    };
  }
};
