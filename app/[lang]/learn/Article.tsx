// Frame shared by the explainers added on 2026-12-29: structured data, heading, answer paragraph, disclaimer.
import type { ReactNode } from "react";
import Link from "next/link";
import { SITE, SITE_NAME } from "@/seo";
import { messages } from "@/i18n";

export const PUBLISHED = "2026-12-29";

export function LearnArticle({
  path,
  title,
  description,
  heading,
  answer,
  children,
}: {
  path: string;
  title: string;
  description: string;
  heading: string;
  answer: ReactNode;
  children: ReactNode;
}) {
  const org = { "@type": "Organization", name: SITE_NAME, url: `${SITE}/en` };
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    inLanguage: "en",
    datePublished: PUBLISHED,
    dateModified: PUBLISHED,
    mainEntityOfPage: SITE + path,
    author: org,
    publisher: org,
  };
  return (
    <main className="page-shell narrow learn">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article>
        <header className="learn-head">
          <p className="kicker">
            <Link href="/en/learn">BaZi basics</Link> · 29 December 2026
          </p>
          <h1>{heading}</h1>
          <p className="learn-answer">{answer}</p>
        </header>
        {children}
      </article>
      <p className="disclaimer">{messages("en").disclaimer}</p>
    </main>
  );
}

/** A drawn diagram with its caption. Coordinates are in a 360-unit-wide box so 13-unit text stays readable on a phone. */
export function Figure({ height, label, caption, children }: { height: number; label: string; caption: ReactNode; children: ReactNode }) {
  return (
    <figure className="learn-figure">
      <svg viewBox={`0 0 360 ${height}`} role="img" aria-label={label}>
        {children}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function Source({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} rel="noopener noreferrer">
      {children}
    </a>
  );
}
