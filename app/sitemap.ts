import type { MetadataRoute } from "next";

const SITE = "https://easternrhythm.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/en",
    "/en/learn",
    "/en/learn/day-master",
    "/en/learn/ten-gods",
    "/en/learn/true-solar-time",
    "/en/learn/stems-and-branches",
    "/en/learn/five-elements",
    "/en/learn/hour-pillar",
    "/en/learn/luck-pillars",
    "/en/learn/year-of-the-goat-2027",
    "/en/privacy",
    "/en/terms",
  ].map((path) => ({ url: SITE + path }));
}
