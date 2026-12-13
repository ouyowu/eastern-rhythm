// The daily job: for each subscriber who chose the daily email and whose local 07:00 has come, work out today's
// colour and dos and don'ts and email them. No model involved. Run hourly (GitHub Action → /api/cron/daily).
import type { Sql } from "@/db";
import { buildChart } from "@/engine/chart";
import { dailyGuide } from "@/engine/daily";
import { renderDailyEmail } from "@/email/daily";
import type { SendEmail } from "@/email/send";
import { dueDaily, markDailySent } from "./store";

export interface DailyRunOptions {
  sql: Sql;
  send: SendEmail;
  now: Date;
  siteUrl: string;
  postalAddress: string;
  /** Per run, to stay inside the function time limit; the rest go out next hour. */
  limit?: number;
}

export async function runDaily(o: DailyRunOptions): Promise<{ sent: number; failed: string[] }> {
  const result = { sent: 0, failed: [] as string[] };
  for (const s of await dueDaily(o.sql, o.now, o.limit ?? 50)) {
    const [year, month, day] = s.local_day.split("-").map(Number);
    const [today] = dailyGuide(buildChart(s.birth), { year, month, day }, 1);
    const email = renderDailyEmail({
      day: today,
      lang: s.lang,
      webUrl: `${o.siteUrl}/${s.lang}`,
      unsubscribeUrl: `${o.siteUrl}/${s.lang}/unsubscribe?token=${s.token}`,
      postalAddress: o.postalAddress,
    });
    try {
      await o.send({
        to: s.email,
        ...email,
        headers: {
          "List-Unsubscribe": `<${o.siteUrl}/api/unsubscribe?token=${s.token}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      });
      await markDailySent(o.sql, s.id, s.local_day);
      result.sent++;
    } catch {
      result.failed.push(s.id); // retried next hour
    }
  }
  return result;
}
