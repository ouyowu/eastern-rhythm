import { describe, expect, it } from "vitest";
import { buildChart } from "./chart";
import { annualOutlook } from "./annual";
import { DAY_MASTER_PROFILES, wearExplanation } from "./archetype";

describe("annualOutlook", () => {
  const baseBirth = {
    date: { year: 1994, month: 8, day: 15 },
    time: { hour: 14, minute: 22 } as { hour: number; minute: number } | null,
    longitude: 103.8198,
    timeZone: "Asia/Singapore",
    gender: "female" as const,
  };

  it("computes accurate solar-year pillars for 2026-2035", () => {
    const chart = buildChart(baseBirth);
    const points = annualOutlook(chart, 2026, 10);
    expect(points).toHaveLength(10);
    expect(points[0].year).toBe(2026);
    expect(points[0].ganzhi).toBe("丙午");
    expect(points[1].year).toBe(2027);
    expect(points[1].ganzhi).toBe("丁未");
  });

  it("detects natal clashes (六冲) and harmonies (六合/五合)", () => {
    const chart = buildChart(baseBirth);
    // Day pillar is 癸酉 (branch 酉). 2029 is 己酉, 2035 is 乙卯 (卯冲酉), 2028 is 戊申 (戊癸五合).
    const points = annualOutlook(chart, 2026, 10);
    const y2035 = points.find((p) => p.year === 2035)!;
    expect(y2035.ganzhi).toBe("乙卯");
    expect(y2035.kind).toBe("turning");
    expect(y2035.interactions.some((x) => x.type === "冲" && x.pillar === "day")).toBe(true);

    const y2028 = points.find((p) => p.year === 2028)!;
    expect(y2028.ganzhi).toBe("戊申");
    expect(y2028.interactions.some((x) => x.type === "五合" && x.pillar === "day")).toBe(true);
  });

  it("never inspects hour pillar when birth time is unknown", () => {
    const chart = buildChart({ ...baseBirth, time: null });
    const points = annualOutlook(chart, 2026, 12);
    for (const p of points) {
      expect(p.interactions.some((x) => x.pillar === "hour")).toBe(false);
    }
  });
});

describe("DAY_MASTER_PROFILES", () => {
  it("covers all 10 Heavenly Stems with complete career, love, and blindSpot copy", () => {
    for (const stem of ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"]) {
      const p = DAY_MASTER_PROFILES[stem];
      expect(p).toBeDefined();
      expect(p.archetype.length).toBeGreaterThan(4);
      expect(p.career.length).toBeGreaterThan(20);
      expect(p.love.length).toBeGreaterThan(20);
      expect(p.blindSpot.length).toBeGreaterThan(20);
    }
    expect(wearExplanation("feedsMe", "Metal", "Metal")).toContain("nourishes");
  });
});
