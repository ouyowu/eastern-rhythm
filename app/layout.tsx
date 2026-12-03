import type { ReactNode } from "react";
import "./globals.css";

export const metadata = { title: "Eastern Rhythm", description: "東方五行節律" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
