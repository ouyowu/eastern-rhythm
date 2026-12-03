// Ask the model, validate, and ask again with the failures listed. The model call is passed in so the
// provider (Claude or Gemini) can be chosen by the planned eval without touching this loop.
import { retryMessage, SYSTEM_PROMPT, userMessage } from "./prompt";
import type { ReadingInput } from "./signals";
import { validateReading, type WeeklyReading } from "./validate";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
export type CallModel = (system: string, messages: ChatMessage[]) => Promise<string>;

export interface GenerateResult {
  reading?: WeeklyReading;
  attempts: number;
  /** Issues from each failed attempt, for the eval and for logs. */
  failures: string[][];
}

const MAX_ATTEMPTS = 3;

function parseJson(text: string): unknown {
  const body = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try {
    return JSON.parse(body);
  } catch {
    return undefined;
  }
}

export async function generateWeeklyReading(input: ReadingInput, call: CallModel): Promise<GenerateResult> {
  const messages: ChatMessage[] = [{ role: "user", content: userMessage(input) }];
  const failures: string[][] = [];
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const text = await call(SYSTEM_PROMPT, messages);
    const json = parseJson(text);
    const { reading, issues } = json === undefined ? { reading: undefined, issues: ["Output is not valid JSON."] } : validateReading(json, input);
    if (reading) return { reading, attempts: attempt, failures };
    failures.push(issues);
    messages.push({ role: "assistant", content: text }, { role: "user", content: retryMessage(issues) });
  }
  // Nothing unchecked is ever shown: the caller falls back to the chart-only card.
  return { attempts: MAX_ATTEMPTS, failures };
}
