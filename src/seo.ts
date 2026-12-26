// Per-page <head>: title, description, canonical and the share tags built from them.
import type { Metadata } from "next";

export const SITE = "https://easternrhythm.com";
export const SITE_NAME = "Eastern Rhythm";

export function pageMeta(title: string, description: string, path: string, type: "website" | "article" = "website"): Metadata {
  const url = SITE + path;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type, siteName: SITE_NAME, url, title, description },
    twitter: { card: "summary", title, description },
  };
}
