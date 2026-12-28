// Explainer: what a Day Master is. The example chart and the table of ten stems are computed by the engine at
// build time (src/learn/dayMaster.ts); nothing here is typed in by hand.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { element, messages, pinyin, tenGod } from "@/i18n";
import { RELATION_GROUPS, TEN_DAY_MASTERS, dayMasterExample, relationPhrase } from "@/learn/dayMaster";
import { SITE, SITE_NAME, pageMeta } from "@/seo";
import { EL_KEY } from "../../ElementRadar";

const PATH = "/en/learn/day-master";
const URL = SITE + PATH;
const PUBLISHED = "2026-12-26";
const TITLE = "What is a Day Master in BaZi? The 10 Day Masters explained";
const DESCRIPTION =
  "Your Day Master is the Heavenly Stem of your day pillar: one of ten, each Yin or Yang in one of the five elements. How to find it, a worked example, and what it does not tell you.";

export const metadata: Metadata = pageMeta(`${TITLE} — ${SITE_NAME}`, DESCRIPTION, PATH, "article");

const pad = (n: number) => String(n).padStart(2, "0");
const stemPinyin = (stem: string) => pinyin(`${stem}子`).split(" ")[0];

export default async function DayMasterGuide({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "en") notFound();
  const t = messages(lang);
  const { birth, chart, others } = dayMasterExample();
  const dm = chart.dayMaster;
  const dmEl = element(dm.element, lang);
  const dmProfile = TEN_DAY_MASTERS.find((d) => d.stem === dm.stem)!.profile;
  const columns = (["year", "month", "day", "hour"] as const).flatMap((key) => {
    const p = chart.pillars[key];
    return p ? [{ key, p }] : [];
  });
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description: DESCRIPTION,
    inLanguage: "en",
    datePublished: PUBLISHED,
    dateModified: PUBLISHED,
    mainEntityOfPage: URL,
    author: { "@type": "Organization", name: SITE_NAME, url: `${SITE}/en` },
    publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE}/en` },
  };

  return (
    <main className="page-shell narrow learn">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <article>
        <header className="learn-head">
          <p className="kicker">
            <Link href="/en/learn">BaZi basics</Link> · 26 December 2026
          </p>
          <h1>What is a Day Master?</h1>
          <p className="learn-answer">
            Your Day Master is the Heavenly Stem of your day pillar, the top character in the day column of a BaZi
            (Four Pillars) chart. It stands for you. There are ten of them: each of the five elements in a Yang and a
            Yin form. Every other character in the chart is read by how its element relates to this one.
          </p>
        </header>

        <section className="learn-section">
          <h2>Where it sits in a chart</h2>
          <p>
            A BaZi chart has four pillars: year, month, day and hour. Each pillar is two characters, a{" "}
            <Link href="/en/learn/stems-and-branches">Heavenly Stem on top and an Earthly Branch below</Link>. The stem of the day pillar is the Day Master.
          </p>
          <p>
            This example is calculated by the same code that draws every chart on this site, for a birth on{" "}
            {birth.date.year}-{pad(birth.date.month)}-{pad(birth.date.day)} at {pad(birth.time.hour)}:
            {pad(birth.time.minute)} in Beijing.
          </p>

          <div className={`pillars cols-${columns.length}`}>
            {columns.map(({ key, p }) => (
              <div key={key} className={`pillar ${key === "day" ? "is-day-master" : ""}`}>
                <span className="pillar-label">{t.pillars[key]}</span>
                <b className="pillar-char" data-el={EL_KEY[p.stemElement]}>
                  {p.stem}
                </b>
                <span className="pillar-el">{element(p.stemElement, lang)}</span>
                <b className="pillar-char" data-el={EL_KEY[p.branchElement]}>
                  {p.branch}
                </b>
                <span className="pillar-el">{element(p.branchElement, lang)}</span>
                <span className="pillar-role">
                  {key === "day" ? t.dayMasterTag : tenGod(p.stemTenGod!, lang)}
                </span>
                <span className="pillar-pinyin">{pinyin(p.ganzhi)}</span>
              </div>
            ))}
          </div>

          <p>
            The day pillar is <span className="han">{chart.pillars.day.ganzhi}</span> ({pinyin(chart.pillars.day.ganzhi)}
            ). Its stem is <span className="han">{dm.stem}</span>, {dmProfile.polarity} {dmEl}, so this person is a{" "}
            {dmProfile.polarity} {dmEl} Day Master.
          </p>
        </section>

        <section className="learn-section">
          <h2>The ten Day Masters</h2>
          <p>
            The names in bold are this site's shorthand for each stem's traditional image. They are a way
            to remember the ten, not a verdict on a person.
          </p>
          <ol className="stem-list">
            {TEN_DAY_MASTERS.map(({ stem, element: el, profile }) => (
              <li key={stem} data-el={EL_KEY[el]}>
                <span className="han">{stem}</span>
                <div>
                  <h3>
                    {stemPinyin(stem)} · {profile.polarity} {element(el, lang)}
                  </h3>
                  <p>
                    <strong>{profile.archetype}.</strong> {profile.tagline}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="learn-section">
          <h2>How to find yours</h2>
          <p>
            You need a calculator. Day pillars run in a repeating cycle of 60 days that ignores months and years, so
            there is no shortcut from your birthday or your zodiac animal.
          </p>
          <ul className="learn-list">
            <li>
              <strong>Your birth date is enough.</strong> The Day Master comes from the day pillar, so you can find it
              without knowing your birth time. The{" "}
              <Link href="/en/learn/hour-pillar">hour pillar</Link> is the part that needs a time.
            </li>
            <li>
              <strong>Births near midnight are the exception.</strong> This site converts the clock time to{" "}
              <Link href="/en/learn/true-solar-time">true solar time</Link> for the birthplace. In the example the clock said {pad(birth.time.hour)}:{pad(birth.time.minute)}{" "}
              and true solar time was {chart.meta.trueSolarTime!.slice(11)} ({chart.meta.solarCorrectionMinutes} min).
              A correction like that can move a birth just after midnight back to the previous day, which changes the
              day pillar.
            </li>
            <li>
              <strong>Born between 23:00 and midnight?</strong> Calculators disagree here. Some start the new day at
              23:00. This site keeps 23:00–23:59 on the same day (the late Zi hour convention). Two careful
              calculators can show you two different Day Masters, so check which rule each one uses.
            </li>
          </ul>
          <p>
            <Link href="/en" className="learn-cta">
              Find your Day Master, free
            </Link>
          </p>
        </section>

        <section className="learn-section">
          <h2>How the rest of the chart is read from it</h2>
          <p>
            Each of the <Link href="/en/learn/five-elements">five elements</Link> stands in one of five relations to the Day Master's element. Each relation has a Yang and a
            Yin version, which gives the <Link href="/en/learn/ten-gods">Ten Gods</Link> you see under the other pillars.
          </p>
          <div className="learn-table-wrap">
            <table className="learn-table">
              <thead>
                <tr>
                  <th scope="col">The other element is</th>
                  <th scope="col">Group</th>
                  <th scope="col">Ten gods</th>
                </tr>
              </thead>
              <tbody>
                {RELATION_GROUPS.map((g) => (
                  <tr key={g.relation}>
                    <td>{relationPhrase(g.relation, "the Day Master")}</td>
                    <td>{g.group}</td>
                    <td>{g.tenGods.map((x) => tenGod(x, lang)).join(", ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>In the example chart, with a {dmEl} Day Master:</p>
          <ul className="learn-list">
            {others.map((o) => (
              <li key={o.key}>
                <span className="han">{o.stem}</span> {element(o.element, lang)} in the {t.pillars[o.key].toLowerCase()}{" "}
                pillar is {relationPhrase(o.relation, dmEl)}, so it is read as {tenGod(o.tenGod, lang)}.
              </li>
            ))}
          </ul>
        </section>

        <section className="learn-section">
          <h2>What the Day Master does not tell you</h2>
          <p>
            It is one character out of eight. Two people with the same Day Master can have very different charts,
            because the month they were born in and the other six characters change how much support that stem has.
          </p>
          <p>
            Whether a Day Master is called strong or weak, and which elements are called favourable, depends on the
            school of BaZi you follow. This site does not calculate either yet, and does not guess.
          </p>
        </section>
      </article>

      <p className="disclaimer">{t.disclaimer}</p>
    </main>
  );
}
