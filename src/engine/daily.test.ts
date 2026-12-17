import { describe, expect, it } from "vitest";
import { buildChart, type Element } from "./chart";
import { dailyGuide, dayPillar, relationOf, wearFor } from "./daily";

const chart = buildChart({ date: { year: 1994, month: 8, day: 15 }, time: { hour: 14, minute: 22 }, timeZone: "Asia/Shanghai", longitude: 116.4, gender: "female" });

describe("daily colour rule", () => {
  it("names the relation by the textbook cycles (木生火生土生金生水, 木克土克水克火克金)", () => {
    expect(relationOf("木", "木")).toBe("same");
    expect(relationOf("木", "水")).toBe("feedsMe");
    expect(relationOf("木", "火")).toBe("iFeed");
    expect(relationOf("木", "土")).toBe("iControl");
    expect(relationOf("木", "金")).toBe("controlsMe");
    expect(relationOf("水", "火")).toBe("iControl");
    expect(relationOf("火", "水")).toBe("controlsMe");
  });

  it("wears the day's element on easy days, what feeds me when drained or pressed, my own when spending", () => {
    const cases: [Element, Element, Element][] = [
      ["木", "木", "木"], ["木", "水", "水"], ["木", "火", "水"], ["木", "金", "水"], ["木", "土", "木"],
      ["金", "火", "土"], ["金", "木", "金"],
    ];
    for (const [me, day, wear] of cases) expect(wearFor(me, relationOf(me, day), day)).toBe(wear);
  });
});

describe("dailyGuide", () => {
  const week = dailyGuide(chart, { year: 2026, month: 12, day: 10 }, 7);

  it("gives one entry per day with the day pillar", () => {
    expect(week.map((d) => d.date)).toEqual(["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16"]);
    // 1949-10-01 was 甲子 and 2026-12-16 is 28,200 = 470 × 60 days later, so 甲子 again.
    expect(week[6].ganzhi).toBe("甲子");
    expect(week[6].dayElement).toBe("木");
  });

  it("uses the day master's element", () => {
    expect(chart.dayMaster.element).toBe("水");
    expect(week[6].relation).toBe("iFeed"); // 水 feeds 木
    expect(week[6].wear).toBe("金"); // what feeds 水
  });

  it("takes the almanac's dos and don'ts and marks 诸事不宜 days", () => {
    expect(week[0].allAvoid).toBe(true); // 12-10 戊午 忌 诸事不宜
    expect(week[0].good).toEqual([]);
    expect(week[4].avoid).toContain("travel"); // 12-14 壬戌 忌 出行
    expect(week[6].good).toContain("trade"); // 12-16 甲子 宜 交易
    for (const d of week) expect(d.good.filter((a) => d.avoid.includes(a))).toEqual([]);
  });

  it("flags days that clash with the natal day branch", () => {
    // Natal day 癸酉: 酉 clashes with 卯.
    const days = dailyGuide(chart, { year: 2026, month: 12, day: 1 }, 30);
    for (const d of days) expect(d.clash).toBe(d.ganzhi[1] === "卯");
    expect(days.some((d) => d.clash)).toBe(true);
  });
});

describe("dayPillar", () => {
  it("matches the daily guide's 干支 and the stem's element", () => {
    const d = dailyGuide(chart, { year: 2026, month: 12, day: 17 }, 1)[0];
    expect(dayPillar({ year: 2026, month: 12, day: 17 })).toEqual({ ganzhi: d.ganzhi, element: d.dayElement });
    expect(dayPillar({ year: 1949, month: 10, day: 1 }).ganzhi).toBe("甲子");
  });
});
