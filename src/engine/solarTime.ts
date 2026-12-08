// Local clock time → true solar time.
// 1. Wall clock in an IANA zone → UTC (Intl carries historical DST, e.g. China 1986–91, Taiwan, Hong Kong).
// 2. Local mean time = UTC + longitude × 4 min.
// 3. True solar time = local mean time + equation of time (NOAA approximation, error < 1 min).
// Reference: NOAA General Solar Position Calculations (gml.noaa.gov/grad/solcalc/solareqns.PDF).

export interface WallTime {
  year: number;
  month: number; // 1–12
  day: number;
  hour: number;
  minute: number;
}

const MINUTE = 60_000;

function zoneOffsetMs(utcMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(new Date(utcMs));
  const n = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const asUtc = Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"), n("second"));
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

/** UTC instant (ms) of a wall-clock time in `timeZone`. */
export function wallTimeToUtc(t: WallTime, timeZone: string): number {
  const naive = Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute);
  let utc = naive - zoneOffsetMs(naive, timeZone);
  // Second pass settles times next to an offset change.
  utc = naive - zoneOffsetMs(utc, timeZone);
  return utc;
}

/** Equation of time in minutes (apparent − mean solar time). */
export function equationOfTimeMinutes(utcMs: number): number {
  const d = new Date(utcMs);
  const startOfYear = Date.UTC(d.getUTCFullYear(), 0, 1);
  const dayOfYear = Math.floor((utcMs - startOfYear) / 86_400_000) + 1;
  const isLeap = new Date(Date.UTC(d.getUTCFullYear(), 1, 29)).getUTCMonth() === 1;
  const hour = d.getUTCHours() + d.getUTCMinutes() / 60;
  const g = ((2 * Math.PI) / (isLeap ? 366 : 365)) * (dayOfYear - 1 + (hour - 12) / 24);
  return (
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g))
  );
}

export interface TrueSolarTime extends WallTime {
  /** Total correction applied to the wall clock, in minutes. */
  correctionMinutes: number;
}

export function toTrueSolarTime(t: WallTime, timeZone: string, longitude: number): TrueSolarTime {
  const utc = wallTimeToUtc(t, timeZone);
  const solarMs = utc + longitude * 4 * MINUTE + equationOfTimeMinutes(utc) * MINUTE;
  const s = new Date(Math.round(solarMs / MINUTE) * MINUTE);
  const wallAsUtc = Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute);
  return {
    year: s.getUTCFullYear(),
    month: s.getUTCMonth() + 1,
    day: s.getUTCDate(),
    hour: s.getUTCHours(),
    minute: s.getUTCMinutes(),
    correctionMinutes: Math.round((s.getTime() - wallAsUtc) / MINUTE),
  };
}
