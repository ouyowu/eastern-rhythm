// Runs the reading loop on 30 fixed charts × 2 languages for one model and writes the results to docs/eval/:
// pass rates and validator issues (JSON) plus every reading as Markdown for the tone rating.
//   pnpm tsx scripts/eval-readings.ts claude [claude-opus-5-5]
//   pnpm tsx scripts/eval-readings.ts gemini <model-id>
//   pnpm tsx scripts/eval-readings.ts claude claude-opus-5-5 2   # pilot: first 2 charts, written as <model>-pilot
// Real API calls cost money; keys come from ANTHROPIC_API_KEY / GEMINI_API_KEY.
import { mkdirSync, writeFileSync } from "node:fs";
import { buildChart } from "../src/engine/chart";
import { CITIES } from "../src/engine/cities";
import { transitsFor } from "../src/engine/transits";
import { generateWeeklyReading } from "../src/reading/generate";
import { claudeCaller, type Usage } from "../src/reading/providers/claude";
import { geminiCaller } from "../src/reading/providers/gemini";
import { buildReadingInput } from "../src/reading/signals";
import { shortDate, messages, type Lang } from "../src/i18n";

const [provider, modelArg, limitArg] = process.argv.slice(2);
if (provider !== "claude" && provider !== "gemini") throw new Error("usage: eval-readings.ts claude|gemini [model]");
if (provider === "gemini" && !modelArg) throw new Error("gemini needs a model id");
const model = modelArg ?? "claude-opus-5-5";

let usage: Usage = { inputTokens: 0, outputTokens: 0 };
let served: string[] = []; // models that answered the calls of the current reading
const onUsage = (u: Usage) => {
  usage = { inputTokens: usage.inputTokens + u.inputTokens, outputTokens: usage.outputTokens + u.outputTokens };
  if (u.servedModel) served.push(u.servedModel);
};
const call = provider === "claude" ? claudeCaller({ model, onUsage }) : geminiCaller({ model, onUsage });

// Fixed pseudo-random charts (mulberry32), so every model sees the same 30.
let seed = 20261207;
const rand = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = <T>(xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
const allCharts = Array.from({ length: 30 }, (_, i) => {
  const city = pick(CITIES);
  return {
    id: i + 1,
    city: city.id,
    birth: {
      date: { year: 1960 + Math.floor(rand() * 46), month: 1 + Math.floor(rand() * 12), day: 1 + Math.floor(rand() * 28) },
      time: i % 3 === 2 ? null : { hour: Math.floor(rand() * 24), minute: Math.floor(rand() * 60) },
      timeZone: city.timeZone,
      longitude: city.longitude,
      gender: rand() < 0.5 ? ("female" as const) : ("male" as const),
    },
  };
});

const charts = limitArg ? allCharts.slice(0, Number(limitArg)) : allCharts;

const WEEK = { year: 2026, month: 12, day: 7 };
const rows = [];
let md = `# Reading eval: ${model}\n\nWeek of 2026-12-07. Rate each reading's tone 1–5 in the margin.\n`;
for (const c of charts) {
  const chart = buildChart(c.birth);
  for (const lang of ["zh-Hant", "en"] as Lang[]) {
    const input = buildReadingInput(chart, transitsFor(chart, WEEK, 7), lang, 2026);
    const before = usage;
    served = [];
    const t0 = Date.now();
    let result, error;
    try {
      result = await generateWeeklyReading(input, call);
    } catch (e) {
      error = String(e);
    }
    const row = {
      chart: c.id, city: c.city, lang, birthTimeKnown: c.birth.time !== null,
      attempts: result?.attempts, passed: !!result?.reading, failures: result?.failures, error,
      // Set only when a fallback model wrote at least one reply: that reading is not the requested model's alone.
      servedBy: served.some((m) => m !== model) ? [...new Set(served)] : undefined,
      ms: Date.now() - t0,
      inputTokens: usage.inputTokens - before.inputTokens, outputTokens: usage.outputTokens - before.outputTokens,
    };
    rows.push(row);
    // A bad key or quota fails every call: stop instead of burning through the list.
    if (rows.length >= 3 && rows.slice(-3).every((r) => r.error)) throw new Error(`three calls in a row failed: ${error}`);
    console.log(`#${c.id} ${lang}: ${row.passed ? `ok after ${row.attempts}` : error ?? "FAILED"} (${row.ms} ms)`);

    const p = Object.values(input.chart.pillars).map((x) => x ?? "—").join(" ");
    md += `\n## #${c.id} ${lang} · ${p}${c.birth.time ? "" : " (no birth time)"}\n\n`;
    const r = result?.reading;
    if (!r) {
      md += `**No valid reading.** ${error ?? JSON.stringify(result?.failures)}\n`;
      continue;
    }
    const t = messages(lang);
    md += `**${r.headline}**\n\n${r.hook}\n\n${r.actions.map((a) => `- ${t.categories[a.category]}: ${a.text}`).join("\n")}\n`;
    if (r.calendar.length) md += `\n${r.calendar.map((x) => `- ${shortDate(x.date, lang)} ${x.title}`).join("\n")}\n`;
    md += `\nTone (1–5): \n`;
  }
}

const n = rows.length;
const issues: Record<string, number> = {};
for (const r of rows) for (const f of r.failures ?? []) for (const i of f) {
  const key = i.replace(/\d+\/\d+|[A-Z][a-z]{2} \d+|"[^"]*"|「[^」]*」/g, "…").slice(0, 80);
  issues[key] = (issues[key] ?? 0) + 1;
}
const summary = {
  model, runs: n,
  firstTryPass: rows.filter((r) => r.passed && r.attempts === 1).length / n,
  finalPass: rows.filter((r) => r.passed).length / n,
  errors: rows.filter((r) => r.error).length,
  fallbackReadings: rows.filter((r) => r.servedBy).length,
  meanAttempts: rows.reduce((s, r) => s + (r.attempts ?? 0), 0) / n,
  medianMs: rows.map((r) => r.ms).sort((a, b) => a - b)[Math.floor(n / 2)],
  ...usage,
  issues: Object.fromEntries(Object.entries(issues).sort((a, b) => b[1] - a[1])),
};
mkdirSync("docs/eval", { recursive: true });
const name = `docs/eval/${model}${limitArg ? "-pilot" : ""}`;
writeFileSync(`${name}.json`, JSON.stringify({ summary, rows }, null, 2) + "\n");
writeFileSync(`${name}.md`, md);
console.log(summary);
