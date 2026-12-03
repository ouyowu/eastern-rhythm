// Hand-written readings for the example chart (1994-08-15 14:22 Beijing, female) and the week of 2026-12-07.
// Used by tests and the dev preview until a model is connected. They pass validateReading (tested).
import type { WeeklyReading } from "./validate";

export const SAMPLE_BIRTH = {
  date: { year: 1994, month: 8, day: 15 },
  time: { hour: 14, minute: 22 },
  timeZone: "Asia/Shanghai",
  longitude: 116.4,
  gender: "female" as const,
};
export const SAMPLE_WEEK_START = { year: 2026, month: 12, day: 7 };

export const SAMPLE_READINGS: Record<"zh-Hant" | "en", WeeklyReading> = {
  "zh-Hant": {
    headline: "先收拳，後半週再出擊",
    hook: "你常替別人把事情扛下來，這週前半段容易越扛越煩。",
    hookBasis: ["natal.dayMaster"],
    actions: [
      { category: "money", text: "報價和談判排在 12/10（週四），這天的五合讓你更容易談成。", basis: ["day.2026-12-10.五合.day"] },
      { category: "emotion", text: "12/7（週一）沖到日支，重要訊息先放兩小時再發。", basis: ["day.2026-12-07.冲.day"] },
      { category: "habit", text: "卡關時離開座位走十分鐘，比硬撐更有效。", basis: ["natal.fiveElements"] },
    ],
    calendar: [
      { date: "2026-12-07", title: "放慢日：重大決定緩半天", basis: ["day.2026-12-07.冲.day"] },
      { date: "2026-12-10", title: "推進日：適合談合作與報價", basis: ["day.2026-12-10.五合.day"] },
    ],
  },
  en: {
    headline: "Hold back early, push late",
    hook: "You tend to carry everyone's load; early this week that turns into quiet resentment.",
    hookBasis: ["natal.dayMaster"],
    actions: [
      { category: "money", text: "Put pitches and negotiations on Dec 10 (Thu), your strongest day for agreement.", basis: ["day.2026-12-10.五合.day"] },
      { category: "emotion", text: "Dec 7 (Mon) is a friction day: let important replies sit for two hours.", basis: ["day.2026-12-07.冲.day"] },
      { category: "habit", text: "When stuck, walk for ten minutes instead of forcing it.", basis: ["natal.fiveElements"] },
    ],
    calendar: [
      { date: "2026-12-07", title: "Slow-down window: delay big decisions", basis: ["day.2026-12-07.冲.day"] },
      { date: "2026-12-10", title: "Push day: pitches and deals", basis: ["day.2026-12-10.五合.day"] },
    ],
  },
};
