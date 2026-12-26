import type { MetadataRoute } from "next";

const SITE = "https://easternrhythm.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/en",
    "/en/learn",
    "/en/learn/day-master",
    "/en/learn/ten-gods",
    "/en/learn/true-solar-time",
    "/en/privacy",
    "/en/terms",
  ].map((path) => ({ url: SITE + path }));
}
