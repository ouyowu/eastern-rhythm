// Checks the explainer data against sources outside the calendar library (see each comment).
import { describe, expect, it } from "vitest";
import { BRANCHES } from "@/engine/chart";
import { CONTROLS, GENERATES, MEMBERS, elementCounts } from "./fiveElements";
import { hourExample, hourStemTable, wuHourByCity, ziHourExample } from "./hourPillar";
import { luckExample } from "./luckPillars";
import { MONTH_TERMS, termBeijing } from "./solarTerms";
import { SIXTY, twelveBranches, yearPosition } from "./stemsBranches";
import { fireGoat, pillarsAt } from "./year2027";

describe("2027 explainer", () => {
  const y = fireGoat();

  // National Astronomical Observatory of Japan, 暦要項 2027 (Japan time = Beijing time + 1 h), read 2026-12-29.
  // eco.mtk.nao.ac.jp/koyomi/yoko/2027/rekiyou272.html
  it("matches the month terms published by NAOJ to the minute (one minute for rounding)", () => {
    const naoj = ["02-04 10:46", "03-06 04:40", "04-05 09:17", "05-06 02:25", "06-06 06:26", "07-07 16:37", "08-08 02:27", "09-08 05:28", "10-08 21:17", "11-08 00:39", "12-07 17:38"];
    naoj.forEach((s, i) => {
      const [, m, d, h, min] = s.match(/(\d+)-(\d+) (\d+):(\d+)/)!.map(Number);
      const t = termBeijing(2027, MONTH_TERMS[i]);
      const diff = Date.UTC(t.year, t.month - 1, t.day, t.hour + 1, t.minute) - Date.UTC(2027, m - 1, d, h, min);
      expect(Math.abs(diff), MONTH_TERMS[i]).toBeLessThanOrEqual(60_000);
    });
  });

  // JPL Horizons: the Sun's apparent ecliptic longitude passes 315° between 01:46 and 01:47 UTC on 2027-02-04.
  it("puts Li Chun at 01:46 UTC", () => {
    expect(y.liChunUtc).toEqual({ year: 2027, month: 2, day: 4, hour: 1, minute: 46 });
    expect(y.cities.find((c) => c.city.id === "newyork")!.local).toMatchObject({ month: 2, day: 3, hour: 20, minute: 46 });
  });

  it("changes the year and month pillars at Li Chun, not at Lunar New Year", () => {
    expect(pillarsAt(2027, 2, 4, 9, 45)).toEqual({ year: "丙午", month: "辛丑" });
    expect(pillarsAt(2027, 2, 4, 9, 47)).toEqual({ year: "丁未", month: "壬寅" });
    expect(pillarsAt(2027, 2, 5, 12, 0).year).toBe("丁未");
  });

  // Hong Kong Observatory conversion table T2027e.txt: "Ding-wei - year of the Goat", 1st lunar month on 2027/2/6.
  it("has the pillar and Lunar New Year of the Hong Kong Observatory table", () => {
    expect(y.ganzhi).toBe("丁未");
    expect(y.newYear).toMatchObject({ year: 2027, month: 2, day: 6 });
    expect(y.nextNewYear).toMatchObject({ year: 2028, month: 1, day: 26 });
    expect(y.position).toBe(44);
    expect(y.noLiChun).toBe(true);
  });
});

describe("stems and branches explainer", () => {
  it("pairs into 60 distinct pillars and finds a year's place in them", () => {
    expect(new Set(SIXTY.map((p) => p.stem + p.branch)).size).toBe(60);
    const name = (year: number) => { const p = SIXTY[yearPosition(year) - 1]; return p.stem + p.branch; };
    expect([name(1984), name(2012), name(2027)]).toEqual(["甲子", "壬辰", "丁未"]);
  });

  // 淵海子平, 地支藏遁歌 (zh.wikisource.org/wiki/淵海子平), as sets; the song's order varies with its rhyme.
  it("has the hidden stems of the Yuanhai Ziping song", () => {
    const song: Record<string, string> = { 子: "癸", 丑: "癸辛己", 寅: "甲丙戊", 卯: "乙", 辰: "乙戊癸", 巳: "庚丙戊", 午: "丁己", 未: "乙己丁", 申: "庚壬戊", 酉: "辛", 戌: "辛丁戊", 亥: "壬甲" };
    for (const b of twelveBranches(2027)) expect([...b.hiddenStems].sort()).toEqual([...song[b.branch]].sort());
  });

  it("starts the 寅 month at Li Chun and the 丑 month the next January", () => {
    const rows = twelveBranches(2027);
    expect(rows[BRANCHES.indexOf("寅")].monthStart).toMatchObject({ year: 2027, month: 2, day: 4 });
    expect(rows[BRANCHES.indexOf("子")].monthStart).toMatchObject({ year: 2027, month: 12, day: 7 });
    expect(rows[BRANCHES.indexOf("丑")].monthStart).toMatchObject({ year: 2028, month: 1, day: 6 });
  });
});

