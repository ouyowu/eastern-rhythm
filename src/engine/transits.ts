// Daily 干支 for a date range and their fixed-table relations to the natal chart.
// Only relations with one textbook definition are listed (六冲, 六合, 天干五合 with the day master).
// Whether a day is "good" or "risky" is a judgment and is left to the chosen method.
import { Solar, LunarUtil } from "lunar-javascript";
import { BRANCHES, STEMS, type Chart } from "./chart";

export type RelationType = "冲" | "六合" | "五合";

export interface Relation {
  type: RelationType;
  /** Which natal pillar it touches; the day master for 五合. */
  natal: "year" | "month" | "day" | "hour";
  natalChar: string;
  dayChar: string;
}

export interface DayTransit {
  date: string; // YYYY-MM-DD
  ganzhi: string;
  monthGanzhi: string; // month pillar at noon that day
  tenGod: string; // day stem relative to the day master
  relations: Relation[];
}

const pad = (n: number) => String(n).padStart(2, "0");

export function transitsFor(chart: Chart, start: { year: number; month: number; day: number }, days: number): DayTransit[] {
  const out: DayTransit[] = [];
  const dm = chart.dayMaster.stem;
  const base = Date.UTC(start.year, start.month - 1, start.day);
  for (let i = 0; i < days; i++) {
    const d = new Date(base + i * 86_400_000);
    const lunar = Solar.fromYmdHms(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), 12, 0, 0).getLunar();
    const ganzhi: string = lunar.getDayInGanZhi();
    const [stem, branch] = ganzhi;

    const relations: Relation[] = [];
    for (const key of ["year", "month", "day", "hour"] as const) {
      const p = chart.pillars[key];
      if (!p) continue;
      const bi = BRANCHES.indexOf(branch);
      if (LunarUtil.CHONG[bi] === p.branch) relations.push({ type: "冲", natal: key, natalChar: p.branch, dayChar: branch });
      if (LunarUtil.HE_ZHI_6[bi] === p.branch) relations.push({ type: "六合", natal: key, natalChar: p.branch, dayChar: branch });
    }
    if (LunarUtil.HE_GAN_5[STEMS.indexOf(stem)] === dm) {
      relations.push({ type: "五合", natal: "day", natalChar: dm, dayChar: stem });
    }

    out.push({
      date: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
      ganzhi,
      monthGanzhi: lunar.getMonthInGanZhiExact(),
      tenGod: LunarUtil.SHI_SHEN[dm + stem],
      relations,
    });
  }
  return out;
}
