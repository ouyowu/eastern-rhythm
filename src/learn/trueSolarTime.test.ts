import { describe, expect, it } from "vitest";
import { buildChart } from "@/engine/chart";
import { CITIES } from "@/engine/cities";
import { equationRange, hourBlocks, hourBoundaryExample, noonByCity, solarExample } from "./trueSolarTime";

describe("true solar time explainer data", () => {
  it("splits the sample correction into longitude and equation of time", () => {
    const ex = solarExample();
    const chart = buildChart(ex.birth);
    expect(ex.solar.correctionMinutes).toBe(chart.meta.solarCorrectionMinutes);
    expect(Math.round(ex.longitudeMinutes + ex.equationMinutes)).toBe(ex.solar.correctionMinutes);
    expect(ex.zoneMeridian).toBe(120); // UTC+8, no DST in 1994
  });

  it("keeps the equation of time inside the range astronomy gives (about −14 to +16.5 min)", () => {
    const { min, max } = equationRange(2026);
    expect(min.minutes).toBeGreaterThan(-15);
    expect(min.minutes).toBeLessThan(-13.5);
    expect(max.minutes).toBeGreaterThan(15.5);
    expect(max.minutes).toBeLessThan(17);
    expect(min.date.slice(5, 7)).toBe("02");
    expect(max.date.slice(5, 7)).toMatch(/^1[01]$/);
  });

  it("lists every city and twelve two-hour blocks starting at 23:00", () => {
    expect(noonByCity({ year: 2026, month: 8, day: 15 })).toHaveLength(CITIES.length);
    const blocks = hourBlocks();
    expect(blocks).toHaveLength(12);
    expect(blocks[0]).toEqual({ branch: "子", from: 23, to: 1 });
    expect(blocks.map((b) => b.branch).join("")).toBe("子丑寅卯辰巳午未申酉戌亥");
  });

  it("finds a clock time whose hour pillar differs with and without the correction", () => {
    const b = hourBoundaryExample();
    expect(b.byClock).not.toBe(b.bySolar);
    expect(b.time.hour * 60 + b.time.minute).toBeGreaterThan(b.solar.hour * 60 + b.solar.minute);
  });
});
