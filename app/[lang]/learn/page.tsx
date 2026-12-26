// Index of the explainer pages.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { messages } from "@/i18n";

const URL = "https://easternrhythm.com/en/learn";
const TITLE = "BaZi basics: short explainers with worked examples";
const DESCRIPTION =
  "Plain-English explainers of the terms in a BaZi (Four Pillars) chart: the Day Master, the Ten Gods and true solar time. Each example is calculated by the code that draws the charts.";

export const metadata: Metadata = {
  title: `${TITLE} — Eastern Rhythm`,
  description: DESCRIPTION,
  alternates: { canonical: URL },
};

const GUIDES = [
  {
    href: "/en/learn/day-master",
    title: "What is a Day Master?",
    summary: "The stem of your day pillar. It stands for you, and the rest of the chart is read against it.",
  },
  {
    href: "/en/learn/ten-gods",
    title: "What are the Ten Gods?",
    summary: "Ten names for how each stem relates to the Day Master: five element relations in two polarities.",
  },
  {
    href: "/en/learn/true-solar-time",
    title: "What is true solar time?",
    summary: "The time by the sun at your birthplace, and when using it changes the hour pillar or the day pillar.",
  },
];

export default async function LearnIndex({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "en") notFound();
  const t = messages(lang);
  return (
    <main className="page-shell narrow learn">
      <header className="learn-head">
        <p className="kicker">Eastern Rhythm</p>
        <h1>BaZi basics</h1>
        <p className="learn-answer">
          Short explainers of the terms you see in a BaZi chart. Every example chart and table is calculated by the
          same code that draws the charts on this site.
        </p>
      </header>
      <section className="learn-section">
        <ul className="learn-list">
          {GUIDES.map((g) => (
            <li key={g.href}>
              <Link href={g.href}>
                <strong>{g.title}</strong>
              </Link>{" "}
              {g.summary}
            </li>
          ))}
        </ul>
        <p>
          <Link href="/en" className="learn-cta">
            Get your chart, free
          </Link>
        </p>
      </section>
      <p className="disclaimer">{t.disclaimer}</p>
    </main>
  );
}
