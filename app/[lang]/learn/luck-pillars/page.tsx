// Explainer: luck pillars. The example is the repo's sample birth; every date and pillar comes from
// src/learn/luckPillars.ts.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { element, pinyin, tenGod } from "@/i18n";
import { luckExample, stemTenGod } from "@/learn/luckPillars";
import { clock, dayMonth } from "@/learn/format";
import { stemElement } from "@/learn/dayMaster";
import { polarity } from "@/learn/tenGods";
import { SITE_NAME, pageMeta } from "@/seo";
import { EL_KEY } from "../../ElementRadar";
import { Figure, LearnArticle, Source } from "../Article";

const PATH = "/en/learn/luck-pillars";
const TITLE = "BaZi luck pillars (大運): how the 10-year cycles are worked out";
const DESCRIPTION =
  "Luck pillars are ten-year chapters counted from your month pillar. How the direction and the start age are calculated, with a full worked example, and why calculators show different ages.";

export const metadata: Metadata = pageMeta(`${TITLE} — ${SITE_NAME}`, DESCRIPTION, PATH, "article");

type Example = ReturnType<typeof luckExample>;
const gapText = (g: { days: number; hours: number }) => `${g.days} days ${g.hours} hours`;
const startText = (s: { years: number; months: number; days: number }) =>
  [`${s.years} years`, `${s.months} months`, s.days ? `${s.days} days` : ""].filter(Boolean).join(" ");

const X0 = 14;
const W = 332;
const COL = W / 7;

/** Month pillar in the middle, three pillars each way, and the stretch of days each direction measures. */
function Diagram({ ex }: { ex: Example }) {
  const day = (t: { year: number; month: number; day: number; hour: number; minute: number }) =>
    Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute) / 86_400_000;
  const span = day(ex.next) - day(ex.prev);
  const bx = X0 + ((day(ex.solar) - day(ex.prev)) / span) * W;
  const row = [...ex.female.pillars.slice(0, 3).reverse(), ex.chart.pillars.month.ganzhi, ...ex.male.pillars.slice(0, 3)];
  return (
    <Figure
      height={296}
      label={`Top: a line from the solar term on ${dayMonth(ex.prev)} to the next on ${dayMonth(ex.next)}, with the birth on ${dayMonth(ex.solar)} between them, ${gapText(ex.female.gap)} after the first and ${gapText(ex.male.gap)} before the second. Bottom: the month pillar in the middle, with earlier pairs to the left and later pairs to the right.`}
      caption={
        <>
          Top: the month of birth, from one solar term to the next. Counting back measures the short side, counting forward the
          long side. Bottom: the luck pillars step away from the month pillar <span className="han">{ex.chart.pillars.month.ganzhi}</span>{" "}
          in the same direction.
        </>
      }
    >
      <defs>
        <marker id="lp-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" className="fig-ink" />
        </marker>
      </defs>
      <text className="fig-text" x={X0} y={18}>
        {dayMonth(ex.prev)}
      </text>
      <text className="fig-text" x={X0 + W} y={18} textAnchor="end">
        {dayMonth(ex.next)}
      </text>
      <text className="fig-text fig-strong" x={bx} y={38} textAnchor="middle">
        birth, {dayMonth(ex.solar)}
      </text>
      <line className="fig-line" x1={X0} x2={X0 + W} y1={58} y2={58} />
      <line className="fig-line" x1={X0} x2={X0} y1={26} y2={66} />
      <line className="fig-line" x1={X0 + W} x2={X0 + W} y1={26} y2={66} />
      <circle className="fig-ink" cx={bx} cy={58} r={6} />
      <line className="fig-line" x1={bx - 4} x2={X0 + 2} y1={84} y2={84} markerEnd="url(#lp-arrow)" />
      <line className="fig-dash" x1={bx + 4} x2={X0 + W - 2} y1={84} y2={84} markerEnd="url(#lp-arrow)" />
      <text className="fig-text" x={X0} y={106}>
        back: {ex.female.gap.days} d {ex.female.gap.hours} h
      </text>
      <text className="fig-text" x={X0 + W} y={106} textAnchor="end">
        forward: {ex.male.gap.days} d {ex.male.gap.hours} h
      </text>
      <text className="fig-text" x={X0 + W / 2} y={148} textAnchor="middle">
        month pillar
      </text>
      {row.map((gz, i) => (
        <g key={gz} data-el={EL_KEY[stemElement(gz[0])]}>
          <rect className="fig-el" x={X0 + i * COL + 2} y={158} width={COL - 4} height={84} />
          {i === 3 && <rect className="fig-outline" x={X0 + i * COL - 1} y={155} width={COL + 2} height={90} />}
          <text className="fig-han fig-on" x={X0 + (i + 0.5) * COL} y={193} textAnchor="middle" fontSize={26}>
            {gz[0]}
          </text>
          <text className="fig-han fig-on" x={X0 + (i + 0.5) * COL} y={228} textAnchor="middle" fontSize={26}>
            {gz[1]}
          </text>
        </g>
      ))}
      <line className="fig-line" x1={X0 + 3 * COL - 6} x2={X0 + 4} y1={262} y2={262} markerEnd="url(#lp-arrow)" />
      <line className="fig-dash" x1={X0 + 4 * COL + 6} x2={X0 + W - 4} y1={262} y2={262} markerEnd="url(#lp-arrow)" />
      <text className="fig-text" x={X0 + 1.5 * COL} y={284} textAnchor="middle">
        back
      </text>
      <text className="fig-text" x={X0 + 5.5 * COL} y={284} textAnchor="middle">
        forward
      </text>
    </Figure>
  );
}

