import { beforeEach, describe, expect, it } from "vitest";
import type { Sql } from "@/db";
import { testDb } from "@/db/testing";
import type { OutgoingEmail } from "@/email/send";
import { SAMPLE_BIRTH } from "@/reading/sample";
import { runDaily } from "./daily";
import { confirmSubscription, requestSubscription } from "./store";

let sql: Sql;
let outbox: OutgoingEmail[];
const send = async (m: OutgoingEmail) => void outbox.push(m);
const opts = (now: Date) => ({ sql, send, now, siteUrl: "https://er.test", postalAddress: "1 Main St" });
const subscribe = async (email: string, daily: boolean) => {
  const token = await requestSubscription(sql, {
    email, lang: "zh-Hant", timeZone: "Asia/Taipei", birth: { ...SAMPLE_BIRTH, cityId: "beijing" }, daily,
  });
  await confirmSubscription(sql, token!);
};

beforeEach(async () => {
  ({ sql } = await testDb());
  outbox = [];
  await subscribe("daily@example.com", true);
  await subscribe("weekly@example.com", false);
});

describe("runDaily", () => {
  it("waits for 07:00 local time", async () => {
    expect(await runDaily(opts(new Date("2026-12-10T22:30:00Z")))).toEqual({ sent: 0, failed: [] }); // 06:30 Taipei
    expect(outbox).toEqual([]);
  });

  it("sends once a day, only to those who chose it, with today's colour and one-click unsubscribe", async () => {
    const at7 = new Date("2026-12-10T23:05:00Z"); // 12-11 07:05 Taipei
    expect(await runDaily(opts(at7))).toEqual({ sent: 1, failed: [] });
    expect(await runDaily(opts(new Date("2026-12-11T05:00:00Z")))).toEqual({ sent: 0, failed: [] });
    expect(outbox).toHaveLength(1);
    const [mail] = outbox;
    expect(mail.to).toBe("daily@example.com");
    expect(mail.subject).toContain("12/11（週五）");
    expect(mail.text).toContain("己未");
    expect(mail.headers?.["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    // Next local day it goes out again.
    expect(await runDaily(opts(new Date("2026-12-11T23:05:00Z")))).toEqual({ sent: 1, failed: [] });
  });

  it("retries next hour when the email is not accepted", async () => {
    const failing = async () => { throw new Error("down"); };
    const r = await runDaily({ ...opts(new Date("2026-12-10T23:05:00Z")), send: failing });
    expect(r.sent).toBe(0);
    expect(r.failed).toHaveLength(1);
    expect(await runDaily(opts(new Date("2026-12-11T00:05:00Z")))).toEqual({ sent: 1, failed: [] });
  });

  it("has no script tags or em dashes in the email", async () => {
    await runDaily(opts(new Date("2026-12-10T23:05:00Z")));
    expect(outbox[0].html).not.toMatch(/<script|—/);
  });
});
