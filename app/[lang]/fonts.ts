// Fonts are downloaded at build time and served from our own domain, so visitors' browsers never contact
// Google (the privacy policy lists no font provider). Each sets the CSS variable globals.css uses.
import { Inter, JetBrains_Mono, Newsreader, Noto_Serif_TC } from "next/font/google";

export const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
export const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });
export const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-serif",
});
// Large CJK font, split by unicode range: not preloaded, the browser fetches only the parts a page uses.
export const serifTC = Noto_Serif_TC({ weight: ["600", "700"], preload: false, variable: "--font-serif-tc" });

export const fontVars = [inter, mono, serif, serifTC].map((f) => f.variable).join(" ");
