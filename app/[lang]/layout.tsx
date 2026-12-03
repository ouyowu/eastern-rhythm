import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { LANGS, isLang } from "@/i18n";
import "./globals.css";

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export const metadata = { title: "Eastern Rhythm" };

export default async function RootLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang}>
      <body>{children}</body>
    </html>
  );
}
