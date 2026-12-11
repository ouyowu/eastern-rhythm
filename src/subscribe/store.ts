// Subscriber records. Double opt-in: a row starts 'pending' and only gets weekly mail once confirmed.
import { randomBytes } from "node:crypto";
import type { Sql } from "@/db";
import type { BirthInput } from "@/engine/chart";
import type { Lang } from "@/i18n";

export type StoredBirth = BirthInput & { cityId: string };

export interface Subscriber {
  id: string;
  email: string;
  lang: Lang;
  time_zone: string;
  birth: StoredBirth;
  token: string;
}

/** A confirmation email is not sent again to the same address within this time. */
const RESEND_AFTER_MINUTES = 10;

export const newToken = () => randomBytes(24).toString("base64url");

/**
 * Starts or refreshes a pending subscription. Returns the token to email, or null when no email should go out:
 * the address is already active (its data is not overwritten by whoever typed it) or a confirmation went out recently.
 */
export async function requestSubscription(
  sql: Sql,
  s: { email: string; lang: Lang; timeZone: string; birth: StoredBirth; daily?: boolean },
): Promise<string | null> {
  const email = s.email.trim().toLowerCase();
  const token = newToken();
  const rows = await sql<{ token: string }>`
    INSERT INTO subscribers (email, lang, time_zone, birth, token, daily)
    VALUES (${email}, ${s.lang}, ${s.timeZone}, ${JSON.stringify(s.birth)}::jsonb, ${token}, ${s.daily ?? false})
    ON CONFLICT (email) DO UPDATE SET
      lang = EXCLUDED.lang, time_zone = EXCLUDED.time_zone, birth = EXCLUDED.birth, daily = EXCLUDED.daily,
      token = EXCLUDED.token, confirm_sent_at = now()
    WHERE subscribers.status = 'pending'
      AND subscribers.confirm_sent_at < now() - make_interval(mins => ${RESEND_AFTER_MINUTES})
    RETURNING token`;
  return rows[0]?.token ?? null;
}

export async function confirmSubscription(sql: Sql, token: string): Promise<boolean> {
  const rows = await sql`
    UPDATE subscribers SET status = 'active', confirmed_at = coalesce(confirmed_at, now())
    WHERE token = ${token} RETURNING id`;
  return rows.length > 0;
}

/** Unsubscribing deletes everything stored about the person. */
export async function deleteSubscription(sql: Sql, token: string): Promise<boolean> {
  const rows = await sql`DELETE FROM subscribers WHERE token = ${token} RETURNING id`;
  return rows.length > 0;
}

/** Active subscribers for whom it is Monday 08:00 or later locally and who have not had this Monday's email. */
export async function dueSubscribers(sql: Sql, now: Date, limit: number): Promise<(Subscriber & { local_monday: string })[]> {
  return sql<Subscriber & { local_monday: string }>`
    SELECT id, email, lang, time_zone, birth, token, local_monday
    FROM (
      SELECT *, (${now.toISOString()}::timestamptz AT TIME ZONE time_zone) AS local_now
      FROM subscribers WHERE status = 'active'
    ) s,
    LATERAL (SELECT to_char(local_now::date, 'YYYY-MM-DD') AS local_monday) m
    WHERE extract(isodow FROM local_now) = 1
      AND extract(hour FROM local_now) >= 8
      AND (last_sent_week IS NULL OR last_sent_week < local_now::date)
    ORDER BY id
    LIMIT ${limit}`;
}

export async function markSent(sql: Sql, id: string, localMonday: string): Promise<void> {
  await sql`UPDATE subscribers SET last_sent_week = ${localMonday}::date WHERE id = ${id}`;
}

/** Active subscribers who chose the daily email, for whom it is 07:00 or later locally and today's has not gone out. */
export async function dueDaily(sql: Sql, now: Date, limit: number): Promise<(Subscriber & { local_day: string })[]> {
  return sql<Subscriber & { local_day: string }>`
    SELECT id, email, lang, time_zone, birth, token, local_day
    FROM (
      SELECT *, (${now.toISOString()}::timestamptz AT TIME ZONE time_zone) AS local_now
      FROM subscribers WHERE status = 'active' AND daily
    ) s,
    LATERAL (SELECT to_char(local_now::date, 'YYYY-MM-DD') AS local_day) m
    WHERE extract(hour FROM local_now) >= 7
      AND (last_sent_day IS NULL OR last_sent_day < local_now::date)
    ORDER BY id
    LIMIT ${limit}`;
}

export async function markDailySent(sql: Sql, id: string, localDay: string): Promise<void> {
  await sql`UPDATE subscribers SET last_sent_day = ${localDay}::date WHERE id = ${id}`;
}

/** Pending sign-ups never confirmed within a week are deleted. */
export async function purgeUnconfirmed(sql: Sql, now: Date): Promise<number> {
  const rows = await sql`
    DELETE FROM subscribers
    WHERE status = 'pending' AND created_at < ${now.toISOString()}::timestamptz - interval '7 days'
    RETURNING id`;
  return rows.length;
}
