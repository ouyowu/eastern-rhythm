// Daily guide: a colour to wear and the almanac's dos and don'ts, all from fixed tables (no model).
// Colour rule (user's choice, 2026-12-11): compare the day stem's element with the day master's.
//   day = me or feeds me (比劫 / 印)  → wear the day's own element, go with it
//   I feed the day (食傷, drains me)  → wear what feeds me (印)
//   I control the day (財, costs me)  → wear my own element (比劫)
//   the day controls me (官殺)        → wear what feeds me (印): it turns the pressure into support
// Dos and don'ts: the traditional almanac (通書) as lunar-javascript gives it, the same for everyone, cut down to the
// activities people still plan for. Personal: a day whose branch clashes (六冲) with the natal day branch is a
// slow-down day.
import { LunarUtil, Solar } from "lunar-javascript";
import { BRANCHES, type Chart, type Element } from "./chart";

const CYCLE: Element[] = ["木", "火", "土", "金", "水"];
const next = (e: Element, n: number) => CYCLE[(CYCLE.indexOf(e) + n) % 5];

export type Relation = "same" | "feedsMe" | "iFeed" | "iControl" | "controlsMe";
export type Activity = "travel" | "trade" | "move" | "wedding" | "renovate" | "haircut" | "pray" | "newJob";

// Almanac terms (simplified, as the library returns them) → the activity they stand for. Others are left out.
const TERMS: Record<string, Activity> = {
  出行: "travel", 交易: "trade", 开市: "trade", 立券: "trade", 纳财: "trade",
  移徙: "move", 入宅: "move", 嫁娶: "wedding", 动土: "renovate", 修造: "renovate", 破土: "renovate",
  理发: "haircut", 祈福: "pray", 赴任: "newJob",
};

export interface DayGuide {
  date: string; // YYYY-MM-DD
  ganzhi: string;
  dayElement: Element;
  relation: Relation;
  wear: Element;
  good: Activity[];
  avoid: Activity[];
  /** The almanac says 诸事不宜: nothing important. */
  allAvoid: boolean;
  /** The day's branch clashes with the natal day branch. */
  clash: boolean;
}

export function relationOf(me: Element, day: Element): Relation {
  if (day === me) return "same";
  if (next(day, 1) === me) return "feedsMe";
  if (next(me, 1) === day) return "iFeed";
  if (next(me, 2) === day) return "iControl";
  return "controlsMe";
}

export function wearFor(me: Element, relation: Relation, day: Element): Element {
  if (relation === "same" || relation === "feedsMe") return day;
  if (relation === "iControl") return me;
  return next(me, 4); // the element that feeds me
}

const activities = (terms: string[]) => [...new Set(terms.map((t) => TERMS[t]).filter((a): a is Activity => !!a))];
const pad = (n: number) => String(n).padStart(2, "0");

export function dailyGuide(chart: Chart, start: { year: number; month: number; day: number }, days: number): DayGuide[] {
  const me = chart.dayMaster.element;
  const base = Date.UTC(start.year, start.month - 1, start.day);
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(base + i * 86_400_000);
    const lunar = Solar.fromYmdHms(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), 12, 0, 0).getLunar();
    const ganzhi: string = lunar.getDayInGanZhi();
    const dayElement = LunarUtil.WU_XING_GAN[ganzhi[0]] as Element;
    const relation = relationOf(me, dayElement);
    const ji: string[] = lunar.getDayJi();
    const allAvoid = ji.includes("诸事不宜");
    const good = activities(lunar.getDayYi());
    return {
      date: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
      ganzhi,
      dayElement,
      relation,
      wear: wearFor(me, relation, dayElement),
      good: allAvoid ? [] : good,
      avoid: activities(ji).filter((a) => !good.includes(a)),
      allAvoid,
      clash: LunarUtil.CHONG[BRANCHES.indexOf(ganzhi[1])] === chart.pillars.day.branch,
    };
  });
}

// The day's 干支 and its stem's element, for a page that has no chart yet (the home page's cover).
export function dayPillar(date: { year: number; month: number; day: number }): { ganzhi: string; element: Element } {
  const ganzhi: string = Solar.fromYmdHms(date.year, date.month, date.day, 12, 0, 0).getLunar().getDayInGanZhi();
  return { ganzhi, element: LunarUtil.WU_XING_GAN[ganzhi[0]] as Element };
}
