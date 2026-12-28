// Data for the "Luck pillars" explainer: the sample chart, its two neighbouring month terms, and the start that the
// calendar library works out in each direction (sect 1, 3 days = 1 year, the engine's default).
import { LunarUtil, Solar } from "lunar-javascript";
import { buildChart } from "@/engine/chart";
import { toTrueSolarTime } from "@/engine/solarTime";
import { SAMPLE_BIRTH } from "@/reading/sample";
import { moment } from "./solarTerms";

const MINUTE = 60_000;
const ms = (t: { year: number; month: number; day: number; hour: number; minute: number }) =>
  Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute);

export function luckExample() {
  const chart = buildChart(SAMPLE_BIRTH);
  const solar = toTrueSolarTime({ ...SAMPLE_BIRTH.date, ...SAMPLE_BIRTH.time }, SAMPLE_BIRTH.timeZone, SAMPLE_BIRTH.longitude);
  const lunar = Solar.fromYmdHms(solar.year, solar.month, solar.day, solar.hour, solar.minute, 0).getLunar();
  const prev = moment(lunar.getPrevJie().getSolar());
  const next = moment(lunar.getNextJie().getSolar());

  const direction = (gender: 0 | 1) => {
    const yun = lunar.getEightChar().getYun(gender);
    const forward: boolean = yun.isForward();
    const gapHours = Math.round(Math.abs(ms(solar) - ms(forward ? next : prev)) / MINUTE / 60);
    return {
      forward,
      gap: { days: Math.floor(gapHours / 24), hours: gapHours % 24 },
      start: { years: yun.getStartYear() as number, months: yun.getStartMonth() as number, days: yun.getStartDay() as number },
      startDate: moment(yun.getStartSolar()),
      pillars: yun.getDaYun(9).slice(1).map((d: any) => d.getGanZhi() as string) as string[],
    };
  };
  return { birth: SAMPLE_BIRTH, chart, solar, prev, next, female: direction(0), male: direction(1) };
}

/** The Ten God of a pillar's stem, read from the engine's table. */
export const stemTenGod = (dayMaster: string, stem: string): string => LunarUtil.SHI_SHEN[dayMaster + stem];
