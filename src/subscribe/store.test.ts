import { beforeEach, describe, expect, it } from "vitest";
import type { Sql } from "@/db";
import { testDb } from "@/db/testing";
import { SAMPLE_BIRTH } from "@/reading/sample";
import { confirmSubscription, deleteSubscription, dueSubscribers, markSent, purgeUnconfirmed, requestSubscription } from "./store";

const birth = { ...SAMPLE_BIRTH, cityId: "beijing" };
let sql: Sql;
beforeEach(async () => {
  ({ sql } = await testDb());
});

const sub = (email: string, timeZone = "Asia/Taipei") => requestSubscription(sql, { email, lang: "zh-Hant", timeZone, birth });

describe("subscriptions", () => {
  it("double opt-in: pending until confirmed", async () => {
    const token = await sub("A@Example.com ");
    expect(token).toBeTruthy();
    const [row] = await sql<{ email: string; status: string }>`SELECT email, status FROM subscribers`;
    expect(row).toEqual({ email: "a@example.com", status: "pending" });
    expect(await confirmSubscription(sql, token!)).toBe(true);
    expect(await confirmSubscription(sql, "nope")).toBe(false);
    expect((await sql<{ status: string }>`SELECT status FROM subscribers`)[0].status).toBe("active");
  });

  it("does not resend within 10 minutes, and never overwrites an active subscriber", async () => {
    const first = await sub("a@example.com");
    expect(await sub("a@example.com")).toBeNull();
    await sql`UPDATE subscribers SET confirm_sent_at = now() - interval '11 minutes'`;
    const second = await sub("a@example.com", "America/Toronto");
    expect(second).toBeTruthy();
    expect(second).not.toBe(first);
    expect(await confirmSubscription(sql, first!)).toBe(false); // old link no longer works

    await confirmSubscription(sql, second!);
    await sql`UPDATE subscribers SET confirm_sent_at = now() - interval '1 day'`;
    expect(await sub("a@example.com", "Europe/London")).toBeNull();
    expect((await sql<{ time_zone: string }>`SELECT time_zone FROM subscribers`)[0].time_zone).toBe("America/Toronto");
  });

  it("unsubscribing deletes the row", async () => {
    const token = (await sub("a@example.com"))!;
    expect(await deleteSubscription(sql, token)).toBe(true);
    expect(await sql`SELECT * FROM subscribers`).toEqual([]);
    expect(await deleteSubscription(sql, token)).toBe(false);
  });

  it("is due from Monday 08:00 local time, once per Monday", async () => {
    await confirmSubscription(sql, (await sub("taipei@example.com", "Asia/Taipei"))!);
    await confirmSubscription(sql, (await sub("toronto@example.com", "America/Toronto"))!);
    await sub("pending@example.com", "Asia/Taipei"); // never confirmed

    const due = async (iso: string) => (await dueSubscribers(sql, new Date(iso), 100)).map((s) => [s.email, s.local_monday]);
    // Mon 2026-12-07 07:59 in Taipei (UTC+8): too early.
    expect(await due("2026-12-06T23:59:00Z")).toEqual([]);
    // 08:00 in Taipei; Toronto is still Sunday evening.
    expect(await due("2026-12-07T00:00:00Z")).toEqual([["taipei@example.com", "2026-12-07"]]);
    // 08:00 in Toronto (UTC-5); Taipei is at 21:00, still Monday, so it is caught up.
    expect((await due("2026-12-07T13:00:00Z")).sort()).toEqual([["taipei@example.com", "2026-12-07"], ["toronto@example.com", "2026-12-07"]]);
    // Tuesday 00:30 in Taipei: a Monday that was missed is skipped, not sent late.
    expect(await due("2026-12-07T16:30:00Z")).toEqual([["toronto@example.com", "2026-12-07"]]);

    const [taipei] = await dueSubscribers(sql, new Date("2026-12-07T02:00:00Z"), 100);
    await markSent(sql, taipei.id, taipei.local_monday);
    expect(await due("2026-12-07T03:00:00Z")).toEqual([]);
    // Next Monday it is due again.
    expect(await due("2026-12-14T00:30:00Z")).toEqual([["taipei@example.com", "2026-12-14"]]);
  });

  it("deletes sign-ups unconfirmed after a week", async () => {
    await sub("old@example.com");
    await sql`UPDATE subscribers SET created_at = now() - interval '8 days'`;
    await sub("new@example.com");
    expect(await purgeUnconfirmed(sql, new Date())).toBe(1);
    expect((await sql<{ email: string }>`SELECT email FROM subscribers`).map((r) => r.email)).toEqual(["new@example.com"]);
  });
});
