import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { LANGS, isLang, messages } from "@/i18n";
import "./globals.css";

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

// Birth details travel in the query string: never send the address to other sites.
export const metadata = { title: "Eastern Rhythm", referrer: "no-referrer" as const };

export default async function RootLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang}>
      <body>
        {children}
        <footer>
          <Link href={`/${lang}/privacy`}>{messages(lang).privacy}</Link>
          <Link href={`/${lang}/terms`}>{messages(lang).terms}</Link>
        </footer>
      </body>
    </html>
  );
}
