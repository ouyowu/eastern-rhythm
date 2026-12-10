// Checks a model's weekly reading against the facts it was given. The prompt asks for the same things,
// but only this decides whether a reading is shown.
import { z } from "zod";
import { BRANCHES, STEMS } from "@/engine/chart";
import type { ReadingInput } from "./signals";

const Card = z.object({
  category: z.enum(["money", "emotion", "habit"]),
  text: z.string().min(1),
  basis: z.array(z.string()).min(1),
});

export const WeeklyReading = z.object({
  headline: z.string().min(1),
  hook: z.string().min(1),
  hookBasis: z.array(z.string()).min(1),
  actions: z.array(Card).length(3),
  calendar: z
    .array(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), title: z.string().min(1), basis: z.array(z.string()).min(1) }))
    .max(3),
});
export type WeeklyReading = z.infer<typeof WeeklyReading>;

const ZH_WEEKDAY: Record<string, string> = { 日: "Sun", 一: "Mon", 二: "Tue", 三: "Wed", 四: "Thu", 五: "Fri", 六: "Sat" };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Dates must be written exactly like this (no leading zero: 12/9, not 12/09), so they can be checked.
const ZH_DATE = /(?<!\d)([1-9]\d?)\/([1-9]\d?)（週([日一二三四五六])）/g;
const EN_DATE = new RegExp(`\\b(${MONTHS.join("|")}) ([1-9]\\d?) \\((Sun|Mon|Tue|Wed|Thu|Fri|Sat)\\)`, "g");
// Anything else that looks like a date or a weekday.
const ZH_LOOSE = /\d{1,2}\/\d{1,2}|\d{1,2}月\d{1,2}[日號号]|\d{4}-\d{1,2}-\d{1,2}|[週周]\s?[日一二三四五六]|星期[日天一二三四五六]|禮拜|礼拜/g;
const EN_LOOSE = new RegExp(
  `\\d{1,2}/\\d{1,2}|\\d{4}-\\d{1,2}-\\d{1,2}|\\b(${MONTHS.join("|")})[a-z]* \\d|\\b(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\\b|\\((Sun|Mon|Tue|Wed|Thu|Fri|Sat)\\)`,
  "gi",
);

const CLASH = /[冲沖]|clash/i;
const COMBINE = /六合|五合|相合|合日|合身|combin/i;
const HOUR_ONLY = /[時时]柱|hour pillar|子女|children|晚年|later life|old age/i;
const BANNED = /保持好心[態态]|一切都[會会][變变]好|stay positive|everything will be (fine|ok)|guarantee|保[證证]|穩賺|稳赚|diagnos|[診诊]斷|治療|治疗|\bcure\b/i;
// Common characters that only exist in simplified Chinese; models drift into them.
export const SIMPLIFIED = /[这们说时运财杀伤会对发为东车门间关开长见么问让认还进过钱实现经业]/g;

/** Valid sexagenary pairs only (stem and branch both yang or both yin), not preceded by 自 (自己未來 is not 己未). */
function ganzhiMentions(text: string): string[] {
  const out: string[] = [];
  const re = new RegExp(`[${STEMS}][${BRANCHES}]`, "g");
  for (const m of text.matchAll(re)) {
    if (STEMS.indexOf(m[0][0]) % 2 !== BRANCHES.indexOf(m[0][1]) % 2) continue;
    if (text[m.index! - 1] === "自") continue;
    out.push(m[0]);
  }
  return out;
}

function datesIn(text: string, input: ReadingInput, issues: string[], where: string): string[] {
  const zh = input.lang === "zh-Hant";
  const found: string[] = [];
  let rest = text;
  for (const m of text.matchAll(zh ? ZH_DATE : EN_DATE)) {
    const month = zh ? Number(m[1]) : MONTHS.indexOf(m[1]) + 1;
    const day = Number(m[2]);
    const weekday = zh ? ZH_WEEKDAY[m[3]] : m[3];
    const hit = input.days.find((d) => Number(d.date.slice(5, 7)) === month && Number(d.date.slice(8, 10)) === day);
    if (!hit) issues.push(`${where}: "${m[0]}" is not in this week (${input.week.start} to ${input.week.end}).`);
    else if (hit.weekday !== weekday) issues.push(`${where}: "${m[0]}" has the wrong weekday; ${hit.date} is a ${hit.weekday}.`);
    else found.push(hit.date);
    rest = rest.replace(m[0], " ");
  }
  for (const m of rest.matchAll(zh ? ZH_LOOSE : EN_LOOSE)) {
    issues.push(`${where}: "${m[0]}" — write dates only as ${zh ? "12/10（週四）" : "Dec 10 (Thu)"}.`);
  }
  return found;
}

