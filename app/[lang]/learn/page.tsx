// Index of the explainer pages.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE_NAME, pageMeta } from "@/seo";
import { messages } from "@/i18n";

const PATH = "/en/learn";
const TITLE = "BaZi basics: short explainers with worked examples";
const DESCRIPTION =
  "Plain-English explainers of the terms in a BaZi (Four Pillars) chart: the Day Master, the Ten Gods, the five elements, stems and branches, luck pillars and more. Each example is calculated by the code that draws the charts.";

export const metadata: Metadata = pageMeta(`${TITLE} — ${SITE_NAME}`, DESCRIPTION, PATH, "website");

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
  {
    href: "/en/learn/stems-and-branches",
    title: "Heavenly Stems and Earthly Branches",
    summary: "The 10 stems, the 12 branches with their animals and hidden stems, and the 60 pairs they make.",
  },
  {
    href: "/en/learn/five-elements",
    title: "The five elements",
    summary: "The generating and controlling cycles, and why a chart “missing” an element may still contain it.",
  },
  {
    href: "/en/learn/hour-pillar",
    title: "The hour pillar",
    summary: "The twelve two-hour blocks, the table for the stem, births after 23:00 and unknown birth times.",
  },
  {
    href: "/en/learn/luck-pillars",
    title: "Luck pillars",
    summary: "The 10-year cycles: how their direction and start age are worked out, step by step.",
  },
  {
    href: "/en/learn/year-of-the-goat-2027",
    title: "2027: the year of the Fire Goat",
    summary: "When the 丁未 year starts, by city, and why Li Chun and Lunar New Year give two different dates.",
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