export default async function LuckPillars({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "en") notFound();
  const ex = luckExample();
  const { chart, birth, female, male } = ex;
  const month = chart.pillars.month.ganzhi;
  const yearStem = chart.pillars.year.stem;
  const dm = chart.dayMaster.stem;
  const first = chart.luckPillars[0];

  return (
    <LearnArticle
      path={PATH}
      title={TITLE}
      description={DESCRIPTION}
      heading="Luck pillars"
      answer={
        <>
          Luck pillars (<span className="han">大運</span>, da yun) divide a life into ten-year chapters. Each chapter has its own
          stem and branch, counted forward or backward from the month pillar of the birth chart. &ldquo;Luck&rdquo; is a loose
          translation: the word <span className="han">運</span> is closer to movement or turn. The chapters name a theme. They do
          not grade the decade as good or bad.
        </>
      }
    >
      <section className="learn-section">
        <h2>The rule in three steps</h2>
        <ol className="learn-list">
          <li>
            <strong>Direction.</strong> Look at the stem of the birth year. For a man born in a Yang year or a woman born in a Yin
            year, count forward. For a woman born in a Yang year or a man born in a Yin year, count back.
          </li>
          <li>
            <strong>Start age.</strong> Measure the time from birth to the next monthly solar term if counting forward, or from the
            last one if counting back. Three days make one year, so one day makes four months and a two-hour block ten days.
          </li>
          <li>
            <strong>The pillars.</strong> Take the month pillar and step through the{" "}
            <Link href="/en/learn/stems-and-branches">60 pairs</Link> in that direction, one pair for every ten years.
          </li>
        </ol>
        <p>
          The rule is written down in the Ming dynasty manual Sanming Tonghui, in terms of men and women only. It is a convention
          of the system, and this page describes it as it stands.
        </p>
      </section>

      <section className="learn-section">
        <h2>A worked example</h2>
        <p>
          This site&apos;s sample birth: a woman, 15 August {birth.date.year}, {clock(birth.time)} in Beijing, which is{" "}
          {clock(ex.solar)} in <Link href="/en/learn/true-solar-time">true solar time</Link>. The month pillar is{" "}
          <span className="han">{month}</span> ({pinyin(month)}).
        </p>
        <Diagram ex={ex} />
        <ul className="learn-list">
          <li>
            <strong>Direction:</strong> the year stem is <span className="han">{yearStem}</span>, {polarity(yearStem)}{" "}
            {element(stemElement(yearStem), "en")}. A woman born in a {polarity(yearStem)} year counts back.
          </li>
          <li>
            <strong>Start:</strong> the last monthly term was on {dayMonth(ex.prev)} at {clock(ex.prev)}, {gapText(female.gap)}{" "}
            before the birth. At three days to a year that is {startText(female.start)}, so the first pillar starts around{" "}
            {dayMonth(female.startDate)} {female.startDate.year}.
          </li>
          <li>
            <strong>The other direction:</strong> for a man born at the same minute, the count runs forward to {dayMonth(ex.next)}.
            That is {gapText(male.gap)}, or {startText(male.start)}, and his first pillar is{" "}
            <span className="han">{male.pillars[0]}</span> instead of <span className="han">{female.pillars[0]}</span>.
          </li>
        </ul>
        <div className="learn-table-wrap">
          <table className="learn-table">
            <thead>
              <tr>
                <th scope="col">Starts in</th>
                <th scope="col">Age shown</th>
                <th scope="col">Pillar</th>
                <th scope="col">Its stem is</th>
              </tr>
            </thead>
            <tbody>
              {chart.luckPillars.map((p) => (
                <tr key={p.ganzhi}>
                  <td>{p.startYear}</td>
                  <td>{p.startAge}</td>
                  <td>
                    <span className="han">{p.ganzhi}</span> {pinyin(p.ganzhi)}
                  </td>
                  <td>{tenGod(stemTenGod(dm, p.ganzhi[0]), "en")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The last column is the stem&apos;s name from this <Link href="/en/learn/day-master">Day Master</Link>&apos;s side, one of
          the <Link href="/en/learn/ten-gods">Ten Gods</Link>.
        </p>
      </section>

      <section className="learn-section">
        <h2>Why two calculators show different ages</h2>
        <ul className="learn-list">
          <li>
            <strong>How age is counted.</strong> In the example the first pillar starts {startText(female.start)} after birth, yet
            the table says {first.startAge}. That is the traditional East Asian count, where the birth year is 1 and each new
            calendar year adds one: {first.startYear} − {birth.date.year} + 1 = {first.startAge}. Compare the years, not the ages.
          </li>
          <li>
            <strong>Rounding.</strong> Some calculators round the start to a whole year. Sanming Tonghui already complains about it:
            its own example comes to one year and nine months, and it says people of the day were rounding such cases to two years.
          </li>
          <li>
            <strong>The birth time.</strong> Two hours move the start by ten days. If the time is unknown, this site works from noon
            and marks the start ages as estimated.
          </li>
          <li>
            <strong>Time zones.</strong> A solar term is one instant worldwide. This site currently compares local true solar time
            with the term&apos;s Beijing time, so for births far from UTC+8 its start can be off by up to about three months.
          </li>
        </ul>
      </section>

      <section className="learn-section">
        <h2>How to read one</h2>
        <p>
          A luck pillar is read next to the birth chart, never alone. The chart is the person, the ten-year pillar is the setting,
          and the year is what passes through it. Three questions keep it useful:
        </p>
        <ul className="learn-list">
          <li>
            <strong>What is the theme?</strong> Take the Ten God of the stem as a topic for the decade, such as learning, output,
            responsibility or money, and ask how it already shows up in your life.
          </li>
          <li>
            <strong>What changed last time?</strong> Look back at a change of pillar you have already lived through. If nothing
            stands out, that is an honest result too.
          </li>
          <li>
            <strong>What do I want from the next ten years?</strong> The boundary is a good excuse to review plans, the way a round
            birthday is. It is not a deadline.
          </li>
        </ul>
        <p>
          Schools differ on the details. Some give the stem the first five years and the branch the last five, others read both
          together for all ten, and Sanming Tonghui gives the branch more weight. Whether a pillar counts as favourable depends on methods this site does not use, so it shows the
          pillars without a rating.
        </p>
        <p>
          <Link href="/en" className="learn-cta">
            See your 10-year cycles, free
          </Link>
        </p>
      </section>

      <section className="learn-section">
        <h2>Sources</h2>
        <ul className="learn-list">
          <li>
            <Source href="https://zh.wikisource.org/wiki/三命通會_(四庫全書本)/卷02">
              Sanming Tonghui (<span className="han">三命通會</span>), book 2, on Chinese Wikisource
            </Source>
            . The section <span className="han">論大運</span> gives the direction, three days to a year, and the example with the
            complaint about rounding. Read on 29 December 2026.
          </li>
          <li>
            <Source href="https://github.com/6tail/lunar-javascript">lunar-javascript</Source> (MIT licence), the calendar library
            that works out the pillars and start dates on this site.
          </li>
        </ul>
      </section>
    </LearnArticle>
  );
}
