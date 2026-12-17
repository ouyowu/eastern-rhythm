// Fonts are downloaded at build time and served from our own domain, so visitors' browsers never contact
// Google (the privacy policy lists no font provider). Each sets the CSS variable globals.css uses.
import { Bodoni_Moda, Noto_Serif_TC, Schibsted_Grotesk } from "next/font/google";

// Magazine look (redesign 2026-12, docs/redesign-2026-12.md): Didone headlines, grotesk text.
export const display = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-display",
});
export const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-sans" });
// Large CJK font, split by unicode range: not preloaded, the browser fetches only the parts a page uses.
export const serifTC = Noto_Serif_TC({ weight: ["600", "900"], preload: false, variable: "--font-serif-tc" });

export const fontVars = [display, sans, serifTC].map((f) => f.variable).join(" ");