export function validateReading(raw: unknown, input: ReadingInput): { reading?: WeeklyReading; issues: string[] } {
  const parsed = WeeklyReading.safeParse(raw);
  if (!parsed.success) return { issues: parsed.error.issues.map((i) => `${i.path.join(".") || "root"}: ${i.message}`) };
  const r = parsed.data;
  const issues: string[] = [];
  const zh = input.lang === "zh-Hant";
  const signals = new Map(input.signals.map((s) => [s.id, s]));
  const allowedGanzhi = new Set([
    ...Object.values(input.chart.pillars).filter((x): x is string => !!x),
    ...input.days.map((d) => d.ganzhi),
    ...(input.chart.currentLuckPillar ? [input.chart.currentLuckPillar] : []),
  ]);

  const checkText = (text: string, where: string, maxLen: number) => {
    if (zh) {
      const len = [...text.replace(/\s/g, "")].length;
      if (len > maxLen) issues.push(`${where}: ${len} characters, limit ${maxLen}.`);
      const simp = [...new Set(text.match(SIMPLIFIED) ?? [])];
      if (simp.length) issues.push(`${where}: simplified characters ${simp.join("")}; write Traditional Chinese.`);
      for (const g of ganzhiMentions(text)) {
        if (!allowedGanzhi.has(g)) issues.push(`${where}: "${g}" is not in the chart or this week.`);
      }
    } else {
      const words = text.trim().split(/\s+/).length;
      if (words > maxLen) issues.push(`${where}: ${words} words, limit ${maxLen}.`);
      if (/[㐀-鿿]/.test(text)) issues.push(`${where}: no Chinese characters in English readings.`);
    }
    if (BANNED.test(text)) issues.push(`${where}: banned phrase "${text.match(BANNED)![0]}".`);
    if (!input.birthTimeKnown && HOUR_ONLY.test(text)) {
      issues.push(`${where}: birth time is unknown, so nothing about "${text.match(HOUR_ONLY)![0]}".`);
    }
  };

  const checkBasis = (basis: string[], where: string) => {
    const unknown = basis.filter((b) => !signals.has(b));
    if (unknown.length) issues.push(`${where}: unknown basis ${unknown.join(", ")}.`);
    return basis.map((b) => signals.get(b)).filter((s) => !!s);
  };

  /** Dates and relations in the text must come from the cited signals. */
  const checkClaims = (text: string, basis: string[], where: string) => {
    const cited = checkBasis(basis, where);
    const citedDates = new Set(cited.map((s) => s.date).filter(Boolean));
    for (const d of datesIn(text, input, issues, where)) {
      if (!citedDates.has(d)) issues.push(`${where}: mentions ${d} but cites no signal for that day.`);
    }
    if (CLASH.test(text) && !cited.some((s) => s.id.includes(".冲."))) issues.push(`${where}: mentions a clash but cites no 冲 signal.`);
    if (COMBINE.test(text) && !cited.some((s) => /\.(六合|五合)\./.test(s.id))) {
      issues.push(`${where}: mentions a combination but cites no 六合/五合 signal.`);
    }
    return cited;
  };

  checkText(r.headline, "headline", zh ? 15 : 10);
  checkClaims(r.headline, [], "headline");
  checkText(r.hook, "hook", zh ? 60 : 35);
  checkClaims(r.hook, r.hookBasis, "hook");
  r.actions.forEach((a, i) => {
    checkText(a.text, `actions[${i}]`, zh ? 45 : 25);
    checkClaims(a.text, a.basis, `actions[${i}]`);
  });
  r.calendar.forEach((c, i) => {
    checkText(c.title, `calendar[${i}]`, zh ? 20 : 10);
    const cited = checkClaims(c.title, c.basis, `calendar[${i}]`);
    // The date is shown next to the title, so writing it again only repeats it.
    // (search, not test: these regexes are global, and test would keep lastIndex between titles)
    if (c.title.search(zh ? ZH_LOOSE : EN_LOOSE) >= 0) {
      issues.push(`calendar[${i}]: no date or weekday in the title; it is shown next to the date.`);
    }
    if (!input.days.some((d) => d.date === c.date)) issues.push(`calendar[${i}]: ${c.date} is not in this week.`);
    else if (!cited.some((s) => s.date === c.date)) issues.push(`calendar[${i}]: cites no signal for ${c.date}.`);
  });

  return issues.length ? { issues } : { reading: r, issues };
}
