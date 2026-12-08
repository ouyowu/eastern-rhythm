// The model behind readings. None is connected until the Claude / Gemini eval picks one (see CLAUDE.md),
// so pages show the chart alone.
import type { CallModel } from "./generate";

export function getCallModel(): CallModel | null {
  return null;
}
