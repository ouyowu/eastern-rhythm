import { afterEach, describe, expect, it, vi } from "vitest";
import { config } from "@/config";
import { LANGS } from "@/i18n";
import { SIMPLIFIED } from "@/reading/validate";
import { legalDoc } from "./content";

const info = { operator: "Op Name", contact: "op@example.com", law: "Testland" };
const text = (kind: "privacy" | "terms", lang: (typeof LANGS)[number]) =>
  legalDoc(kind, lang, info).sections.flatMap((s) => [s.h, ...s.p]).join("\n");

afterEach(() => vi.unstubAllEnvs());

describe("legal pages", () => {
  it("name the operator and contact in both languages, and the governing law in the terms", () => {
    for (const lang of LANGS) {
      for (const kind of ["privacy", "terms"] as const) {
        expect(text(kind, lang)).toContain("Op Name");
        expect(text(kind, lang)).toContain("op@example.com");
      }
      expect(text("terms", lang)).toContain("Testland");
    }
  });

  it("keep the two languages in step", () => {
    for (const kind of ["privacy", "terms"] as const) {
      expect(legalDoc(kind, "zh-Hant", info).sections.map((s) => s.p.length)).toEqual(legalDoc(kind, "en", info).sections.map((s) => s.p.length));
    }
  });

  it("state the retention periods the code uses", () => {
    // src/reading/cache.ts purges readings after 14 days and IP counts after 2; store.ts drops unconfirmed after 7.
    expect(text("privacy", "en")).toContain("14 days");
    expect(text("privacy", "en")).toContain("after 2 days");
    expect(text("privacy", "en")).toContain("within 7 days");
  });

  it("use Traditional characters only", () => {
    for (const kind of ["privacy", "terms"] as const) expect(text(kind, "zh-Hant").match(SIMPLIFIED)).toBeNull();
  });

  it("refuse to publish placeholders in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("OPERATOR_NAME", "");
    expect(() => config.legal()).toThrow("OPERATOR_NAME");
    vi.stubEnv("NODE_ENV", "development");
    expect(config.legal().operator).toBe("[OPERATOR_NAME]");
  });
});
