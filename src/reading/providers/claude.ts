// Claude through the official SDK. Structured output keeps the reply to the WeeklyReading shape; the validator
// still checks the content. Server-side fallback re-runs a refused request on another model.
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { CallModel } from "../generate";
import { WeeklyReading } from "../validate";

export interface Usage {
  inputTokens: number;
  outputTokens: number;
}

export function claudeCaller(opts: {
  model?: string;
  effort?: "low" | "medium" | "high";
  client?: Anthropic;
  onUsage?: (u: Usage) => void;
} = {}): CallModel {
  const client = opts.client ?? new Anthropic();
  return async (system, messages) => {
    const response = await client.beta.messages.create({
      model: opts.model ?? "claude-opus-5-5",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system,
      messages,
      output_config: { effort: opts.effort ?? "medium", format: zodOutputFormat(WeeklyReading) },
    });
    opts.onUsage?.({ inputTokens: response.usage.input_tokens, outputTokens: response.usage.output_tokens });
    // A refusal by every model in the chain: no text, so the reading fails validation and is not shown.
    if (response.stop_reason === "refusal") return "";
    return response.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  };
}
