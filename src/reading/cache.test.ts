import { beforeEach, describe, expect, it } from "vitest";
import type { Sql } from "@/db";
import { testDb } from "@/db/testing";
import { buildChart } from "@/engine/chart";
import { transitsFor } from "@/engine/transits";
import { allowNewReading, getOrGenerate, GLOBAL_PER_DAY, PER_IP_PER_HOUR, purgeReadings, readingKey } from "./cache";
import type { CallModel } from "./generate";
import { SAMPLE_BIRTH, SAMPLE_READINGS } from "./sample";
import { buildReadingInput } from "./signals";

const chart = buildChart(SAMPLE_BIRTH);
const input = (lang: "zh-Hant" | "en", day = 7) => buildReadingInput(chart, transitsFor(chart, { year: 2026, month: 12, day }, 7), lang, 2026);
const zh = input("zh-Hant");
const NOW = new Date("2026-12-07T10:15:00Z");

let sql: Sql;
let calls: number;
const counting = (reply: string) => ({ model: "test", call: (async () => (calls++, reply)) as CallModel });
const good = counting(JSON.stringify(SAMPLE_READINGS["zh-Hant"]));

beforeEach(async () => {
  ({ sql } = await testDb());
  calls = 0;
});

describe("getOrGenerate", () => {
  it("generates once and then serves the stored reading", async () => {
    expect(await getOrGenerate(sql, zh, good)).toMatchObject({ status: "generated", reading: SAMPLE_READINGS["zh-Hant"] });
    expect(await getOrGenerate(sql, zh, good)).toMatchObject({ status: "cached", reading: SAMPLE_READINGS["zh-Hant"] });
    expect(calls).toBe(1);
  });

  it("keys by language, week and model", () => {
    expect(readingKey(input("en"), "m")).not.toBe(readingKey(zh, "m"));
    expect(readingKey(input("zh-Hant", 8), "m")).not.toBe(readingKey(zh, "m"));
    expect(readingKey(input("zh-Hant"), "m")).toBe(readingKey(zh, "m"));
    // The page (Haiku) and the weekly email (Opus) never share a reading.
    expect(readingKey(zh, "claude-haiku-5-5")).not.toBe(readingKey(zh, "claude-opus-5-5"));
  });

  it("stores a reading that never validated and does not retry it", async () => {
    const bad = counting("{}");
    expect(await getOrGenerate(sql, zh, bad)).toEqual({ status: "failed" });
    expect(await getOrGenerate(sql, zh, bad)).toEqual({ status: "failed" });
    expect(calls).toBe(3);
  });

  it("stores nothing when the model call throws", async () => {
    await expect(getOrGenerate(sql, zh, { model: "test", call: async () => { throw new Error("429"); } })).rejects.toThrow("429");
    expect(await getOrGenerate(sql, zh, good)).toMatchObject({ status: "generated" });
  });

  it("serves stored readings even when new ones are limited", async () => {
    await getOrGenerate(sql, zh, good);
    expect(await getOrGenerate(sql, zh, good, async () => false)).toMatchObject({ status: "cached" });
    expect(await getOrGenerate(sql, input("en"), good, async () => false)).toEqual({ status: "limited" });
    expect(calls).toBe(1);
  });
});

describe("allowNewReading", () => {
  it("allows a few new readings per IP per hour", async () => {
    for (let i = 0; i < PER_IP_PER_HOUR; i++) expect(await allowNewReading(sql, "1.2.3.4", NOW)).toBe(true);
    expect(await allowNewReading(sql, "1.2.3.4", NOW)).toBe(false);
    expect(await allowNewReading(sql, "5.6.7.8", NOW)).toBe(true);
    expect(await allowNewReading(sql, "1.2.3.4", new Date("2026-12-07T11:00:00Z"))).toBe(true);
  });

  it("caps new readings per day across all IPs", async () => {
    for (let i = 0; i < GLOBAL_PER_DAY; i++) await allowNewReading(sql, `10.0.${i >> 8}.${i & 255}`, NOW);
    expect(await allowNewReading(sql, "9.9.9.9", NOW)).toBe(false);
    expect(await allowNewReading(sql, "9.9.9.9", new Date("2026-12-08T00:00:00Z"))).toBe(true);
  });
});

it("purgeReadings drops old readings and counters", async () => {
  await getOrGenerate(sql, zh, good);
  await allowNewReading(sql, "1.2.3.4", NOW);
  await sql`UPDATE readings SET created_at = '2026-11-01'`;
  await purgeReadings(sql, NOW);
  expect(await sql`SELECT 1 FROM readings`).toEqual([]);
  expect(await sql`SELECT 1 FROM reading_starts`).toHaveLength(2);
  await purgeReadings(sql, new Date("2026-12-10T00:00:00Z"));
  expect(await sql`SELECT 1 FROM reading_starts`).toEqual([]);
});
