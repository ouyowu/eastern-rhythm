// Data for the "True solar time" explainer. Every number is produced by src/engine/solarTime.ts, the same code
// that corrects each chart; the page only formats it.
import { Solar } from "lunar-javascript";
import { buildChart } from "@/engine/chart";
import { CITIES } from "@/engine/cities";
import { equationOfTimeMinutes, toTrueSolarTime, wallTimeToUtc, type WallTime } from "@/engine/solarTime";
import { SAMPLE_BIRTH } from "@/reading/sample";

const MINUTE = 60_000;
const pad = (n: number) => String(n).padStart(2, "0");
export const hhmm = (t: { hour: number; minute: number }) => `${pad(t.hour)}:${pad(t.minute)}`;

/** The sample birth's correction, split into its two parts. */
export function solarExample() {
  const { date, time, timeZone, longitude } = SAMPLE_BIRTH;
  const wall: WallTime = { ...date, ...time };
  const utc = wallTimeToUtc(wall, timeZone);
  const zoneOffsetMinutes = (Date.UTC(wall.year, wall.month - 1, wall.day, wall.hour, wall.minute) - utc) / MINUTE;
  const solar = toTrueSolarTime(wall, timeZone, longitude);
  return {
    birth: SAMPLE_BIRTH,
    zoneOffsetHours: zoneOffsetMinutes / 60,
    zoneMeridian: zoneOffsetMinutes / 4,
    longitudeMinutes: longitude * 4 - zoneOffsetMinutes,
    equationMinutes: equationOfTimeMinutes(utc),
    solar,
  };
}

/** True solar time in every city of the birthplace list when the local clock reads 12:00 on `date`. */
export function noonByCity(date: { year: number; month: number; day: number }) {
  return CITIES.map((city) => {
    const solar = toTrueSolarTime({ ...date, hour: 12, minute: 0 }, city.timeZone, city.longitude);
    return { city, solar, correctionMinutes: solar.correctionMinutes };
  });
}

/** Smallest and largest equation of time over one year, sampled at 12:00 UTC each day. */
export function equationRange(year: number) {
  let min = { minutes: Infinity, date: "" };
  let max = { minutes: -Infinity, date: "" };
  for (let t = Date.UTC(year, 0, 1, 12); t < Date.UTC(year + 1, 0, 1); t += 86_400_000) {
    const minutes = equationOfTimeMinutes(t);
    const date = new Date(t).toISOString().slice(0, 10);
    if (minutes < min.minutes) min = { minutes, date };
    if (minutes > max.minutes) max = { minutes, date };
  }
  return { min, max };
}

/** The twelve two-hour blocks, read from the calendar library hour by hour. */
export function hourBlocks() {
  const branchAt = (hour: number): string => Solar.fromYmdHms(2000, 1, 1, hour, 30, 0).getLunar().getTimeZhi();
  const blocks: { branch: string; from: number; to: number }[] = [];
  for (let i = 0; i < 24; i++) {
    const hour = (23 + i) % 24; // start at 23:00, where the first block begins
    const branch = branchAt(hour);
    const last = blocks[blocks.length - 1];
    if (last && last.branch === branch) last.to = (hour + 1) % 24;
    else blocks.push({ branch, from: hour, to: (hour + 1) % 24 });
  }
  return blocks;
}

/** The first whole minute after the sample birth's clock time at which the uncorrected clock has already moved to
 *  the next hour block while true solar time has not. Shows the hour pillar under both readings. */
export function hourBoundaryExample() {
  const { date, timeZone, longitude } = SAMPLE_BIRTH;
  const clockPillar = (hour: number, minute: number): string =>
    Solar.fromYmdHms(date.year, date.month, date.day, hour, minute, 0).getLunar().getEightChar().getTime();
  for (let m = SAMPLE_BIRTH.time.hour * 60 + SAMPLE_BIRTH.time.minute; m < 24 * 60; m++) {
    const time = { hour: Math.floor(m / 60), minute: m % 60 };
    const chart = buildChart({ ...SAMPLE_BIRTH, time });
    const byClock = clockPillar(time.hour, time.minute);
    if (chart.pillars.hour!.ganzhi !== byClock) {
      const solar = toTrueSolarTime({ ...date, ...time }, timeZone, longitude);
      return { time, solar, byClock, bySolar: chart.pillars.hour!.ganzhi };
    }
  }
  throw new Error("no boundary found");
}
