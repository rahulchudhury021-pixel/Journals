
import { GoogleGenAI } from "@google/genai";

const createGenAI = (apiKey: string) => {
  return new GoogleGenAI({ apiKey });
};

export const getTradeAnalysis = async (apiKey: string, prompt: string): Promise<string> => {
  if (!apiKey) {
    return "Please enter your API key to use the AI Analysis feature.";
  }
  try {
    const ai = createGenAI(apiKey);
    const fullPrompt = `
      Analyze the following trading idea: "${prompt}".

      Provide a balanced analysis covering the potential bullish case, bearish case, and key risks to consider.
      Structure your response in markdown.
      Start with a brief summary. Then use headings for "Bullish Case", "Bearish Case", and "Key Risks".
      
      IMPORTANT: Conclude with the disclaimer: "This is not financial advice. All investment decisions should be based on your own research and risk tolerance."
    `;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt
    });
    return response.text;
  } catch (error) {
    console.error("Error fetching trade analysis:", error);
    return "An error occurred while fetching analysis from the AI. Please check that your API key is correct and has the necessary permissions, then try again.";
  }
};

export const getJournalReflection = async (apiKey: string, tradeInfo: { ticker: string, journal: string }): Promise<string> => {
  if (!apiKey) {
    return "Please provide an API key to get an AI reflection.";
  }
  try {
    const ai = createGenAI(apiKey);
    const fullPrompt = `
      Analyze the following trading journal entry for a trade on ${tradeInfo.ticker}.
      Journal entry: "${tradeInfo.journal}"

      Provide a constructive reflection on the trader's mindset and decision-making process. 
      Identify potential emotional biases (like FOMO, confirmation bias), strengths in their strategy, and areas for improvement.
      Keep the tone helpful and analytical. Do not give financial advice.
    `;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt
    });
    return response.text;
  } catch (error) {
    console.error("Error fetching journal reflection:", error);
    return "An error occurred while fetching the AI reflection. Please check your API key.";
  }
};
