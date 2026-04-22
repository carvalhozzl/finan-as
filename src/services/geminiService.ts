import { GoogleGenAI } from "@google/genai";
import { Transaction } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
const MODEL_NAME = "gemini-3-flash-preview";

export const getAutoCategory = async (description: string): Promise<string> => {
  try {
    const prompt = `Classifique a seguinte transação bancária em uma destas categorias: Alimentação, Transporte, Lazer, Saúde, Educação, Moradia, Outros. 
    Descrição: "${description}"
    Responda APENAS o nome da categoria.`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt
    });
    
    return response.text?.trim() || "Outros";
  } catch (error) {
    console.error("Erro ao classificar categoria:", error);
    return "Outros";
  }
};

export const getFinancialInsights = async (transactions: Transaction[]): Promise<string> => {
  try {
    if (transactions.length === 0) return "Comece a registrar seus gastos para receber insights!";

    const dataString = transactions
      .map(t => `${t.date}: ${t.description} - R$ ${t.amount} (${t.category})`)
      .join("\n");

    const prompt = `Aja como um assistente financeiro pessoal amigável. Analise estes gastos e dê um resumo curto (1-2 frases) em linguagem natural sobre o comportamento do usuário. 
    Exemplo: "Você gastou R$ 150 com delivery esta semana, talvez seja hora de cozinhar mais em casa."
    Gastos:
    ${dataString}`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt
    });

    return response.text?.trim() || "Continue assim!";
  } catch (error) {
    console.error("Erro ao gerar insights:", error);
    return "Não foi possível gerar insights no momento.";
  }
};
