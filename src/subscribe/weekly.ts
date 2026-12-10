// The Monday job: for each subscriber whose local Monday 08:00 has come, compute the week, ask the model,
// validate, email. Run hourly (GitHub Action → /api/cron/weekly); each run sends to whoever is due.
import type { Sql } from "@/db";
import { buildChart } from "@/engine/chart";
import { transitsFor } from "@/engine/transits";
import type { SendEmail } from "@/email/send";
import { renderWeeklyEmail } from "@/email/weekly";
import { getOrGenerate, purgeReadings } from "@/reading/cache";
import type { Reader } from "@/reading/provider";
import { buildReadingInput } from "@/reading/signals";
import { dueSubscribers, markSent, purgeUnconfirmed } from "./store";

export interface WeeklyRunOptions {
  sql: Sql;
  send: SendEmail;
  reader: Reader | null;
  now: Date;
  siteUrl: string;
  postalAddress: string;
  /** Per run, to stay inside the function time limit; the rest go out next hour. */
  limit?: number;
}

export interface WeeklyRunResult {
  purged: number;
  sent: number;
  /** No valid reading after retries: skipped for this week, so the model is not called again every hour. */
  skipped: string[];
  /** Model error or email not accepted: retried next run. */
  failed: string[];
  noModel?: true;
}

export async function runWeekly(o: WeeklyRunOptions): Promise<WeeklyRunResult> {
  const result: WeeklyRunResult = { purged: await purgeUnconfirmed(o.sql, o.now), sent: 0, skipped: [], failed: [] };
  await purgeReadings(o.sql, o.now);
  // Nothing unvalidated is ever sent, so without a model nobody is due anything yet.
  if (!o.reader) return { ...result, noModel: true };

  for (const s of await dueSubscribers(o.sql, o.now, o.limit ?? 20)) {
    const [year, month, day] = s.local_monday.split("-").map(Number);
    const chart = buildChart(s.birth);
    const input = buildReadingInput(chart, transitsFor(chart, { year, month, day }, 7), s.lang, year);
    // Subscribers with the same chart share one reading, and a re-run does not pay twice.
    let reading;
    try {
      ({ reading } = await getOrGenerate(o.sql, input, o.reader));
    } catch {
      // Model down or rate-limited: not marked sent, so the next hourly run tries again; the others still go out.
      result.failed.push(s.id);
      continue;
    }
    if (!reading) {
      await markSent(o.sql, s.id, s.local_monday);
      result.skipped.push(s.id);
      continue;
    }
    const unsubscribeUrl = `${o.siteUrl}/${s.lang}/unsubscribe?token=${s.token}`;
    const email = renderWeeklyEmail({ reading, input, lang: s.lang, webUrl: `${o.siteUrl}/${s.lang}`, unsubscribeUrl, postalAddress: o.postalAddress });
    try {
      await o.send({
        to: s.email,
        ...email,
        // One-click unsubscribe (RFC 8058), expected by Gmail and Yahoo for bulk senders.
        headers: {
          "List-Unsubscribe": `<${o.siteUrl}/api/unsubscribe?token=${s.token}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      });
      await markSent(o.sql, s.id, s.local_monday);
      result.sent++;
    } catch {
      result.failed.push(s.id);
    }
  }
  return result;
}
