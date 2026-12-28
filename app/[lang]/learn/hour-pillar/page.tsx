// Explainer: the hour pillar. All pillars and clock times come from src/learn/hourPillar.ts.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cityName, element, pinyin, tenGod } from "@/i18n";
import { BRANCHES } from "@/engine/chart";
import { branchPinyin, clock, dayMonth } from "@/learn/format";
import { hourExample, hourStemTable, wuHourByCity, ziHourExample } from "@/learn/hourPillar";
import { animal, branchElement } from "@/learn/stemsBranches";
import { hourBlocks } from "@/learn/trueSolarTime";
import { SITE_NAME, pageMeta } from "@/seo";
import { EL_KEY } from "../../ElementRadar";
import { Figure, LearnArticle, Source } from "../Article";

const PATH = "/en/learn/hour-pillar";
const TITLE = "The BaZi hour pillar: 12 two-hour blocks, and how to find yours";
const DESCRIPTION =
  "How a birth time becomes an hour pillar: a 24-hour dial of the twelve branches, the table that gives the stem, births after 23:00, and what to do if you do not know your birth time.";

export const metadata: Metadata = pageMeta(`${TITLE} — ${SITE_NAME}`, DESCRIPTION, PATH, "article");

const TABLE_DATE = { year: 2027, month: 6, day: 21 };
const pad = (n: number) => String(n).padStart(2, "0");

const C = 180;
const OUTER = 142;
const INNER = 78;
/** Point on the dial for a solar hour: noon at the top, midnight at the bottom, running clockwise. */
const at = (hour: number, r: number) => {
  const a = ((hour - 12) * 15 - 90) * (Math.PI / 180);
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
};
const xy = (p: { x: number; y: number }) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
const segment = (from: number) =>
  `M${xy(at(from, OUTER))}A${OUTER} ${OUTER} 0 0 1 ${xy(at(from + 2, OUTER))}L${xy(at(from + 2, INNER))}A${INNER} ${INNER} 0 0 0 ${xy(at(from, INNER))}Z`;

