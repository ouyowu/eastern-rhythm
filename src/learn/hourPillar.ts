// Data for the "Hour pillar" explainer. Every pillar is read from the calendar library the engine uses.
import { Solar } from "lunar-javascript";
import { BRANCHES, STEMS } from "@/engine/chart";
import { CITIES } from "@/engine/cities";
import { toTrueSolarTime } from "@/engine/solarTime";
import { dayMasterExample } from "./dayMaster";

/** Day and hour pillars `offset` days after 2000-01-01. */
function at(offset: number, hour: number, minute: number) {
  const d = Solar.fromYmd(2000, 1, 1).next(offset);
  const e = Solar.fromYmdHms(d.getYear(), d.getMonth(), d.getDay(), hour, minute, 0).getLunar().getEightChar();
  return { day: e.getDay() as string, hour: e.getTime() as string };
}

/** For each pair of day stems, the twelve hour stems from 子 to 亥 (子 taken after midnight). */
export function hourStemTable() {
  const byStem = new Map<string, string[]>();
  for (let i = 0; i < 10; i++) {
    const day = at(i, 0, 30).day[0];
    byStem.set(day, [...BRANCHES].map((_, b) => at(i, b * 2, 0).hour[0]));
  }
  return [0, 1, 2, 3, 4].map((i) => {
    const pair = [STEMS[i], STEMS[i + 5]];
    const stems = byStem.get(pair[0])!;
    if (stems.join() !== byStem.get(pair[1])!.join()) throw new Error("paired day stems differ");
    return { pair, stems };
  });
}

/** One 甲 day read just after midnight and in its last hour: same day pillar, different hour stem. */
export function ziHourExample() {
  let i = 0;
  while (at(i, 12, 0).day[0] !== "甲") i++;
  return { early: at(i, 0, 30), late: at(i, 23, 30), next: at(i + 1, 0, 30) };
}

export function hourExample() {
  const { birth, chart } = dayMasterExample();
  return { birth, chart, day: chart.pillars.day, hour: chart.pillars.hour! };
}

const CITY_IDS = ["newyork", "losangeles", "london", "bangkok", "singapore", "hongkong", "beijing", "sydney"];

/** Local clock time at which the 午 block (true solar 11:00–13:00) starts and ends in a few cities. */
export function wuHourByCity(date: { year: number; month: number; day: number }) {
  return CITY_IDS.map((id) => {
    const city = CITIES.find((c) => c.id === id)!;
    const { correctionMinutes } = toTrueSolarTime({ ...date, hour: 12, minute: 0 }, city.timeZone, city.longitude);
    const clock = (solarHour: number) => {
      const m = solarHour * 60 - correctionMinutes;
      return { hour: Math.floor(m / 60), minute: m % 60 };
    };
    return { city, from: clock(11), to: clock(13) };
  });
}
