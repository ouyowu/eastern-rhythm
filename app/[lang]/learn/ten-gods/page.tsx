// Explainer: the Ten Gods. The rule table, the ten-stem table and the example are computed by the engine at build
// time (src/learn/tenGods.ts); no name is typed in by hand.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE, SITE_NAME, pageMeta } from "@/seo";
import { element, messages, pinyin, tenGod } from "@/i18n";
import { TEN_GOD_THEME } from "@/engine/archetype";
import { dayMasterExample, relationPhrase } from "@/learn/dayMaster";
import { TEN_GOD_RULES, polarity, tenGodsFor } from "@/learn/tenGods";
import { EL_KEY } from "../../ElementRadar";

const PATH = "/en/learn/ten-gods";
const URL = SITE + PATH;
const TITLE = "What are the Ten Gods in BaZi? The rule and a worked example";
const DESCRIPTION =
  "The Ten Gods are ten names for how each stem in a BaZi chart relates to the Day Master: five element relations, each in a same-polarity and an opposite-polarity form.";
const PUBLISHED = "2026-12-26";

export const metadata: Metadata = pageMeta(`${TITLE} — ${SITE_NAME}`, DESCRIPTION, PATH, "article");

const stemPinyin = (stem: string) => pinyin(`${stem}子`).split(" ")[0];
const zhHant = (term: string) => tenGod(term, "zh-Hant");

