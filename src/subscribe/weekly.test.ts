import { beforeEach, describe, expect, it } from "vitest";
import type { Sql } from "@/db";
import { testDb } from "@/db/testing";
import type { OutgoingEmail } from "@/email/send";
import { SAMPLE_BIRTH, SAMPLE_READINGS } from "@/reading/sample";
import { confirmSubscription, requestSubscription } from "./store";
import type { CallModel } from "@/reading/generate";
import { runWeekly } from "./weekly";

let sql: Sql;
let outbox: OutgoingEmail[];
const send = async (m: OutgoingEmail) => void outbox.push(m);
const MONDAY_9AM_TAIPEI = new Date("2026-12-07T01:00:00Z");
const opts = () => ({ sql, send, now: MONDAY_9AM_TAIPEI, siteUrl: "https://er.test", postalAddress: "1 Main St" });
const sample = async () => JSON.stringify(SAMPLE_READINGS["zh-Hant"]);
const as = (call: CallModel) => ({ model: "test", call });

beforeEach(async () => {
  ({ sql } = await testDb());
  outbox = [];
  const token = await requestSubscription(sql, {
    email: "a@example.com", lang: "zh-Hant", timeZone: "Asia/Taipei", birth: { ...SAMPLE_BIRTH, cityId: "beijing" },
  });
  await confirmSubscription(sql, token!);
});

describe("runWeekly", () => {
  it("sends nothing without a model", async () => {
    expect(await runWeekly({ ...opts(), reader: null })).toMatchObject({ sent: 0, noModel: true });
    expect(outbox).toEqual([]);
  });

  it("sends a validated reading once, with one-click unsubscribe", async () => {
    // The sample reading is written for the week of 2026-12-07, the Monday in MONDAY_9AM_TAIPEI.
    expect(await runWeekly({ ...opts(), reader: as(sample) })).toMatchObject({ sent: 1, skipped: [], failed: [] });
    expect(outbox).toHaveLength(1);
    const [mail] = outbox;
    expect(mail.to).toBe("a@example.com");
    expect(mail.subject).toBe(SAMPLE_READINGS["zh-Hant"].headline);
    expect(mail.headers?.["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    expect(mail.headers?.["List-Unsubscribe"]).toMatch(/^<https:\/\/er\.test\/api\/unsubscribe\?token=[\w-]+>$/);
    expect(mail.html).toContain("https://er.test/zh-Hant/unsubscribe?token=");

    expect(await runWeekly({ ...opts(), reader: as(sample) })).toMatchObject({ sent: 0 });
    expect(outbox).toHaveLength(1);
  });

  it("skips the week when no reading passes validation", async () => {
    const r = await runWeekly({ ...opts(), reader: as(async () => "{}") });
    expect(r.sent).toBe(0);
    expect(r.skipped).toHaveLength(1);
    expect(outbox).toEqual([]);
    expect((await runWeekly({ ...opts(), reader: as(sample) })).sent).toBe(0); // not retried every hour
  });

  it("retries next run when the email is not accepted", async () => {
    const r = await runWeekly({ ...opts(), reader: as(sample), send: async () => { throw new Error("down"); } });
    expect(r.failed).toHaveLength(1);
    expect((await runWeekly({ ...opts(), reader: as(sample) })).sent).toBe(1);
  });

  it("generates one reading for subscribers with the same chart", async () => {
    const token = await requestSubscription(sql, {
      email: "b@example.com", lang: "zh-Hant", timeZone: "Asia/Taipei", birth: { ...SAMPLE_BIRTH, cityId: "beijing" },
    });
    await confirmSubscription(sql, token!);
    let calls = 0;
    const r = await runWeekly({ ...opts(), reader: as(async () => (calls++, sample())) });
    expect(r.sent).toBe(2);
    expect(calls).toBe(1);
  });

  it("keeps going when the model call throws, and retries that subscriber next run", async () => {
    const token = await requestSubscription(sql, {
      email: "b@example.com", lang: "en", timeZone: "Asia/Taipei", birth: { ...SAMPLE_BIRTH, cityId: "beijing" },
    });
    await confirmSubscription(sql, token!);
    // The zh-Hant reading works; the en one hits a model error.
    const call: CallModel = async (_s, m) => {
      if (m[0].content.startsWith("Write this week's reading in English")) throw new Error("529 overloaded");
      return sample();
    };
    const r = await runWeekly({ ...opts(), reader: as(call) });
    expect(r.sent).toBe(1);
    expect(r.failed).toHaveLength(1);
    const next = await runWeekly({ ...opts(), reader: as(async () => JSON.stringify(SAMPLE_READINGS.en)) });
    expect(next.sent).toBe(1);
  });
});
