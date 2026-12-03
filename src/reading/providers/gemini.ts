// Gemini through the official @google/genai SDK, with the WeeklyReading JSON schema as the response schema.
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import type { CallModel } from "../generate";
import { WeeklyReading } from "../validate";
import type { Usage } from "./claude";

const SCHEMA = z.toJSONSchema(WeeklyReading);

export function geminiCaller(opts: { model: string; apiKey?: string; onUsage?: (u: Usage) => void }): CallModel {
  const ai = new GoogleGenAI({ apiKey: opts.apiKey ?? process.env.GEMINI_API_KEY });
  return async (system, messages) => {
    const response = await ai.models.generateContent({
      model: opts.model,
      contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
      config: { systemInstruction: system, responseMimeType: "application/json", responseJsonSchema: SCHEMA },
    });
    const u = response.usageMetadata;
    opts.onUsage?.({ inputTokens: u?.promptTokenCount ?? 0, outputTokens: (u?.candidatesTokenCount ?? 0) + (u?.thoughtsTokenCount ?? 0) });
    return response.text ?? "";
  };
}
