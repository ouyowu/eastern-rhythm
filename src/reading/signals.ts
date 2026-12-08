// The only facts a reading may use. Each gets an id; every action card must cite one, and the validator
// checks the citation and any date or 干支 in the text against this list.
import type { Chart } from "@/engine/chart";
import type { DayTransit } from "@/engine/transits";
import { tenGod } from "@/i18n";

// Ten-god names go in traditional form: the model copies what it sees.
const tg = (t: string | null) => (t ? tenGod(t, "zh-Hant") : null);

export interface Signal {
  id: string;
  /** Set for signals tied to one day of the week. */
  date?: string;
  fact: string;
}

export interface ReadingInput {
  lang: "zh-Hant" | "en";
  week: { start: string; end: string };
  birthTimeKnown: boolean;
  chart: {
    pillars: Record<"year" | "month" | "day" | "hour", string | null>;
    dayMaster: string;
    tenGods: Record<"year" | "month" | "hour", string | null>;
    fiveElementCounts: Record<string, number>;
    currentLuckPillar: string | null;
  };
  days: { date: string; weekday: string; ganzhi: string; tenGod: string }[];
  signals: Signal[];
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const weekdayOf = (date: string) => WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];

export function buildReadingInput(chart: Chart, week: DayTransit[], lang: ReadingInput["lang"], year: number): ReadingInput {
  const p = chart.pillars;
  const signals: Signal[] = [
    { id: "natal.dayMaster", fact: `Day master ${chart.dayMaster.stem} (${chart.dayMaster.element})` },
    {
      id: "natal.fiveElements",
      fact: `Five-element counts ${Object.entries(chart.fiveElementCounts).map(([e, n]) => `${e}${n}`).join(" ")}`,
    },
  ];
  for (const key of ["year", "month", "hour"] as const) {
    const god = tg(p[key]?.stemTenGod ?? null);
    if (god) signals.push({ id: `natal.tenGod.${key}`, fact: `${key} stem ${p[key]!.stem} is ${god} to the day master` });
  }
  for (const d of week) {
    signals.push({ id: `day.${d.date}`, date: d.date, fact: `${d.date} is a ${d.ganzhi} day; its stem is ${tg(d.tenGod)} to the day master` });
    for (const r of d.relations) {
      signals.push({
        id: `day.${d.date}.${r.type}.${r.natal}`,
        date: d.date,
        fact: `${d.date}: day ${r.dayChar} ${r.type} natal ${r.natal} ${r.natal === "day" && r.type === "五合" ? "stem" : "branch"} ${r.natalChar}`,
      });
    }
  }

  const current = [...chart.luckPillars].reverse().find((l) => l.startYear <= year);
  return {
    lang,
    week: { start: week[0].date, end: week[week.length - 1].date },
    birthTimeKnown: chart.meta.birthTimeKnown,
    chart: {
      pillars: { year: p.year.ganzhi, month: p.month.ganzhi, day: p.day.ganzhi, hour: p.hour?.ganzhi ?? null },
      dayMaster: `${chart.dayMaster.stem}${chart.dayMaster.element}`,
      tenGods: { year: tg(p.year.stemTenGod), month: tg(p.month.stemTenGod), hour: tg(p.hour?.stemTenGod ?? null) },
      fiveElementCounts: chart.fiveElementCounts,
      currentLuckPillar: current?.ganzhi ?? null,
    },
    days: week.map((d) => ({ date: d.date, weekday: weekdayOf(d.date), ganzhi: d.ganzhi, tenGod: tg(d.tenGod)! })),
    signals,
  };
}
