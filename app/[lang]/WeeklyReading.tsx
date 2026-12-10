// The reading streams in after the chart (inside <Suspense>), because a new one can take tens of seconds.
// Stored readings are served to anyone; new ones count against the limits in src/reading/cache.ts.
import { headers } from "next/headers";
import { getSql } from "@/db";
import type { Chart } from "@/engine/chart";
import { transitsFor } from "@/engine/transits";
import { messages, type Lang } from "@/i18n";
import { allowNewReading, getOrGenerate, type CachedResult } from "@/reading/cache";
import type { Reader } from "@/reading/provider";
import { buildReadingInput } from "@/reading/signals";
import { todayIn } from "@/reading/week";
import { ReadingCard } from "./ReadingCard";

export async function WeeklyReading({ chart, timeZone, lang, reader }: { chart: Chart; timeZone: string; lang: Lang; reader: Reader }) {
  const t = messages(lang);
  // Seven days from today. The birth city's time zone stands in for where the user lives now.
  const start = todayIn(timeZone);
  const input = buildReadingInput(chart, transitsFor(chart, start, 7), lang, start.year);
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  let result: CachedResult;
  try {
    const sql = getSql();
    result = await getOrGenerate(sql, input, reader, () => allowNewReading(sql, ip, new Date()));
  } catch {
    // Model or database down: the chart still shows.
    result = { status: "failed" };
  }
  if (result.reading) return <ReadingCard reading={result.reading} input={input} lang={lang} full={false} />;
  return <p className="muted">{result.status === "limited" ? t.readingBusy : t.readingPending}</p>;
}