export default async function HourPillar({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "en") notFound();
  const blocks = hourBlocks();
  const table = hourStemTable();
  const ex = hourExample();
  const exRow = table.find((r) => r.pair.includes(ex.day.stem))!;
  const zi = ziHourExample();
  const cities = wuHourByCity(TABLE_DATE);
  const late = cities.filter((c) => c.from.hour >= 12);
  const solarClock = ex.chart.meta.trueSolarTime!.slice(11);

  return (
    <LearnArticle
      path={PATH}
      title={TITLE}
      description={DESCRIPTION}
      heading="The hour pillar"
      answer={
        <>
          The hour pillar is the fourth pair of characters in a BaZi chart. Its branch is the two-hour block you were born in,
          one of twelve. Its stem is looked up from the stem of your day. You need a birth time to within about two hours, and
          more precisely than that if you were born near the edge of a block.
        </>
      }
    >
      <section className="learn-section">
        <h2>The twelve blocks</h2>
        <Figure
          height={360}
          label={`A 24-hour dial with noon at the top and midnight at the bottom, split into twelve two-hour blocks: ${blocks.map((b) => `${branchPinyin(b.branch)} ${pad(b.from)} to ${pad(b.to)}`).join(", ")}.`}
          caption="Noon is at the top and midnight at the bottom. Colours are each branch’s element. The hours are true solar time, so noon means the sun at its highest where you were born."
        >
          {blocks.map((b) => {
            const mid = at(b.from + 1, (OUTER + INNER) / 2);
            const edge = at(b.from, OUTER + 16);
            return (
              <g key={b.branch}>
                <g data-el={EL_KEY[branchElement(b.branch)]}>
                  <path className="fig-el fig-gap" d={segment(b.from)} />
                  <text className="fig-han fig-on" x={mid.x} y={mid.y + 3} textAnchor="middle" fontSize={22}>
                    {b.branch}
                  </text>
                  <text className="fig-text fig-on" x={mid.x} y={mid.y + 18} textAnchor="middle">
                    {branchPinyin(b.branch)}
                  </text>
                </g>
                <text className="fig-text" x={edge.x} y={edge.y + 5} textAnchor="middle">
                  {pad(b.from)}
                </text>
              </g>
            );
          })}
          <text className="fig-text" x={C} y={C - 44} textAnchor="middle">
            noon
          </text>
          <text className="fig-text" x={C} y={C + 52} textAnchor="middle">
            midnight
          </text>
          <text className="fig-han" x={C} y={C + 10} textAnchor="middle" fontSize={30}>
            時
          </text>
        </Figure>
        <p>
          The first block, <span className="han">子</span> Zi, straddles midnight: it runs from 23:00 to 01:00. The seventh,{" "}
          <span className="han">午</span> Wu, straddles noon. The animals that go with them are the same twelve as for years, so{" "}
          <span className="han">午</span> is also called the {animal("午")} hour. All of them are listed in{" "}
          <Link href="/en/learn/stems-and-branches">Stems and Branches</Link>.
        </p>
      </section>

      <section className="learn-section">
        <h2>Your clock is not the sun</h2>
        <p>
          The dial uses the sun at the birthplace. A clock can be more than an hour away from it, mostly through time zones and
          daylight saving time. This is when the <span className="han">午</span> block (11:00 to 13:00 by the sun) falls by the
          clock on {dayMonth(TABLE_DATE)} {TABLE_DATE.year}:
        </p>
        <div className="learn-table-wrap">
          <table className="learn-table">
            <thead>
              <tr>
                <th scope="col">City</th>
                <th scope="col">
                  <span className="han">午</span> hour by the clock
                </th>
              </tr>
            </thead>
            <tbody>
              {cities.map(({ city, from, to }) => (
                <tr key={city.id}>
                  <td>{cityName(city, "en")}</td>
                  <td>
                    {clock(from)}–{clock(to)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          {late.length > 0 && (
            <>
              In {late.map((c) => cityName(c.city, "en")).join(" and ")}, 12:00 on the clock that day still belongs to the block before,{" "}
              <span className="han">巳</span>.{" "}
            </>
          )}
          <Link href="/en/learn/true-solar-time">True solar time</Link> explains the correction. Some calculators skip it and read
          the clock directly, which is one reason two sites can disagree.
        </p>
      </section>

      <section className="learn-section">
        <h2>Finding the stem</h2>
        <p>
          The branch comes from the time. The stem comes from the day. Find the column with your day stem, then the row with your
          hour branch.
        </p>
        <div className="learn-table-wrap">
          <table className="learn-table hour-stems">
            <thead>
              <tr>
                <th scope="col">Hour</th>
                {table.map((r) => (
                  <th key={r.pair[0]} scope="col" className="han">
                    {r.pair.join(" ")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...BRANCHES].map((b, i) => (
                <tr key={b}>
                  <td>
                    <span className="han">{b}</span> {branchPinyin(b)}
                  </td>
                  {table.map((r) => (
                    <td key={r.pair[0]} className="han">
                      {r === exRow && b === ex.hour.branch ? <mark>{r.stems[i] + b}</mark> : r.stems[i] + b}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The marked cell is this site&apos;s sample chart: 15 August {ex.birth.date.year}, {clock(ex.birth.time)} in Beijing,{" "}
          {solarClock} by the sun. The day is <span className="han">{ex.day.ganzhi}</span> ({pinyin(ex.day.ganzhi)}), so use the{" "}
          <span className="han">{exRow.pair.join(" ")}</span> column. The time falls in <span className="han">{ex.hour.branch}</span>, and
          the pillar is <span className="han">{ex.hour.ganzhi}</span> ({pinyin(ex.hour.ganzhi)}). Its stem is{" "}
          {element(ex.hour.stemElement, "en")}, which this Day Master calls {tenGod(ex.hour.stemTenGod!, "en")}, one of the{" "}
          <Link href="/en/learn/ten-gods">Ten Gods</Link>.
        </p>
        <p>
          The rule is a short verse in older manuals, known as the five rats because it only gives the stem of the{" "}
          <span className="han">子</span> (Rat) hour. You count on from there.
        </p>
      </section>

      <section className="learn-section">
        <h2>Born between 23:00 and midnight</h2>
        <p>The Zi block belongs to two calendar dates, and there are two common ways to deal with that.</p>
        <ul className="learn-list">
          <li>
            <strong>The day changes at midnight.</strong> A birth at 23:30 keeps that date&apos;s day pillar, but its hour stem is
            counted from the next day. This is often called the late Zi hour, and it is what this site does. A{" "}
            <span className="han">{zi.early.day}</span> day has the hour <span className="han">{zi.early.hour}</span> at 00:30 and{" "}
            <span className="han">{zi.late.hour}</span> at 23:30.
          </li>
          <li>
            <strong>The day changes at 23:00.</strong> A birth at 23:30 already has the next day&apos;s pillar, here{" "}
            <span className="han">{zi.next.day}</span>. The hour pillar is the same, but the Day Master changes, and with it all the
            Ten Gods.
          </li>
        </ul>
        <p>
          Practitioners have not settled this. If you were born in that hour, look at both charts and note which rule each came
          from.
        </p>
      </section>

      <section className="learn-section">
        <h2>If you do not know your birth time</h2>
        <ul className="learn-list">
          <li>
            <strong>Leave it out.</strong> Year, month and day still give six characters, usually including your Day Master. This
            site shows three pillars and no hour rather than guessing at noon.
          </li>
          <li>
            <strong>Know it roughly?</strong> &ldquo;Mid-afternoon&rdquo; covers two or three blocks. Make a chart for each and see
            what stays the same. Those are the parts you can use.
          </li>
          <li>
            <strong>Look for a record.</strong> Some countries print the time on the full birth certificate and others do not. A
            hospital record, a baby book or a relative&apos;s note may have it.
          </li>
          <li>
            <strong>Be careful with rectification.</strong> That is working back from life events to a birth time. Different people
            can reach different hours from the same story, and nothing in the calendar can check the answer.
          </li>
        </ul>
        <p>
          <Link href="/en" className="learn-cta">
            See your hour pillar, free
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
            . The section <span className="han">論遁月時</span> has the verse for the hour stem. This site&apos;s tests check the table
            against it. Read on 29 December 2026.
          </li>
          <li>
            <Source href="https://github.com/6tail/lunar-javascript">lunar-javascript</Source> (MIT licence), the calendar library
            that gives the pillars, including the late Zi hour.
          </li>
          <li>
            <Source href="https://gml.noaa.gov/grad/solcalc/solareqns.PDF">
              NOAA Global Monitoring Laboratory, General Solar Position Calculations
            </Source>
            . The formula behind the city table.
          </li>
        </ul>
      </section>
    </LearnArticle>
  );
}
