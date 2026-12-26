import { describe, expect, it } from "vitest";
import { LunarUtil } from "lunar-javascript";
import { STEMS } from "@/engine/chart";
import { relationOf } from "@/engine/daily";
import { RELATION_GROUPS, TEN_DAY_MASTERS, dayMasterExample, stemElement } from "./dayMaster";

describe("day master explainer data", () => {
  it("puts every ten god in the group its element relation gives, for all 100 stem pairs", () => {
    for (const me of STEMS) {
      for (const other of STEMS) {
        const relation = relationOf(stemElement(me), stemElement(other));
        const group = RELATION_GROUPS.find((g) => g.relation === relation)!;
        expect(group.tenGods, `${me} sees ${other}`).toContain(LunarUtil.SHI_SHEN[me + other]);
      }
    }
  });

  it("lists ten day masters, Yang and Yin alternating, two per element", () => {
    expect(TEN_DAY_MASTERS.map((d) => d.profile.polarity)).toEqual(
      [...STEMS].map((_, i) => (i % 2 === 0 ? "Yang" : "Yin")),
    );
    expect(TEN_DAY_MASTERS.map((d) => d.element).join("")).toBe("木木火火土土金金水水");
  });

  it("takes the example's day master from the day pillar's stem", () => {
    const { chart, others } = dayMasterExample();
    expect(chart.dayMaster.stem).toBe(chart.pillars.day.stem);
    expect(others.map((o) => o.key)).toEqual(["year", "month", "hour"]);
    for (const o of others) {
      expect(LunarUtil.SHI_SHEN[chart.dayMaster.stem + o.stem]).toBe(o.tenGod);
    }
  });
});
