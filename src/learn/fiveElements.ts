// Data for the "Five elements" explainer. The two cycles come from the engine's relationOf(); the counts come from
// the sample chart.
import { ELEMENTS, STEMS, BRANCHES, type Element } from "@/engine/chart";
import { relationOf } from "@/engine/daily";
import { dayMasterExample, stemElement } from "./dayMaster";
import { branchElement } from "./stemsBranches";

export const GENERATES = ELEMENTS.map((from) => ({ from, to: ELEMENTS.find((to) => relationOf(from, to) === "iFeed")! }));
export const CONTROLS = ELEMENTS.map((from) => ({ from, to: ELEMENTS.find((to) => relationOf(from, to) === "iControl")! }));

export const MEMBERS = ELEMENTS.map((element) => ({
  element,
  stems: [...STEMS].filter((s) => stemElement(s) === element),
  branches: [...BRANCHES].filter((b) => branchElement(b) === element),
}));

export function elementCounts() {
  const { chart, birth } = dayMasterExample();
  const pillars = (["year", "month", "day", "hour"] as const).map((key) => ({ key, p: chart.pillars[key]! }));
  const hidden = Object.fromEntries(ELEMENTS.map((e) => [e, 0])) as Record<Element, number>;
  for (const { p } of pillars) for (const s of p.hiddenStems) hidden[stemElement(s)]++;
  return { birth, chart, pillars, visible: chart.fiveElementCounts, hidden };
}