export default async function TenGodsGuide({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "en") notFound();
  const t = messages(lang);
  const { chart, others } = dayMasterExample();
  const dm = chart.dayMaster;
  const dmEl = element(dm.element, lang);
  const rows = tenGodsFor(dm.stem);
  const name = (term: string) => (
    <>
      {tenGod(term, lang)} <span className="han">{zhHant(term)}</span>
    </>
  );
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description: DESCRIPTION,
    inLanguage: "en",
    datePublished: PUBLISHED,
    dateModified: PUBLISHED,
    mainEntityOfPage: URL,
    author: { "@type": "Organization", name: "Eastern Rhythm", url: "https://easternrhythm.com/en" },
    publisher: { "@type": "Organization", name: "Eastern Rhythm", url: "https://easternrhythm.com/en" },
  };

  return (
    <main className="page-shell narrow learn">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <article>
        <header className="learn-head">
          <p className="kicker">
            <Link href="/en/learn">BaZi basics</Link> · 26 December 2026
          </p>
          <h1>What are the Ten Gods?</h1>
          <p className="learn-answer">
            The Ten Gods (<span className="han">十神</span>, shi shen) are ten names for how each Heavenly Stem in a
            BaZi chart relates to the Day Master. Two things decide the name: which of five element relations the stem
            has to the Day Master, and whether it has the same Yin or Yang polarity. Five relations in two polarities
            give ten names. They are labels for relationships, not deities.
          </p>
        </header>

        <section className="learn-section">
          <h2>The rule in one table</h2>
          <p>
            Start from the <Link href="/en/learn/day-master">Day Master</Link>, the stem of the day pillar. For any
            other stem, find the row for its element and the column for its polarity.
          </p>
          <div className="learn-table-wrap">
            <table className="learn-table">
              <thead>
                <tr>
                  <th scope="col">The other stem is</th>
                  <th scope="col">Group</th>
                  <th scope="col">Same polarity as the Day Master</th>
                  <th scope="col">Opposite polarity</th>
                </tr>
              </thead>
              <tbody>
                {TEN_GOD_RULES.map((r) => (
                  <tr key={r.relation}>
                    <td>{relationPhrase(r.relation, "the Day Master")}</td>
                    <td>{r.group}</td>
                    <td>{name(r.same)}</td>
                    <td>{name(r.opposite)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Polarity alternates along the ten stems: <span className="han">甲</span> is Yang,{" "}
            <span className="han">乙</span> is Yin, and so on. The <Link href="/en/learn/five-elements">five
            elements</Link> produce one another in the order Wood, Fire, Earth, Metal, Water, and each controls the one two
            steps ahead.
          </p>
        </section>

        <section className="learn-section">
          <h2>A worked example</h2>
          <p>
            The example chart on the Day Master page has a <span className="han">{dm.stem}</span> Day Master:{" "}
            {polarity(dm.stem)} {dmEl}. This is what each of the ten stems is called from its point of view, as
            calculated by the code that draws every chart on this site.
          </p>
          <div className="learn-table-wrap">
            <table className="learn-table">
              <thead>
                <tr>
                  <th scope="col">Stem</th>
                  <th scope="col">Element</th>
                  <th scope="col">To a {dmEl} Day Master it is</th>
                  <th scope="col">Polarity</th>
                  <th scope="col">Ten God</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.stem}>
                    <td>
                      <span className="han" data-el={EL_KEY[r.element]}>
                        {r.stem}
                      </span>{" "}
                      {stemPinyin(r.stem)}
                    </td>
                    <td>
                      {r.polarity} {element(r.element, lang)}
                    </td>
                    <td>{relationPhrase(r.relation, dmEl)}</td>
                    <td>{r.samePolarity ? "same" : "opposite"}</td>
                    <td>{r.stem === dm.stem ? `${tenGod(r.tenGod, lang)} (the Day Master itself)` : tenGod(r.tenGod, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>The other three stems of that chart, read with the table:</p>
          <ul className="learn-list">
            {others.map((o) => (
              <li key={o.key}>
                <span className="han">{o.stem}</span> {polarity(o.stem)} {element(o.element, lang)} in the{" "}
                {t.pillars[o.key].toLowerCase()} pillar is {relationPhrase(o.relation, dmEl)}, with{" "}
                {polarity(o.stem) === polarity(dm.stem) ? "the same" : "the opposite"} polarity:{" "}
                {tenGod(o.tenGod, lang)}.
              </li>
            ))}
          </ul>
          <p>
            <Link href="/en" className="learn-cta">
              See the Ten Gods in your chart, free
            </Link>
          </p>
        </section>

        <section className="learn-section">
          <h2>Other names for the same ten</h2>
          <p>
            Books and calculators do not agree on the names, in Chinese or in English. These are the common
            alternatives for the names this site uses.
          </p>
          <ul className="learn-list">
            <li>
              <strong>Seven Killings</strong> (<span className="han">七殺</span>) is also called Indirect Officer (
              <span className="han">偏官</span>).
            </li>
            <li>
              <strong>Indirect Resource</strong> (<span className="han">偏印</span>) is also called{" "}
              <span className="han">梟神</span> or <span className="han">倒食</span>.
            </li>
            <li>
              <strong>Direct Resource</strong> (<span className="han">正印</span>) is also called{" "}
              <span className="han">印綬</span>.
            </li>
            <li>
              <strong>Rob Wealth</strong> (<span className="han">劫財</span>) is also called{" "}
              <span className="han">敗財</span>.
            </li>
            <li>In English, Companion is also written Friend.</li>
          </ul>
          <p>
            Some English summaries swap Direct and Indirect for Wealth, Officer and Resource. If two sources disagree,
            check one pair you can verify: a <span className="han">甲</span> Day Master calls{" "}
            <span className="han">庚</span> Seven Killings and <span className="han">辛</span> Direct Officer.
          </p>
        </section>

        <section className="learn-section">
          <h2>Where they appear on this site</h2>
          <ul className="learn-list">
            <li>
              <strong>Under each pillar.</strong> The year, month and hour stems each carry the Ten God they are to
              your Day Master.
            </li>
            <li>
              <strong>On the 10-year cycles and the yearly outlook.</strong> Each period&apos;s stem is named the
              same way and shown with a one-line theme.
            </li>
          </ul>
          <p>
            The themes are this site&apos;s shorthand for what each relation is usually associated with. They are a
            prompt for reflection, not a forecast.
          </p>
          <div className="learn-table-wrap">
            <table className="learn-table">
              <thead>
                <tr>
                  <th scope="col">Ten God</th>
                  <th scope="col">Theme shown on this site</th>
                </tr>
              </thead>
              <tbody>
                {TEN_GOD_RULES.flatMap((r) => [r.same, r.opposite]).map((term) => (
                  <tr key={term}>
                    <td>{name(term)}</td>
                    <td>{TEN_GOD_THEME[term]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="learn-section">
          <h2>What the Ten Gods do not tell you</h2>
          <p>
            A name is not a verdict. Seven Killings and Hurting Officer sound harsh and Direct Wealth sounds pleasant,
            but each only says which relation a stem has to the Day Master. What it means for a chart depends on the
            other seven characters. All ten are counted from the day pillar, so a birth close to midnight can change
            every one of them: see <Link href="/en/learn/true-solar-time">true solar time</Link>.
          </p>
          <p>
            Branches also hold hidden stems, and each hidden stem has a Ten God of its own. The engine calculates
            them, but the chart on this site shows the Ten Gods of the visible stems only.
          </p>
          <p>
            Which Ten Gods are called favourable depends on whether the Day Master is judged strong or weak, and
            schools of BaZi judge that differently. This site does not calculate either yet, and does not guess.
          </p>
        </section>

        <section className="learn-section">
          <h2>Sources</h2>
          <ul className="learn-list">
            <li>
              <a href="https://zh.wikisource.org/wiki/淵海子平" rel="noopener noreferrer">
                Yuanhai Ziping (<span className="han">淵海子平</span>), on Chinese Wikisource
              </a>
              . Its opening list gives what a <span className="han">甲</span> and an <span className="han">乙</span>{" "}
              Day Master call each of the ten stems, with the alternative names above. This site&apos;s tests check
              the engine against that list. Read on 26 December 2026.
            </li>
            <li>
              <a href="https://github.com/6tail/lunar-javascript" rel="noopener noreferrer">
                lunar-javascript
              </a>{" "}
              (MIT licence), the calendar library whose stem-pair table the engine uses.
            </li>
          </ul>
        </section>
      </article>

      <p className="disclaimer">{t.disclaimer}</p>
    </main>
  );
}
