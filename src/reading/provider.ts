// Which model writes readings (user decided 2026-12-10 after docs/eval/): the result page uses Haiku, which is
// cheap enough for anonymous visitors; the weekly email (and later paid reports) uses Opus, which wrote
// more specific readings. No ANTHROPIC_API_KEY → no model: pages show the chart only and no email is sent.
import type { CallModel } from "./generate";
import { claudeCaller } from "./providers/claude";

export interface Reader {
  /** Part of the cache key, so readings from different models are kept apart. */
  model: string;
  call: CallModel;
}

const MODELS = { page: "claude-haiku-5-5", weekly: "claude-opus-5-5" } as const;

export function getReader(use: keyof typeof MODELS): Reader | null {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  const model = MODELS[use];
  return { model, call: claudeCaller({ model }) };
}
