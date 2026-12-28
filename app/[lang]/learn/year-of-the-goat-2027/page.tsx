// Explainer: the 2027 丁未 year. Dates, pillars and relations are computed in src/learn/year2027.ts and tested
// against the tables listed under Sources.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cityName, element, pinyin, tenGod } from "@/i18n";
import { branchPinyin, clock, dayMonth, stemPinyin } from "@/learn/format";
import { animal } from "@/learn/stemsBranches";
import { polarity } from "@/learn/tenGods";
import { YEAR, fireGoat } from "@/learn/year2027";
import { stemElement } from "@/learn/dayMaster";
import { SITE_NAME, pageMeta } from "@/seo";
import { EL_KEY } from "../../ElementRadar";
import { Figure, LearnArticle, Source } from "../Article";

const PATH = "/en/learn/year-of-the-goat-2027";
const TITLE = "2027 Year of the Fire Goat (丁未): start date and meaning in BaZi";
const DESCRIPTION =
  "The BaZi year 丁未 (Ding Wei) starts at Li Chun, 4 February 2027, 09:46 Beijing time. Lunar New Year is 6 February. City times, why there are two dates, and what the pillar is made of.";

export const metadata: Metadata = pageMeta(`${TITLE} — ${SITE_NAME}`, DESCRIPTION, PATH, "article");

// This site's own prompts for looking back at a year, one per Ten God. Not forecasts.
const QUESTIONS: Record<string, string> = {
  比肩: "Where do I want to do things my own way, and who are my equals in it?",
  劫财: "What do I share with others, and is the split clear to everyone?",
  食神: "What do I make simply because I enjoy making it?",
  伤官: "Which rule do I want to question, and what would I put in its place?",
  偏财: "Which openings are worth my time, and which can I let pass?",
  正财: "What steady work am I looking after, and does it still suit me?",
  七杀: "What pressure am I under, and which part of it did I choose?",
  正官: "Which duties have I agreed to, and which have I only inherited?",
  偏印: "What odd subject would I study if nobody asked why?",
  正印: "Who supports me, and when do I let myself rest?",
};

/** x of a Beijing-time moment on a strip that shows 3 to 7 February. */
const X0 = 20;
const DAY_W = 64;
const xAt = (t: { day: number; hour: number; minute: number }) => X0 + (t.day - 3 + (t.hour + t.minute / 60) / 24) * DAY_W;