describe("five elements explainer", () => {
  // 淮南子·天文訓: 水生木,木生火,火生土,土生金,金生水 and 甲乙寅卯木也;丙丁巳午火也;戊己四季土也;庚辛申酉金也;壬癸亥子水也.
  // 淮南子·墜形訓: 木勝土,土勝水,水勝火,火勝金,金勝木.
  it("has the cycles and the members listed in the Huainanzi", () => {
    expect(GENERATES.map((g) => g.from + g.to).sort()).toEqual(["水木", "木火", "火土", "土金", "金水"].sort());
    expect(CONTROLS.map((g) => g.from + g.to).sort()).toEqual(["木土", "土水", "水火", "火金", "金木"].sort());
    expect(MEMBERS.map((m) => m.element + [...m.stems, ...m.branches].sort().join(""))).toEqual(
      [["木", "甲乙寅卯"], ["火", "丙丁巳午"], ["土", "戊己辰戌丑未"], ["金", "庚辛申酉"], ["水", "壬癸亥子"]].map(([e, s]) => e + [...s].sort().join("")),
    );
  });

  it("uses an example with no visible Fire but Fire among the hidden stems", () => {
    const { visible, hidden } = elementCounts();
    expect(Object.values(visible).reduce((a, b) => a + b)).toBe(8);
    expect(visible.火).toBe(0);
    expect(hidden.火).toBe(2);
  });
});

describe("hour pillar explainer", () => {
  // 三命通會 卷二 論遁月時: 甲己還加甲,乙庚丙作初,丙辛從戊起,丁壬庚子居,戊癸何方發,壬子是直途.
  it("starts each day's 子 hour on the stem the verse gives", () => {
    expect(hourStemTable().map((r) => r.pair.join("") + r.stems[0])).toEqual(["甲己甲", "乙庚丙", "丙辛戊", "丁壬庚", "戊癸壬"]);
  });

  it("gives the sample chart's hour stem from the table", () => {
    const { day, hour } = hourExample();
    const row = hourStemTable().find((r) => r.pair.includes(day.stem))!;
    expect(row.stems[BRANCHES.indexOf(hour.branch)]).toBe(hour.stem);
  });

  it("keeps the day pillar after 23:00 but takes the next day's hour stem", () => {
    const { early, late, next } = ziHourExample();
    expect(late.day).toBe(early.day);
    expect(late.hour).not.toBe(early.hour);
    expect(late.hour).toBe(next.hour);
  });

  it("puts two hours of clock time in every 午 block", () => {
    for (const { from, to } of wuHourByCity({ year: 2027, month: 6, day: 21 })) {
      expect(to.hour * 60 + to.minute - from.hour * 60 - from.minute).toBe(120);
    }
  });
});

describe("luck pillars explainer", () => {
  const ex = luckExample();

  it("agrees with the chart the site draws", () => {
    expect(ex.chart.luckPillars.map((p) => p.ganzhi)).toEqual(ex.female.pillars);
    expect(ex.chart.luckPillars[0].startYear).toBe(ex.female.startDate.year);
  });

  // 三命通會 卷二 論大運: a Yang-year man counts forward to the next term, a Yang-year woman back to the last one.
  it("runs back for a woman born in a Yang year and forward for a man", () => {
    expect(ex.chart.pillars.year.stem).toBe("甲");
    expect(ex.female.forward).toBe(false);
    expect(ex.male.forward).toBe(true);
  });

  it("turns 3 days into 1 year in both directions", () => {
    for (const d of [ex.female, ex.male]) {
      const years = (d.gap.days + d.gap.hours / 24) / 3;
      expect(Math.abs(d.start.years + d.start.months / 12 + d.start.days / 360 - years)).toBeLessThan(0.06);
    }
  });
});
