import { describe, expect, it } from "vitest";
import { buildChart } from "@/engine/chart";
import { transitsFor } from "@/engine/transits";
import { generateWeeklyReading, type CallModel } from "./generate";
import { buildReadingInput } from "./signals";
import { validateReading, type WeeklyReading } from "./validate";

// 甲戌 壬申 癸酉 己未; week of 2026-12-07: 12-07 乙卯 (冲 day branch 酉, 六合 year branch 戌), 12-10 戊午 (五合 day master, 六合 hour 未).
const chart = buildChart({ date: { year: 1994, month: 8, day: 15 }, time: { hour: 14, minute: 22 }, timeZone: "Asia/Shanghai", longitude: 116.4, gender: "female" });
const week = transitsFor(chart, { year: 2026, month: 12, day: 7 }, 7);
const zh = buildReadingInput(chart, week, "zh-Hant", 2026);
const en = buildReadingInput(chart, week, "en", 2026);

const goodZh: WeeklyReading = {
  headline: "先收拳，後半週再出擊",
  hook: "你常替別人把事情扛下來，這週前半段容易越扛越煩。",
  hookBasis: ["natal.dayMaster"],
  actions: [
    { category: "money", text: "報價和談判排在 12/10（週四），這天的五合讓你更容易談成。", basis: ["day.2026-12-10.五合.day"] },
    { category: "emotion", text: "12/7（週一）沖到日支，重要訊息先放兩小時再發。", basis: ["day.2026-12-07.冲.day"] },
    { category: "habit", text: "卡關時離開座位走十分鐘，比硬撐更有效。", basis: ["natal.fiveElements"] },
  ],
  calendar: [{ date: "2026-12-07", title: "放慢日：重大決定緩半天", basis: ["day.2026-12-07.冲.day"] }],
};

const goodEn: WeeklyReading = {
  headline: "Hold back early, push late",
  hook: "You tend to carry everyone's load; early this week that turns into quiet resentment.",
  hookBasis: ["natal.dayMaster"],
  actions: [
    { category: "money", text: "Put pitches and negotiations on Dec 10 (Thu), your strongest day for agreement.", basis: ["day.2026-12-10.五合.day"] },
    { category: "emotion", text: "Dec 7 (Mon) is a friction day: let important replies sit for two hours.", basis: ["day.2026-12-07.冲.day"] },
    { category: "habit", text: "When stuck, walk for ten minutes instead of forcing it.", basis: ["natal.fiveElements"] },
  ],
  calendar: [{ date: "2026-12-07", title: "Slow-down window: delay big decisions", basis: ["day.2026-12-07.冲.day"] }],
};

const withAction = (r: WeeklyReading, i: number, patch: Partial<WeeklyReading["actions"][number]>): WeeklyReading => ({
  ...r,
  actions: r.actions.map((a, j) => (j === i ? { ...a, ...patch } : a)),
});

describe("reading input", () => {
  it("lists the week's relations as citable signals", () => {
    expect(zh.signals.map((s) => s.id)).toEqual(expect.arrayContaining([
      "day.2026-12-07.冲.day", "day.2026-12-07.六合.year", "day.2026-12-10.五合.day", "day.2026-12-10.六合.hour",
    ]));
    expect(zh.days[3]).toEqual({ date: "2026-12-10", weekday: "Thu", ganzhi: "戊午", tenGod: "正官" });
    expect(zh.chart.tenGods.hour).toBe("七殺");
  });
});