export default async function GoatYear({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "en") notFound();
  const y = fireGoat();
  const liX = xAt(y.liChun);
  const nyX = xAt(y.newYear);
  const end = X0 + 5 * DAY_W;
  const el = (e: Parameters<typeof element>[0]) => element(e, "en");
  const bars = [
    { top: 78, name: "BaZi year (from Li Chun)", x: liX },
    { top: 152, name: "Lunar calendar year (from Lunar New Year)", x: nyX },
  ];

  return (
    <LearnArticle
      path={PATH}
      title={TITLE}
      description={DESCRIPTION}
      heading="2027: the year of the Fire Goat"
      answer={
        <>
          {YEAR} is a <span className="han">{y.ganzhi}</span> ({pinyin(y.ganzhi)}) year: {polarity(y.stem)}{" "}
          {el(y.stemElement)} over the {animal(y.branch)}. In a BaZi chart it starts at Li Chun, on{" "}
          {dayMonth(y.liChun)} {YEAR} at {clock(y.liChun)} Beijing time ({clock(y.liChunUtc)} UTC). By the lunar calendar the
          Goat year starts two days later, at Lunar New Year on {dayMonth(y.newYear)}. A birth between the two gets a
          different year animal under each rule.
        </>
      }
    >
      <section className="learn-section">
        <h2>Two starts, two days apart</h2>
        <Figure
          height={236}
          label={`Timeline from 3 to 7 February ${YEAR}, Beijing time. The BaZi year changes from ${y.previousGanzhi} to ${y.ganzhi} on 4 February at ${clock(y.liChun)}; the lunar calendar year changes on 6 February.`}
          caption={
            <>
              Beijing time. Between the two dashed lines a BaZi chart already has a{" "}
              <span className="han">{y.ganzhi}</span> year pillar while the lunar calendar is still in{" "}
              <span className="han">{y.previousGanzhi}</span>, the Horse year.
            </>
          }
        >
          {[3, 4, 5, 6, 7].map((d, i) => (
            <g key={d}>
              <text className="fig-text" x={X0 + (i + 0.5) * DAY_W} y={22} textAnchor="middle">
                {d} Feb
              </text>
              <line className="fig-hair" x1={X0 + i * DAY_W} x2={X0 + i * DAY_W} y1={32} y2={42} />
            </g>
          ))}
          <line className="fig-line" x1={X0} x2={end} y1={42} y2={42} />
          <line className="fig-dash" x1={liX} x2={liX} y1={42} y2={206} />
          <line className="fig-dash" x1={nyX} x2={nyX} y1={42} y2={206} />
          {bars.map((b) => (
            <g key={b.name}>
              <text className="fig-text fig-halo" x={X0} y={b.top - 8}>
                {b.name}
              </text>
              <rect className="fig-box" x={X0} y={b.top} width={b.x - X0} height={42} />
              <text className="fig-han" x={(X0 + liX) / 2} y={b.top + 28} textAnchor="middle" fontSize={20}>
                {y.previousGanzhi}
              </text>
              <g data-el={EL_KEY[y.stemElement]}>
                <rect className="fig-el" x={b.x} y={b.top} width={end - b.x} height={42} />
                <text className="fig-han fig-on" x={(nyX + end) / 2} y={b.top + 28} textAnchor="middle" fontSize={20}>
                  {y.ganzhi}
                </text>
              </g>
            </g>
          ))}
          <text className="fig-text" x={liX} y={224} textAnchor="middle">
            Li Chun {clock(y.liChun)}
          </text>
          <text className="fig-text" x={nyX} y={224} textAnchor="middle">
            Lunar New Year
          </text>
        </Figure>
        <p>
          Li Chun (<span className="han">立春</span>, the start of spring) is a point in the Earth&apos;s orbit: the moment
          the sun&apos;s apparent longitude reaches 315°. Lunar New Year is the first day of a lunar month, so it moves by
          weeks from year to year. BaZi month pillars follow the solar terms, and most BaZi calculators, this one
          included, change the year pillar at Li Chun too.
        </p>
        <p>
          Not everyone does. The Hong Kong Observatory&apos;s calendar, like most public calendars, counts the year of the
          Goat from the first lunar month, and some astrologers do the same. Neither date is a mistake. They answer
          different questions, so check which one a calculator uses.
        </p>
      </section>

      <section className="learn-section">
        <h2>When it starts where you are</h2>
        <p>Li Chun is one instant for the whole world. Only the clock on the wall differs.</p>
        <div className="learn-table-wrap">
          <table className="learn-table">
            <thead>
              <tr>
                <th scope="col">City</th>
                <th scope="col">Li Chun, local clock time</th>
              </tr>
            </thead>
            <tbody>
              {y.cities.map(({ city, local }) => (
                <tr key={city.id}>
                  <td>{cityName(city, "en")}</td>
                  <td>
                    {dayMonth(local)} {local.year}, {clock(local)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          <strong>A limit of this site&apos;s calculator:</strong> it currently compares the birthplace&apos;s true solar
          time with the Beijing time of the solar term, without converting between time zones. Close to a solar term it can
          therefore put a birth on the wrong side of the line: within a few hours of it in UTC+8, and within most of a day
          far from there. For a birth on 3 to 5 February, trust the table above for the year pillar.
        </p>
      </section>

      <section className="learn-section">
        <h2>
          What <span className="han">{y.ganzhi}</span> is made of
        </h2>
        <ul className="learn-list">
          <li>
            <strong>
              Stem: <span className="han">{y.stem}</span> {stemPinyin(y.stem)}, {polarity(y.stem)} {el(y.stemElement)}.
            </strong>{" "}
            The &ldquo;Fire&rdquo; in Fire Goat. A common image for it is a lamp or a candle, next to the sun of{" "}
            <span className="han">丙</span>.
          </li>
          <li>
            <strong>
              Branch: <span className="han">{y.branch}</span> {branchPinyin(y.branch)}, {el(y.branchElement)}.
            </strong>{" "}
            The Goat, also translated as Sheep or Ram: the Chinese word covers all of them. Its own element is Earth, so a
            &ldquo;Fire Goat&rdquo; year has {el(y.stemElement)} on top and {el(y.branchElement)} below.
          </li>
          <li>
            <strong>Inside the branch:</strong> the hidden stems{" "}
            {y.hiddenStems.map((s, i) => (
              <span key={s}>
                {i > 0 && (i === y.hiddenStems.length - 1 ? " and " : ", ")}
                <span className="han">{s}</span> {stemPinyin(s)} ({polarity(s)} {el(stemElement(s))})
              </span>
            ))}
            . The visible Fire stem has a match inside its own branch.
          </li>
          <li>
            <strong>Place in the cycle:</strong> number {y.position} of the{" "}
            <Link href="/en/learn/stems-and-branches">60 stem-branch pairs</Link>. The last{" "}
            <span className="han">{y.ganzhi}</span> year was {YEAR - 60} and the next is {YEAR + 60}.
          </li>
        </ul>
        <p>
          The pair stays until the next Li Chun, on {dayMonth(y.nextLiChun)} {y.nextLiChun.year} at {clock(y.nextLiChun)}{" "}
          Beijing time.
        </p>
      </section>

      <section className="learn-section">
        <h2>How it meets a chart</h2>
        <p>
          Everyone shares the year. What differs is the chart it meets. This site marks three relations that the textbooks
          define the same way:
        </p>
        <ul className="learn-list">
          <li>
            <strong>
              Clash with <span className="han">{y.clash}</span> {branchPinyin(y.clash)}, the {animal(y.clash)}.
            </strong>{" "}
            The branch opposite <span className="han">{y.branch}</span>. We read it as a cue to leave more slack, not as a
            warning.
          </li>
          <li>
            <strong>
              Combination with <span className="han">{y.combinesBranch}</span> {branchPinyin(y.combinesBranch)}, the{" "}
              {animal(y.combinesBranch)}.
            </strong>{" "}
            One of the six pairs of branches said to join.
          </li>
          <li>
            <strong>
              Combination with <span className="han">{y.combinesStem}</span> {stemPinyin(y.combinesStem)},{" "}
              {polarity(y.combinesStem)} {el(stemElement(y.combinesStem))}.
            </strong>{" "}
            One of the five pairs of stems.
          </li>
        </ul>
        <p>
          The year&apos;s stem also has a name from each Day Master&apos;s side, one of the{" "}
          <Link href="/en/learn/ten-gods">Ten Gods</Link>. The names come from the standard table. The questions are ours, for
          looking back over a year or planning one. They do not predict anything.
        </p>
        <div className="learn-table-wrap">
          <table className="learn-table">
            <thead>
              <tr>
                <th scope="col">Day Master</th>
                <th scope="col">
                  <span className="han">{y.stem}</span> is called
                </th>
                <th scope="col">A question for the year</th>
              </tr>
            </thead>
            <tbody>
              {y.byDayMaster.map((d) => (
                <tr key={d.dm}>
                  <td>
                    <span className="han">{d.dm}</span> {polarity(d.dm)} {el(d.element)}
                  </td>
                  <td>{tenGod(d.tenGod, "en")}</td>
                  <td>{QUESTIONS[d.tenGod]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          <Link href="/en" className="learn-cta">
            Find your Day Master, free
          </Link>
        </p>
      </section>

      <section className="learn-section">
        <h2>The &ldquo;red horse, red goat&rdquo; story</h2>
        <p>
          You may read that <span className="han">丙午</span> and <span className="han">丁未</span> years bring disaster. The
          idea has a history. In 1246, itself a <span className="han">丙午</span> year, a Song dynasty scholar named Chai Wang (
          <span className="han">柴望</span>) answered an imperial call for frank advice with a book that went through 21 such
          pairs of years, from antiquity to 947. His epitaph says it offended the chief minister and he was jailed, then sent
          home after an official spoke up for him. It was a political warning made with a calendar.
        </p>
        <p>
          As evidence it does not hold up. A list that looks only at two years in every sixty cannot show that the other
          fifty-eight were calmer. We mention it because you will meet it, and we do not use it in readings.
        </p>
      </section>

      <section className="learn-section">
        <h2>A lunar year with no Li Chun in it</h2>
        <p>
          The lunar Goat year runs from {dayMonth(y.newYear)} {YEAR} to {dayMonth({ ...y.nextNewYear, day: y.nextNewYear.day - 1 })}{" "}
          {y.nextNewYear.year}. One Li Chun falls just before it and the next just after it, so the year contains none.
          Chinese has a name for this, a &ldquo;year without spring&rdquo; (<span className="han">無春年</span>), and some
          families avoid weddings in one. It is ordinary calendar arithmetic. Between 2020 and 2038 it happens in{" "}
          {y.noLiChunYears.slice(0, -1).join(", ")} and {y.noLiChunYears.at(-1)}.
        </p>
      </section>

      <section className="learn-section">
        <h2>Sources</h2>
        <ul className="learn-list">
          <li>
            <Source href="https://eco.mtk.nao.ac.jp/koyomi/yoko/2027/rekiyou272.html">
              National Astronomical Observatory of Japan, calendar for 2027
            </Source>
            . Li Chun on 4 February at 10:46 Japan time, which is 09:46 in Beijing.
          </li>
          <li>
            <Source href="https://ssd.jpl.nasa.gov/horizons/">NASA JPL Horizons</Source>. In its solar ephemeris the
            sun&apos;s apparent longitude passes 315° between 01:46 and 01:47 UTC on 4 February 2027.
          </li>
          <li>
            <Source href="https://www.hko.gov.hk/en/gts/time/calendar/text/files/T2027e.txt">
              Hong Kong Observatory, conversion table for 2027
            </Source>
            . &ldquo;Ding-wei - year of the Goat&rdquo;, Spring Commences on 4 February, first lunar month from 6 February.
          </li>
          <li>
            <Source href="https://zh.wikisource.org/wiki/秋堂集_(四庫全書本)/宋國史秋堂柴公墓誌銘">
              Epitaph of Chai Wang, on Chinese Wikisource
            </Source>{" "}
            (in Chinese). The book, the 21 pairs of years and his arrest.
          </li>
        </ul>
        <p>All read on 29 December 2026.</p>
      </section>
    </LearnArticle>
  );
}
