// Data for the "Ten Gods" explainer. Every name comes from the engine's own table (LunarUtil.SHI_SHEN, the same
// lookup the chart uses); nothing here decides which stem pair gets which name.
import { LunarUtil } from "lunar-javascript";
import { STEMS, type Element } from "@/engine/chart";
import { relationOf, type Relation } from "@/engine/daily";
import { RELATION_GROUPS, stemElement } from "./dayMaster";

export const isYang = (stem: string) => [...STEMS].indexOf(stem) % 2 === 0;
export const polarity = (stem: string) => (isYang(stem) ? "Yang" : "Yin");

export interface TenGodRule {
  relation: Relation;
  group: string;
  /** Name when the other stem has the Day Master's polarity, and when it has the opposite one. */
  same: string;
  opposite: string;
}

/** The two names in each relation group, split by polarity. Read off the engine's table for a 甲 Day Master;
 *  the test checks that the same split holds for all 100 stem pairs. */
export const TEN_GOD_RULES: TenGodRule[] = RELATION_GROUPS.map(({ relation, group }) => {
  const me = "甲";
  const pick = (samePolarity: boolean) => {
    const other = [...STEMS].find(
      (s) => relationOf(stemElement(me), stemElement(s)) === relation && (isYang(s) === isYang(me)) === samePolarity,
    )!;
    return LunarUtil.SHI_SHEN[me + other] as string;
  };
  return { relation, group, same: pick(true), opposite: pick(false) };
});

export interface TenGodRow {
  stem: string;
  element: Element;
  polarity: "Yang" | "Yin";
  relation: Relation;
  samePolarity: boolean;
  tenGod: string;
}

/** What each of the ten stems is called from one Day Master's point of view. */
export function tenGodsFor(dayMaster: string): TenGodRow[] {
  return [...STEMS].map((stem) => ({
    stem,
    element: stemElement(stem),
    polarity: polarity(stem),
    relation: relationOf(stemElement(dayMaster), stemElement(stem)),
    samePolarity: isYang(stem) === isYang(dayMaster),
    tenGod: LunarUtil.SHI_SHEN[dayMaster + stem],
  }));
}