describe("validateReading", () => {
  it("accepts readings that stick to the facts", () => {
    expect(validateReading(goodZh, zh).issues).toEqual([]);
    expect(validateReading(goodEn, en).issues).toEqual([]);
  });

  it("rejects the wrong weekday and dates outside the week", () => {
    const wrongDay = withAction(goodZh, 0, { text: "報價排在 12/10（週三），比較容易談成。" });
    expect(validateReading(wrongDay, zh).issues.join()).toContain("wrong weekday");
    const outside = withAction(goodZh, 0, { text: "報價排在 12/20（週日），比較容易談成。" });
    expect(validateReading(outside, zh).issues.join()).toContain("not in this week");
  });

  it("rejects dates and weekdays in other formats", () => {
    expect(validateReading(withAction(goodZh, 0, { text: "週四適合報價。" }), zh).issues.join()).toContain("write dates only");
    expect(validateReading(withAction(goodEn, 0, { text: "Pitch on Thursday." }), en).issues.join()).toContain("write dates only");
    expect(validateReading(withAction(goodEn, 0, { text: "Pitch on 12/10." }), en).issues.join()).toContain("write dates only");
  });

  it("rejects a day or relation the cited signals do not support", () => {
    // The blueprint's mistake: calling 12/10 a clash day.
    const r = withAction(goodZh, 1, { text: "12/10（週四）沖日支，別在氣頭上拍板。", basis: ["day.2026-12-10.五合.day"] });
    expect(validateReading(r, zh).issues.join()).toContain("cites no 冲 signal");
    const noDay = withAction(goodZh, 0, { text: "報價排在 12/9（週三）。", basis: ["natal.dayMaster"] });
    expect(validateReading(noDay, zh).issues.join()).toContain("cites no signal for that day");
    const made = withAction(goodZh, 0, { basis: ["day.2026-12-10.財星合身"] });
    expect(validateReading(made, zh).issues.join()).toContain("unknown basis");
  });

  it("rejects 干支 that are not in the chart or the week", () => {
    const r = withAction(goodZh, 2, { text: "本週丙午日最旺，適合衝刺。" });
    expect(validateReading(r, zh).issues.join()).toContain("丙午");
    // 自己未來 contains 己未 but is not a pillar.
    expect(validateReading(withAction(goodZh, 2, { text: "想想自己未來想要什麼。" }), zh).issues).toEqual([]);
  });

  it("checks script, length, banned phrases and unknown birth time", () => {
    expect(validateReading(withAction(goodZh, 2, { text: "这周多走路。" }), zh).issues.join()).toContain("simplified");
    expect(validateReading(withAction(goodEn, 2, { text: "Walk more (癸水)." }), en).issues.join()).toContain("no Chinese");
    expect(validateReading(withAction(goodZh, 2, { text: "走".repeat(46) }), zh).issues.join()).toContain("limit 45");
    expect(validateReading(withAction(goodEn, 2, { text: "Just stay positive this week." }), en).issues.join()).toContain("banned");

    const noTime = buildChart({ date: { year: 1994, month: 8, day: 15 }, time: null, timeZone: "Asia/Shanghai", longitude: 116.4, gender: "female" });
    const input = buildReadingInput(noTime, transitsFor(noTime, { year: 2026, month: 12, day: 7 }, 7), "zh-Hant", 2026);
    expect(validateReading(withAction(goodZh, 2, { text: "時柱顯示你晚年安穩。", basis: ["natal.dayMaster"] }), input).issues.join())
      .toContain("birth time is unknown");
  });

  it("rejects malformed output", () => {
    expect(validateReading({ headline: "x" }, zh).issues.length).toBeGreaterThan(0);
    expect(validateReading({ ...goodZh, actions: goodZh.actions.slice(0, 2) }, zh).issues.join()).toContain("actions");
  });
});

describe("generateWeeklyReading", () => {
  it("retries with the failures and returns the first valid reading", async () => {
    const bad = withAction(goodZh, 1, { text: "12/10（週四）沖日支。", basis: ["day.2026-12-10.五合.day"] });
    const replies = ["not json", JSON.stringify(bad), "```json\n" + JSON.stringify(goodZh) + "\n```"];
    const seen: string[] = [];
    const call: CallModel = async (_system, messages) => {
      seen.push(messages[messages.length - 1].content);
      return replies.shift()!;
    };
    const result = await generateWeeklyReading(zh, call);
    expect(result.reading).toEqual(goodZh);
    expect(result.attempts).toBe(3);
    expect(result.failures[0]).toEqual(["Output is not valid JSON."]);
    expect(seen[2]).toContain("cites no 冲 signal");
  });

  it("gives up after three failures without a reading", async () => {
    const result = await generateWeeklyReading(zh, async () => "{}");
    expect(result.reading).toBeUndefined();
    expect(result.failures).toHaveLength(3);
  });
});
