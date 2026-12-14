import type { MetadataRoute } from "next";

const SITE = "https://easternrhythm.com";

export default function robots(): MetadataRoute.Robots {
  // Result pages carry birth details in the query string: keep them out of search indexes.
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/en?"] }, sitemap: `${SITE}/sitemap.xml` };
}
