import { describe, expect, it } from "vitest";
import { LunarUtil } from "lunar-javascript";
import { langFromAcceptLanguage, pinyin, TEN_GOD_TERMS, tenGod } from "./index";

describe("i18n", () => {
  it("translates every ten god the engine can return", () => {
    const fromLibrary = new Set(
      Object.entries(LunarUtil.SHI_SHEN as Record<string, string>).filter(([k]) => !k.includes("{")).map(([, v]) => v),
    );
    expect([...fromLibrary].sort()).toEqual([...TEN_GOD_TERMS].sort());
    expect(tenGod("七杀", "zh-Hant")).toBe("七殺");
    expect(tenGod("七杀", "en")).toBe("Seven Killings");
  });

  it("romanises pillars", () => {
    expect(pinyin("癸酉")).toBe("Gui You");
  });

  it("picks the language from Accept-Language", () => {
    expect(langFromAcceptLanguage("zh-TW,zh;q=0.9,en;q=0.8")).toBe("zh-Hant");
    expect(langFromAcceptLanguage("zh-CN")).toBe("zh-Hant");
    expect(langFromAcceptLanguage("en-US,en;q=0.9")).toBe("en");
    expect(langFromAcceptLanguage("fr-FR,en;q=0.5")).toBe("en");
    expect(langFromAcceptLanguage("ms-MY,zh;q=0.8")).toBe("zh-Hant");
    expect(langFromAcceptLanguage(null)).toBe("en");
  });
});
