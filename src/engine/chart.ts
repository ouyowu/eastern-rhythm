// Deterministic BaZi chart. Everything here is computed; nothing is a school-dependent judgment
// (身强/身弱 and 喜用神 are deliberately absent until a method is chosen — see CLAUDE.md).
//
// Conventions (recorded in `meta.conventions` so readings can name them):
// - Pillars use true solar time when the birth time is known.
// - Late 子 hour (23:00–23:59) keeps the same day pillar (lunar-javascript sect 2, its default).
// - Five-element counts give equal weight to each visible stem and each branch's own element.
// - Luck pillars use lunar-javascript's default start-age method (sect 1: 3 days = 1 year).
import { Solar, LunarUtil } from "lunar-javascript";
import { toTrueSolarTime, type WallTime } from "./solarTime";

export const STEMS = "甲乙丙丁戊己庚辛壬癸";
export const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";
export type Element = "木" | "火" | "土" | "金" | "水";
export const ELEMENTS: Element[] = ["木", "火", "土", "金", "水"];

export interface BirthInput {
  date: { year: number; month: number; day: number };
  /** null when the user does not know the birth time. */
  time: { hour: number; minute: number } | null;
  timeZone: string; // IANA, e.g. "Asia/Taipei"
  longitude: number; // degrees east
  gender: "male" | "female";
}

export interface Pillar {
  ganzhi: string;
  stem: string;
  branch: string;
  stemElement: Element;
  branchElement: Element;
  hiddenStems: string[];
  /** Ten god of the stem relative to the day master; null for the day pillar itself. */
  stemTenGod: string | null;
  hiddenTenGods: string[];
}

export interface LuckPillar {
  ganzhi: string;
  startYear: number;
  startAge: number;
}

export interface Chart {
  meta: {
    gender: "male" | "female";
    birthTimeKnown: boolean;
    /** Wall clock converted to true solar time; null when the time is unknown. */
    trueSolarTime: string | null;
    solarCorrectionMinutes: number | null;
    /** With unknown time, pillars that change during the birth day (a solar term falls on it). */
    ambiguous: ("year" | "month")[];
    conventions: string[];
  };
  pillars: { year: Pillar; month: Pillar; day: Pillar; hour: Pillar | null };
  dayMaster: { stem: string; element: Element };
  fiveElementCounts: Record<Element, number>;
  luckPillars: LuckPillar[];
  /** Approximate when the birth time is unknown (noon is used, error ≤ ~2 months of start age). */
  luckPillarsApproximate: boolean;
}

export const CONVENTIONS = [
  "true-solar-time",
  "late-zi-hour-same-day",
  "five-elements-equal-weight-visible",
  "luck-start-3-days-per-year",
];

const pad = (n: number) => String(n).padStart(2, "0");

function eightCharAt(t: WallTime) {
  return Solar.fromYmdHms(t.year, t.month, t.day, t.hour, t.minute, 0).getLunar().getEightChar();
}

function pillar(ganzhi: string, hiddenStems: string[], stemTenGod: string | null, hiddenTenGods: string[]): Pillar {
  const stem = ganzhi[0];
  const branch = ganzhi[1];
  return {
    ganzhi,
    stem,
    branch,
    stemElement: LunarUtil.WU_XING_GAN[stem],
    branchElement: LunarUtil.WU_XING_ZHI[branch],
    hiddenStems,
    stemTenGod,
    hiddenTenGods,
  };
}

export function buildChart(input: BirthInput): Chart {
  const known = input.time !== null;
  const { year, month, day } = input.date;

  let at: WallTime;
  let solar: ReturnType<typeof toTrueSolarTime> | null = null;
  const ambiguous: ("year" | "month")[] = [];

  if (known) {
    solar = toTrueSolarTime({ year, month, day, ...input.time! }, input.timeZone, input.longitude);
    at = solar;
  } else {
    // Without a time only the date is certain; the pillars at both ends of the day show whether a
    // solar term (and so the month or year pillar) changes during it.
    const start = eightCharAt({ year, month, day, hour: 0, minute: 0 });
    const end = eightCharAt({ year, month, day, hour: 23, minute: 59 });
    if (start.getYear() !== end.getYear()) ambiguous.push("year");
    if (start.getMonth() !== end.getMonth()) ambiguous.push("month");
    at = { year, month, day, hour: 12, minute: 0 };
  }

  const e = eightCharAt(at);
  const pillars = {
    year: pillar(e.getYear(), e.getYearHideGan(), e.getYearShiShenGan(), e.getYearShiShenZhi()),
    month: pillar(e.getMonth(), e.getMonthHideGan(), e.getMonthShiShenGan(), e.getMonthShiShenZhi()),
    day: pillar(e.getDay(), e.getDayHideGan(), null, e.getDayShiShenZhi()),
    hour: known ? pillar(e.getTime(), e.getTimeHideGan(), e.getTimeShiShenGan(), e.getTimeShiShenZhi()) : null,
  };

  const fiveElementCounts = Object.fromEntries(ELEMENTS.map((el) => [el, 0])) as Record<Element, number>;
  for (const p of Object.values(pillars)) {
    if (!p) continue;
    fiveElementCounts[p.stemElement]++;
    fiveElementCounts[p.branchElement]++;
  }

  const yun = e.getYun(input.gender === "male" ? 1 : 0);
  const luckPillars: LuckPillar[] = yun
    .getDaYun(9)
    .slice(1) // index 0 is the period before the first luck pillar starts
    .map((d: any) => ({ ganzhi: d.getGanZhi(), startYear: d.getStartYear(), startAge: d.getStartAge() }));

  return {
    meta: {
      gender: input.gender,
      birthTimeKnown: known,
      trueSolarTime: solar
        ? `${solar.year}-${pad(solar.month)}-${pad(solar.day)} ${pad(solar.hour)}:${pad(solar.minute)}`
        : null,
      solarCorrectionMinutes: solar ? solar.correctionMinutes : null,
      ambiguous,
      conventions: CONVENTIONS,
    },
    pillars,
    dayMaster: { stem: pillars.day.stem, element: pillars.day.stemElement },
    fiveElementCounts,
    luckPillars,
    luckPillarsApproximate: !known,
  };
}
