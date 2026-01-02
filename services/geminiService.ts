
import { GoogleGenAI } from "@google/genai";
import { Trade } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

/**
 * Enhanced trade analysis service using Gemini 3 Pro for complex reasoning.
 * Analyzes technical performance, psychological biases, and risk management.
 */
export const analyzeTrades = async (trades: Trade[]): Promise<string> => {
  if (trades.length === 0) return "Add some trades to get AI insights!";

  // Prepare a more detailed summary for the AI
  const tradeDataSummary = trades.map(t => ({
    entryDate: t.entryDate,
    exitDate: t.exitDate,
    symbol: t.symbol,
    type: t.type,
    status: t.status,
    pnl: t.profit,
    rationale: t.rationale,
    tags: t.tags
  }));

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `You are a world-class Quantitative Trading Analyst and Performance Coach. 
      Analyze my recent trading performance based on the provided logs and rationale.
      
      Trades Data: ${JSON.stringify(tradeDataSummary)}
      
      Please provide your analysis in the following structure:
      
      1. PERFORMANCE SCORE: A score from 0-100 based on consistency and risk management.
      2. PSYCHOLOGICAL EDGE: Identify any cognitive biases or emotional patterns (like FOMO, revenge trading, or hesitation) appearing in my rationale.
      3. TECHNICAL CONSISTENCY: Are my entries and exits logical? Am I following a clear system or is it erratic?
      4. RISK ANALYSIS: Evaluate the impact of my losses vs wins.
      5. ACTIONABLE ROADMAP: Provide 3 high-impact, specific tasks to improve my performance next week.
      
      Keep the tone professional, direct, and encouraging. Use clear headers and bullet points.`,
      config: {
        thinkingConfig: { thinkingBudget: 4000 },
        temperature: 0.8,
        maxOutputTokens: 2000,
      }
    });

    return response.text || "The analysis was inconclusive. Try logging more trades with detailed rationales.";
  } catch (error) {
    console.error("AI Analysis Error:", error);
    if (error instanceof Error && error.message.includes("API key")) {
      return "Error: Invalid or missing API key. Please check your configuration.";
    }
    return "The trading coach is currently processing data or temporarily unavailable. Please try again shortly.";
  }
};
