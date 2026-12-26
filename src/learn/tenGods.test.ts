import { describe, expect, it } from "vitest";
import { LunarUtil } from "lunar-javascript";
import { STEMS } from "@/engine/chart";
import { TEN_GOD_TERMS } from "@/i18n";
import { TEN_GOD_THEME } from "@/engine/archetype";
import { TEN_GOD_RULES, tenGodsFor } from "./tenGods";

// Yuanhai Ziping (淵海子平), opening list: what a 甲 and an 乙 Day Master call each of the ten stems.
// Typed from zh.wikisource.org/wiki/淵海子平 as a source independent of lunar-javascript. The text says
// 偏官/七杀 for Seven Killings and 印綬 for Direct Resource; the engine's names for those are 七杀 and 正印.
const YUANHAI: Record<string, string> = {
  甲: "比肩 劫财 食神 伤官 偏财 正财 七杀 正官 偏印 正印",
  乙: "劫财 比肩 伤官 食神 正财 偏财 正官 七杀 正印 偏印",
};

describe("ten gods explainer data", () => {
  it("gives five groups of two names, covering all ten gods once", () => {
    const names = TEN_GOD_RULES.flatMap((r) => [r.same, r.opposite]);
    expect(names).toHaveLength(10);
    expect([...names].sort()).toEqual([...TEN_GOD_TERMS].sort());
    for (const n of names) expect(TEN_GOD_THEME[n], n).toBeTruthy();
  });

  it("names every one of the 100 stem pairs by relation and polarity alone", () => {
    for (const me of STEMS) {
      for (const row of tenGodsFor(me)) {
        const rule = TEN_GOD_RULES.find((r) => r.relation === row.relation)!;
        expect(row.tenGod, `${me} sees ${row.stem}`).toBe(row.samePolarity ? rule.same : rule.opposite);
        expect(row.tenGod).toBe(LunarUtil.SHI_SHEN[me + row.stem]);
      }
    }
  });

  it("agrees with the Yuanhai Ziping list for 甲 and 乙", () => {
    for (const [me, line] of Object.entries(YUANHAI)) {
      expect(tenGodsFor(me).map((r) => r.tenGod).join(" ")).toBe(line);
    }
  });
});
