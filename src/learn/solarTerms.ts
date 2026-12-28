// Solar terms as instants. lunar-javascript gives them in Beijing time (UTC+8, no daylight saving time applied);
// the pages need them in UTC and in other cities' local time.
import { Lunar, LunarYear } from "lunar-javascript";
import type { Moment } from "./format";

/** The twelve terms that start a BaZi month (節), in the order of the branches from 寅. */
export const MONTH_TERMS = ["立春", "惊蛰", "清明", "立夏", "芒种", "小暑", "立秋", "白露", "寒露", "立冬", "大雪", "小寒"];

export const moment = (solar: any): Moment => ({
  year: solar.getYear(),
  month: solar.getMonth(),
  day: solar.getDay(),
  hour: solar.getHour(),
  minute: solar.getMinute(),
});

/** Beijing-time moment of a solar term, from the table of the lunar year that starts in `year`. */
export function termBeijing(year: number, name: string): Moment {
  // 小寒 closes the BaZi year, so it falls in the next January (key XIAO_HAN in the library's table).
  const table = Lunar.fromYmd(year, 1, 1).getJieQiTable();
  return moment(table[name === "小寒" ? "XIAO_HAN" : name]);
}

export const beijingToUtc = (t: Moment) => Date.UTC(t.year, t.month - 1, t.day, t.hour - 8, t.minute);

export function localMoment(utcMs: number, timeZone: string): Moment {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric",
  }).formatToParts(new Date(utcMs));
  const n = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  return { year: n("year"), month: n("month"), day: n("day"), hour: n("hour"), minute: n("minute") };
}

/** First day of the lunar year (Lunar New Year). */
export const lunarNewYear = (year: number): Moment => moment(Lunar.fromYmd(year, 1, 1).getSolar());

/** True when no 立春 falls between this Lunar New Year and the day before the next one. */
export function hasNoLiChun(year: number): boolean {
  const day = (t: Moment) => Date.UTC(t.year, t.month - 1, t.day);
  const start = day(lunarNewYear(year));
  const end = day(lunarNewYear(year + 1));
  return [year, year + 1].every((y) => {
    const t = day(termBeijing(y, "立春"));
    return t < start || t >= end;
  });
}

export const yearGanzhi = (year: number): string => LunarYear.fromYear(year).getGanZhi();
