import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { LANGS, isLang, messages } from "@/i18n";
import "./globals.css";

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

// Birth details travel in the query string: never send the address to other sites.
export const metadata = {
  title: "Eastern Rhythm — Decode Your Five-Element Energy & Daily Timing",
  description:
    "Astronomical true solar time BaZi chart, Five-Element balance, 10-year energy cycles, and daily wear color & timing ritual.",
  referrer: "no-referrer" as const,
};

export default async function RootLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = messages(lang);

  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Noto+Serif+TC:wght@600;700&display=swap"
        />
      </head>
      <body>
        <div className="ambient-backdrop" aria-hidden="true" />
        <header className="site-header">
          <div className="site-header-inner">
            <Link href={`/${lang}`} className="brand">
              <span className="brand-mark" aria-hidden="true">
                <span className="dot wood" />
                <span className="dot fire" />
                <span className="dot earth" />
                <span className="dot metal" />
                <span className="dot water" />
              </span>
              <span className="brand-name">Eastern Rhythm</span>
            </Link>
            <div className="header-pill">
              <span className="pulse-dot" aria-hidden="true" />
              <span>True Solar Time</span>
            </div>
          </div>
        </header>

        {children}

        <footer className="site-footer">
          <div className="site-footer-inner">
            <span className="footer-brand">Eastern Rhythm · Self-Reflection &amp; Timing</span>
            <nav className="footer-links" aria-label="Legal">
              <Link href={`/${lang}/privacy`}>{t.privacy}</Link>
              <Link href={`/${lang}/terms`}>{t.terms}</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
