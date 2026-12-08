// Each chart + week + language is generated once and stored; the page and the weekly email both read from here.
// New generations from the page are limited per visitor and per day, so nobody can run up the model bill.
// Limits are a fixed-window counter in Postgres, after rate-limiter-flexible's Postgres store (which needs `pg`).
import { createHash } from "node:crypto";
import type { Sql } from "@/db";
import { generateWeeklyReading, type CallModel } from "./generate";
import type { ReadingInput } from "./signals";
import type { WeeklyReading } from "./validate";

export const PER_IP_PER_HOUR = 5;
export const GLOBAL_PER_DAY = 300;

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const readingKey = (input: ReadingInput) => sha256(JSON.stringify(input));

export interface CachedResult {
  reading?: WeeklyReading;
  status: "cached" | "generated" | "failed" | "limited";
}

/** A model error (rate limit, outage) throws and stores nothing; only a reading that never validated is stored as failed. */
export async function getOrGenerate(sql: Sql, input: ReadingInput, call: CallModel, allow?: () => Promise<boolean>): Promise<CachedResult> {
  const key = readingKey(input);
  const [row] = await sql<{ reading: WeeklyReading | null }>`SELECT reading FROM readings WHERE key = ${key}`;
  if (row) return row.reading ? { reading: row.reading, status: "cached" } : { status: "failed" };
  if (allow && !(await allow())) return { status: "limited" };

  const { reading } = await generateWeeklyReading(input, call);
  await sql`INSERT INTO readings (key, week_start, reading) VALUES (${key}, ${input.week.start}, ${reading ? JSON.stringify(reading) : null}::jsonb)
            ON CONFLICT (key) DO NOTHING`;
  return reading ? { reading, status: "generated" } : { status: "failed" };
}

async function bump(sql: Sql, ipHash: string, bucket: Date): Promise<number> {
  const [r] = await sql<{ count: number }>`INSERT INTO reading_starts (ip_hash, bucket, count) VALUES (${ipHash}, ${bucket.toISOString()}, 1)
    ON CONFLICT (ip_hash, bucket) DO UPDATE SET count = reading_starts.count + 1 RETURNING count`;
  return r.count;
}

/** Counts one new reading for this IP and for the day; false once either limit is passed. */
export async function allowNewReading(sql: Sql, ip: string, now: Date): Promise<boolean> {
  const hour = new Date(Math.floor(now.getTime() / 3_600_000) * 3_600_000);
  const day = new Date(Math.floor(now.getTime() / 86_400_000) * 86_400_000);
  if ((await bump(sql, sha256(ip), hour)) > PER_IP_PER_HOUR) return false;
  return (await bump(sql, "*", day)) <= GLOBAL_PER_DAY;
}

export async function purgeReadings(sql: Sql, now: Date): Promise<void> {
  const t = now.getTime();
  await sql`DELETE FROM readings WHERE created_at < ${new Date(t - 14 * 86_400_000).toISOString()}`;
  await sql`DELETE FROM reading_starts WHERE bucket < ${new Date(t - 2 * 86_400_000).toISOString()}`;
}
