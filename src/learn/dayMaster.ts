// Data for the "What is a Day Master" explainer. Every chart fact comes from the engine (CLAUDE.md hard rule):
// the example is the repo's sample birth, the ten stems come from the engine's own tables.
import { LunarUtil } from "lunar-javascript";
import { buildChart, STEMS, type Element } from "@/engine/chart";
import { DAY_MASTER_PROFILES } from "@/engine/archetype";
import { relationOf, type Relation } from "@/engine/daily";
import { SAMPLE_BIRTH } from "@/reading/sample";

/** The five ways another element can stand to the Day Master, with the two ten gods in each group. */
export const RELATION_GROUPS: { relation: Relation; group: string; tenGods: [string, string] }[] = [
  { relation: "same", group: "Companions", tenGods: ["比肩", "劫财"] },
  { relation: "iFeed", group: "Output", tenGods: ["食神", "伤官"] },
  { relation: "iControl", group: "Wealth", tenGods: ["偏财", "正财"] },
  { relation: "controlsMe", group: "Officer", tenGods: ["七杀", "正官"] },
  { relation: "feedsMe", group: "Resource", tenGods: ["偏印", "正印"] },
];

/** "the element Water produces", etc. `dm` is the Day Master's element in English. */
export function relationPhrase(relation: Relation, dm: string): string {
  switch (relation) {
    case "same":
      return `the same element as the Day Master`;
    case "feedsMe":
      return `the element that produces ${dm}`;
    case "iFeed":
      return `the element ${dm} produces`;
    case "iControl":
      return `the element ${dm} controls`;
    case "controlsMe":
      return `the element that controls ${dm}`;
  }
}

export const stemElement = (stem: string): Element => LunarUtil.WU_XING_GAN[stem];

export const TEN_DAY_MASTERS = [...STEMS].map((stem) => ({
  stem,
  element: stemElement(stem),
  profile: DAY_MASTER_PROFILES[stem],
}));

export function dayMasterExample() {
  const chart = buildChart(SAMPLE_BIRTH);
  const others = (["year", "month", "hour"] as const).flatMap((key) => {
    const p = chart.pillars[key];
    return p ? [{ key, stem: p.stem, element: p.stemElement, tenGod: p.stemTenGod!, relation: relationOf(chart.dayMaster.element, p.stemElement) }] : [];
  });
  return { birth: SAMPLE_BIRTH, chart, others };
}
