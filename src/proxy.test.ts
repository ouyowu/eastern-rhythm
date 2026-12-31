import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "../proxy";

const go = (path: string) => {
  const res = proxy(new NextRequest(`https://easternrhythm.com${path}`));
  return res && [res.status, res.headers.get("location")];
};

describe("proxy redirects", () => {
  it("sends the root to /en permanently and keeps the query", () => {
    expect(go("/")).toEqual([308, "https://easternrhythm.com/en"]);
    expect(go("/?utm_source=x")).toEqual([308, "https://easternrhythm.com/en?utm_source=x"]);
  });
  it("keeps every other redirect temporary and leaves /en alone", () => {
    expect(go("/learn")).toEqual([307, "https://easternrhythm.com/en/learn"]);
    expect(go("/zh-Hant/terms")).toEqual([307, "https://easternrhythm.com/en/terms"]);
    expect(go("/en")).toBeUndefined();
    expect(go("/en/learn")).toBeUndefined();
  });
});
