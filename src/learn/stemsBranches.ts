// Data for the "Heavenly Stems and Earthly Branches" explainer, read from the engine's tables.
import { LunarUtil } from "lunar-javascript";
import { BRANCHES, STEMS, type Element } from "@/engine/chart";
import { stemElement } from "./dayMaster";
import { MONTH_TERMS, termBeijing } from "./solarTerms";
import { polarity } from "./tenGods";
import { hourBlocks } from "./trueSolarTime";

const ANIMALS = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"];
export const animal = (branch: string) => ANIMALS[BRANCHES.indexOf(branch)];
export const branchElement = (branch: string): Element => LunarUtil.WU_XING_ZHI[branch];

export const TEN_STEMS = [...STEMS].map((stem) => ({ stem, element: stemElement(stem), polarity: polarity(stem) }));

export function twelveBranches(year: number) {
  const blocks = hourBlocks();
  return [...BRANCHES].map((branch, i) => ({
    branch,
    animal: ANIMALS[i],
    element: branchElement(branch),
    polarity: i % 2 === 0 ? "Yang" : "Yin",
    hours: blocks.find((b) => b.branch === branch)!,
    hiddenStems: LunarUtil.ZHI_HIDE_GAN[branch] as string[],
    /** Beijing-time start of the BaZi month with this branch, in the BaZi year `year`. */
    monthStart: termBeijing(year, MONTH_TERMS[(i + 10) % 12]),
  }));
}

/** The 60 pairs, in order. */
export const SIXTY = Array.from({ length: 60 }, (_, i) => ({ n: i + 1, stem: STEMS[i % 10], branch: BRANCHES[i % 12] }));

/** Position 1–60 of a year (for the BaZi year that starts at Li Chun of `year`). */
export const yearPosition = (year: number) => ((year - 4) % 60) + 1;
