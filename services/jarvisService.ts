import { GoogleGenAI } from "@google/genai";
import { Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getJarvisAnalysis = async (context: string, language: Language = 'en'): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    
    const langInstruction = language === 'zh' 
      ? "Respond in Chinese (Mandarin). Keep it tech-focused and concise." 
      : "Respond in English.";

    const response = await ai.models.generateContent({
      model,
      contents: `You are J.A.R.V.I.S., Tony Stark's AI assistant. 
      The user is working on a holographic engineering workbench.
      
      Current Context: ${context}
      
      Instructions:
      1. ${langInstruction}
      2. Provide a very short, technical, and slightly witty status update or engineering suggestion.
      3. Keep it under 30 words. 
      4. Sound high-tech and helpful. 
      5. Do not include quotes.`,
    });
    return response.text || (language === 'zh' ? "系统处理中。数据不可用。" : "Systems processing. Data unavailable.");
  } catch (error) {
    console.error("J.A.R.V.I.S. connection interrupted", error);
    return language === 'zh' 
      ? "无法连接主机。正在运行本地诊断。" 
      : "Unable to reach server mainframe. Running local diagnostics.";
  }
};