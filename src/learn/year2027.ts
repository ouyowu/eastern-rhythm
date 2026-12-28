// Data for the "Year of the Fire Goat 2027" explainer. Pillars, solar terms and relations come from the engine's
// calendar library; src/learn/year2027.test.ts checks the dates against published astronomical tables.
import { LunarUtil, Solar } from "lunar-javascript";
import { BRANCHES, STEMS } from "@/engine/chart";
import { CITIES } from "@/engine/cities";
import { stemElement } from "./dayMaster";
import { beijingToUtc, hasNoLiChun, localMoment, lunarNewYear, termBeijing, yearGanzhi } from "./solarTerms";

export const YEAR = 2027;

const CITY_IDS = ["losangeles", "newyork", "london", "bangkok", "singapore", "tokyo", "sydney", "auckland"];

export function fireGoat() {
  const ganzhi = yearGanzhi(YEAR);
  const [stem, branch] = ganzhi;
  const liChun = termBeijing(YEAR, "立春");
  const utc = beijingToUtc(liChun);
  const bi = BRANCHES.indexOf(branch);
  return {
    ganzhi,
    stem,
    branch,
    stemElement: stemElement(stem),
    branchElement: LunarUtil.WU_XING_ZHI[branch],
    hiddenStems: LunarUtil.ZHI_HIDE_GAN[branch] as string[],
    /** 1–60 */
    position: Array.from({ length: 60 }, (_, i) => STEMS[i % 10] + BRANCHES[i % 12]).indexOf(ganzhi) + 1,
    previousGanzhi: yearGanzhi(YEAR - 1),
    liChun,
    liChunUtc: localMoment(utc, "UTC"),
    nextLiChun: termBeijing(YEAR + 1, "立春"),
    newYear: lunarNewYear(YEAR),
    nextNewYear: lunarNewYear(YEAR + 1),
    noLiChun: hasNoLiChun(YEAR),
    noLiChunYears: Array.from({ length: 19 }, (_, i) => 2020 + i).filter(hasNoLiChun),
    cities: CITY_IDS.map((id) => {
      const city = CITIES.find((c) => c.id === id)!;
      return { city, local: localMoment(utc, city.timeZone) };
    }),
    clash: LunarUtil.CHONG[bi] as string,
    combinesBranch: LunarUtil.HE_ZHI_6[bi] as string,
    combinesStem: LunarUtil.HE_GAN_5[STEMS.indexOf(stem)] as string,
    /** What each Day Master calls the year's stem. */
    byDayMaster: [...STEMS].map((dm) => ({ dm, element: stemElement(dm), tenGod: LunarUtil.SHI_SHEN[dm + stem] as string })),
  };
}

/** Year and month pillars the calendar library gives at a Beijing clock time. */
export function pillarsAt(y: number, m: number, d: number, hour: number, minute: number) {
  const e = Solar.fromYmdHms(y, m, d, hour, minute, 0).getLunar().getEightChar();
  return { year: e.getYear() as string, month: e.getMonth() as string };
}
