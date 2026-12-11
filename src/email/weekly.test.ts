import { describe, expect, it } from "vitest";
import { buildChart } from "@/engine/chart";
import { transitsFor } from "@/engine/transits";
import { SAMPLE_BIRTH, SAMPLE_READINGS, SAMPLE_WEEK_START } from "@/reading/sample";
import { buildReadingInput } from "@/reading/signals";
import { renderWeeklyEmail } from "./weekly";

const chart = buildChart(SAMPLE_BIRTH);
const input = (lang: "zh-Hant" | "en") => buildReadingInput(chart, transitsFor(chart, SAMPLE_WEEK_START, 7), lang, 2026);
const opts = { webUrl: "https://e.com/r?a=1&b=2", unsubscribeUrl: "https://e.com/u", postalAddress: "1 Main St" };

describe("weekly email", () => {
  it("renders every part in both languages", () => {
    const zh = renderWeeklyEmail({ ...opts, reading: SAMPLE_READINGS["zh-Hant"], input: input("zh-Hant"), lang: "zh-Hant" });
    expect(zh.subject).toBe("先收拳，後半週再出擊");
    for (const a of SAMPLE_READINGS["zh-Hant"].actions) expect(zh.html).toContain(a.text);
    expect(zh.html).toContain("12/7（週一） – 12/13（週日） 本週節律");
    expect(zh.html).toContain("取消訂閱");
    expect(zh.html).toContain("1 Main St");
    expect(zh.text).toContain("【工作與收入】");

    const en = renderWeeklyEmail({ ...opts, reading: SAMPLE_READINGS.en, input: input("en"), lang: "en" });
    expect(en.html).toContain("Dec 10 (Thu)</b> Push day");
    expect(en.html).toContain('lang="en"');
  });

  it("escapes text and URLs", () => {
    const reading = { ...SAMPLE_READINGS.en, hook: `<script>alert("x")</script>` };
    const { html } = renderWeeklyEmail({ ...opts, reading, input: input("en"), lang: "en" });
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("https://e.com/r?a=1&amp;b=2");
  });
});

describe("weekly email markup", () => {
  it("quotes font names with single quotes, so style attributes stay intact", () => {
    const { html } = renderWeeklyEmail({ ...opts, reading: SAMPLE_READINGS.en, input: input("en"), lang: "en" });
    expect(html).toContain("'PingFang TC'");
    expect(html).not.toContain('"PingFang TC"');
  });
});
