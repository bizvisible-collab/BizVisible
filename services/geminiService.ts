import { GoogleGenAI } from "@google/genai";
import { DailyStats, FinancialGoal, Habit } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateScriptRefinement = async (
  audience: string,
  objection: string,
  context: string
): Promise<string> => {
  try {
    const prompt = `
      Sou um consultor imobiliário da Keller Williams (KW).
      Preciso de uma resposta curta, empática e persuasiva para um script de vendas.
      
      Público Alvo: ${audience}
      Objeção do Cliente: "${objection}"
      Contexto da conversa: ${context}

      A resposta deve seguir o modelo KW: validar a objeção, isolar se é a única questão, e fechar para uma reunião.
      Responda em Português de Portugal. Apenas o texto do script.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Não foi possível gerar o script no momento.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Erro ao conectar com a IA. Tente novamente.";
  }
};

export const getDailyCoaching = async (
  stats: DailyStats,
  financials: FinancialGoal,
  habits: Habit[]
): Promise<string> => {
  try {
    const habitsSummary = habits.length > 0
      ? habits.map(h => `- ${h.name}: Streak de ${h.streak} dias`).join('\n')
      : "O utilizador ainda não definiu hábitos de identidade.";

    const prompt = `
      Atue como um coach de produtividade imobiliária de alta performance (estilo Gary Keller / The One Thing).
      
      CONTEXTO FINANCEIRO:
      - Meta Financeira Anual: €${financials.target}
      - Ganho Acumulado: €${financials.earned}
      - Faltam: €${financials.target - financials.earned}
      
      PRODUTIVIDADE DE HOJE:
      - Contactos feitos: ${stats.contacts}
      - Angariações: ${stats.listings}
      - Compradores: ${stats.buyers}
      
      HÁBITOS DE IDENTIDADE (Desafio 90 dias):
      ${habitsSummary}
      
      INSTRUÇÃO:
      Dê-me 3 conselhos práticos e diretos.
      1. Analise se a disciplina nos hábitos está a refletir-se nos resultados. Se os hábitos falham, a consistência nas vendas também falha.
      2. Se os números de "Contactos" forem baixos, seja duro sobre a geração de leads.
      3. Dê uma ação concreta para fazer AGORA.
      
      Responda em Português de Portugal. Use Markdown (negritos, listas). Seja conciso e motivador.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Vamos focar nos contactos hoje!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Foque na geração de leads. É a única coisa que move o seu negócio hoje.";
  }
};