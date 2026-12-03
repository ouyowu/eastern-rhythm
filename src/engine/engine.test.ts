import { describe, expect, it } from "vitest";
import { buildChart, BRANCHES, STEMS, type BirthInput } from "./chart";
import { equationOfTimeMinutes, toTrueSolarTime, wallTimeToUtc } from "./solarTime";
import { transitsFor } from "./transits";

// Independent of lunar-javascript: day pillars repeat every 60 days, and 1949-10-01 was 甲子.
function dayGanzhiByCount(year: number, month: number, day: number): string {
  const days = Math.round((Date.UTC(year, month - 1, day) - Date.UTC(1949, 9, 1)) / 86_400_000);
  const i = ((days % 60) + 60) % 60;
  return STEMS[i % 10] + BRANCHES[i % 12];
}

const beijing = (year: number, month: number, day: number, time: BirthInput["time"]): BirthInput => ({
  date: { year, month, day },
  time,
  timeZone: "Asia/Shanghai",
  longitude: 116.4,
  gender: "female",
});

describe("solar time", () => {
  it("applies historical DST (China 1988) and none in 1995", () => {
    expect(new Date(wallTimeToUtc({ year: 1988, month: 6, day: 1, hour: 12, minute: 0 }, "Asia/Shanghai")).toISOString())
      .toBe("1988-06-01T03:00:00.000Z");
    expect(new Date(wallTimeToUtc({ year: 1995, month: 6, day: 1, hour: 12, minute: 0 }, "Asia/Shanghai")).toISOString())
      .toBe("1995-06-01T04:00:00.000Z");
  });

  it("matches NOAA equation-of-time values within 0.6 min", () => {
    // Extremes of the equation of time: about −14.2 min (Feb 11) and +16.4 min (Nov 3).
    expect(equationOfTimeMinutes(Date.UTC(2026, 1, 11, 12))).toBeCloseTo(-14.2, 0);
    expect(equationOfTimeMinutes(Date.UTC(2026, 10, 3, 12))).toBeCloseTo(16.4, 0);
  });

  it("moves Ürümqi (Beijing clock, 87.6°E) back by over two hours", () => {
    const s = toTrueSolarTime({ year: 2000, month: 6, day: 15, hour: 12, minute: 0 }, "Asia/Shanghai", 87.6);
    // (87.6 − 120) × 4 = −129.6 min; equation of time on 15 June ≈ −0.3 min.
    expect(s.correctionMinutes).toBeGreaterThanOrEqual(-131);
    expect(s.correctionMinutes).toBeLessThanOrEqual(-129);
    expect(s.hour).toBe(9);
  });

  it("can cross midnight into the previous day", () => {
    const s = toTrueSolarTime({ year: 2000, month: 6, day: 15, hour: 0, minute: 30 }, "Asia/Shanghai", 87.6);
    expect([s.month, s.day, s.hour]).toEqual([6, 14, 22]);
  });
});

describe("chart", () => {
  it("day pillars agree with plain day counting", () => {
    for (const [y, m, d] of [[1949, 10, 1], [1970, 1, 1], [1994, 8, 15], [2000, 1, 1], [2026, 12, 3], [1901, 3, 5]]) {
      const chart = buildChart(beijing(y, m, d, { hour: 12, minute: 0 }));
      expect(chart.pillars.day.ganzhi, `${y}-${m}-${d}`).toBe(dayGanzhiByCount(y, m, d));
    }
  });

  it("corrects the blueprint's example (1994-08-15 14:22, Beijing)", () => {
    const c = buildChart(beijing(1994, 8, 15, { hour: 14, minute: 22 }));
    expect([c.pillars.year.ganzhi, c.pillars.month.ganzhi, c.pillars.day.ganzhi, c.pillars.hour?.ganzhi])
      .toEqual(["甲戌", "壬申", "癸酉", "己未"]);
    expect(c.dayMaster).toEqual({ stem: "癸", element: "水" });
    expect(Object.values(c.fiveElementCounts).reduce((a, b) => a + b)).toBe(8);
    expect(c.luckPillars.length).toBe(8);
  });

  it("unknown time: no hour pillar, six characters, ambiguity on a solar-term day", () => {
    // 大雪 2026 falls at 10:52 Beijing time on 7 December, so the month pillar is unknown that day.
    const c = buildChart(beijing(2026, 12, 7, null));
    expect(c.pillars.hour).toBeNull();
    expect(c.meta.trueSolarTime).toBeNull();
    expect(c.meta.ambiguous).toEqual(["month"]);
    expect(Object.values(c.fiveElementCounts).reduce((a, b) => a + b)).toBe(6);
    expect(c.luckPillarsApproximate).toBe(true);

    expect(buildChart(beijing(2026, 12, 3, null)).meta.ambiguous).toEqual([]);
  });

  it("solar correction can change the hour pillar", () => {
    // 13:05 Beijing clock in Ürümqi is about 10:55 true solar time: 巳 hour, not 未.
    const c = buildChart({ ...beijing(2000, 6, 15, { hour: 13, minute: 5 }), longitude: 87.6 });
    expect(c.pillars.hour?.branch).toBe("巳");
  });
});

describe("transits", () => {
  it("lists day pillars and fixed-table relations", () => {
    const chart = buildChart(beijing(1994, 8, 15, { hour: 14, minute: 22 })); // 甲戌 壬申 癸酉 己未
    const week = transitsFor(chart, { year: 2026, month: 12, day: 7 }, 7);
    expect(week.map((d) => d.ganzhi)).toEqual(week.map((d) => dayGanzhiByCount(...(d.date.split("-").map(Number) as [number, number, number]))));
    expect(week[0].ganzhi).toBe("乙卯");
    expect(week[3].ganzhi).toBe("戊午");

    // 卯: 冲 the 酉 day branch, 六合 with the 戌 year branch.
    expect(week[0].relations).toEqual([
      { type: "六合", natal: "year", natalChar: "戌", dayChar: "卯" },
      { type: "冲", natal: "day", natalChar: "酉", dayChar: "卯" },
    ]);
    // 戊午: 戊 combines with the 癸 day master, 午 combines with the 未 hour branch.
    expect(week[3].relations).toEqual([
      { type: "六合", natal: "hour", natalChar: "未", dayChar: "午" },
      { type: "五合", natal: "day", natalChar: "癸", dayChar: "戊" },
    ]);
    expect(week[3].tenGod).toBe("正官");
    expect(week[0].monthGanzhi).toBe("庚子");
  });
});
