// Explainer: true solar time. Every number on the page comes from src/engine/solarTime.ts through
// src/learn/trueSolarTime.ts at build time; nothing is typed in by hand.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE, SITE_NAME, pageMeta } from "@/seo";
import { cityName, messages, pinyin } from "@/i18n";
import { equationRange, hhmm, hourBlocks, hourBoundaryExample, noonByCity, solarExample } from "@/learn/trueSolarTime";

const PATH = "/en/learn/true-solar-time";
const URL = SITE + PATH;
const TITLE = "What is true solar time in BaZi? The two corrections, with an example";
const DESCRIPTION =
  "True solar time is the time by the sun at your birthplace. A BaZi chart shifts the clock time for longitude and for the season before it picks the hour pillar. Worked example and a table by city.";
const PUBLISHED = "2026-12-26";
const TABLE_DATE = { year: 2026, month: 8, day: 15 };

export const metadata: Metadata = pageMeta(`${TITLE} — ${SITE_NAME}`, DESCRIPTION, PATH, "article");

const pad = (n: number) => String(n).padStart(2, "0");
const signed = (n: number, digits = 0) => (Number(n.toFixed(digits)) === 0 ? "0" : `${n < 0 ? "−" : "+"}${Math.abs(n).toFixed(digits)}`);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const longDate = (iso: string) => `${Number(iso.slice(8))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;
const branchPinyin = (branch: string) => pinyin(`甲${branch}`).split(" ")[1];

export default async function TrueSolarTimeGuide({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "en") notFound();
  const t = messages(lang);
  const ex = solarExample();
  const { birth } = ex;
  const clock = hhmm(birth.time);
  const range = equationRange(2026);
  const blocks = hourBlocks();
  const edge = hourBoundaryExample();
  const cities = noonByCity(TABLE_DATE);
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
          <h1>What is true solar time?</h1>
          <p className="learn-answer">
            True solar time is the time by the sun at the place you were born: noon is the moment the sun is highest
            there. A clock shows the time of a whole time zone instead. A BaZi chart that uses true solar time shifts
            the clock time of birth by two corrections, one for longitude and one for the time of year, before it
            picks the hour pillar. It changes a chart only when the birth is close to the edge of a two-hour block or
            to midnight.
          </p>
        </header>

        <section className="learn-section">
          <h2>The two corrections</h2>
          <ul className="learn-list">
            <li>
              <strong>Longitude.</strong> A time zone keeps one clock time across a wide band, but the sun reaches
              each longitude at a different moment. Every degree west of the zone&apos;s central meridian puts the sun
              4 minutes behind the clock, and every degree east puts it 4 minutes ahead.
            </li>
            <li>
              <strong>The equation of time.</strong> The sun does not cross the sky at an even pace through the year,
              because the Earth&apos;s orbit is an ellipse and its axis is tilted. With the formula this site uses,
              the sun runs up to {Math.abs(range.min.minutes).toFixed(1)} minutes behind an even clock around{" "}
              {longDate(range.min.date)} and up to {range.max.minutes.toFixed(1)} minutes ahead around{" "}
              {longDate(range.max.date)}.
            </li>
          </ul>
          <p>This site applies them in three steps:</p>
          <ol className="learn-list">
            <li>
              Convert the clock time to universal time with the time zone database, which includes past daylight
              saving time. Mainland China, for example, used it from 1986 to 1991.
            </li>
            <li>Add 4 minutes for every degree of east longitude of the birthplace.</li>
            <li>Add the equation of time for that date.</li>
          </ol>
        </section>

        <section className="learn-section">
          <h2>A worked example</h2>
          <p>
            A birth on {birth.date.year}-{pad(birth.date.month)}-{pad(birth.date.day)} at {clock} in Beijing, the
            example used on the <Link href="/en/learn/day-master">Day Master page</Link>.
          </p>
          <div className="learn-table-wrap">
            <table className="learn-table">
              <tbody>
                <tr>
                  <th scope="row">Clock time</th>
                  <td>
                    {clock}, UTC{signed(ex.zoneOffsetHours)}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Longitude</th>
                  <td>
                    Beijing is at {birth.longitude}°E and the zone&apos;s central meridian is {ex.zoneMeridian}°E:{" "}
                    {signed(ex.longitudeMinutes, 1)} min
                  </td>
                </tr>
                <tr>
                  <th scope="row">Equation of time on that date</th>
                  <td>{signed(ex.equationMinutes, 1)} min</td>
                </tr>
                <tr>
                  <th scope="row">Total, rounded to the minute</th>
                  <td>{signed(ex.solar.correctionMinutes)} min</td>
                </tr>
                <tr>
                  <th scope="row">True solar time</th>
                  <td>{hhmm(ex.solar)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Both {clock} and {hhmm(ex.solar)} fall in the same two-hour block, so here the correction does not change
            the chart.
          </p>
        </section>

        <section className="learn-section">
          <h2>When it changes the chart</h2>
          <p>
            The <Link href="/en/learn/hour-pillar">hour pillar</Link> comes from twelve two-hour blocks, one per Earthly Branch. A correction matters when it
            carries the birth across one of these edges.
          </p>
          <div className="learn-table-wrap">
            <table className="learn-table">
              <thead>
                <tr>
                  <th scope="col">Branch</th>
                  <th scope="col">True solar time</th>
                </tr>
              </thead>
              <tbody>
                {blocks.map((b) => (
                  <tr key={b.branch}>
                    <td>
                      <span className="han">{b.branch}</span> {branchPinyin(b.branch)}
                    </td>
                    <td>
                      {pad(b.from)}:00–{pad(b.to)}:00
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="learn-list">
            <li>
              <strong>Near the edge of a block.</strong> Same day and place as the example, but born at{" "}
              {hhmm(edge.time)} by the clock: true solar time is {hhmm(edge.solar)}. Read from the clock the hour
              pillar would be <span className="han">{edge.byClock}</span> ({pinyin(edge.byClock)}); with the
              correction it is <span className="han">{edge.bySolar}</span> ({pinyin(edge.bySolar)}).
            </li>
            <li>
              <strong>Near midnight.</strong> A correction can move a birth just after midnight back to the previous
              day, or one just before midnight forward to the next. That changes the day pillar, and with it the{" "}
              <Link href="/en/learn/day-master">Day Master</Link> and every one of the{" "}
              <Link href="/en/learn/ten-gods">Ten Gods</Link>.
            </li>
            <li>
              <strong>Between 23:00 and midnight.</strong> This site keeps that hour on the same day (the late Zi
              hour convention). Some calculators start the new day at 23:00, which is a separate choice from true
              solar time.
            </li>
          </ul>
        </section>

        <section className="learn-section">
          <h2>How far the clock is from the sun, by city</h2>
          <p>
            True solar time in each city of this site&apos;s birthplace list when the local clock reads 12:00 on{" "}
            {TABLE_DATE.day} {MONTHS[TABLE_DATE.month - 1]} {TABLE_DATE.year}. Where daylight saving time is in force that
            day (North America and London in this table), the clock is an extra hour ahead of the sun.
          </p>
          <div className="learn-table-wrap">
            <table className="learn-table">
              <thead>
                <tr>
                  <th scope="col">City</th>
                  <th scope="col">Longitude</th>
                  <th scope="col">True solar time at 12:00</th>
                  <th scope="col">Correction</th>
                </tr>
              </thead>
              <tbody>
                {cities.map(({ city, solar, correctionMinutes }) => (
                  <tr key={city.id}>
                    <td>{cityName(city, lang)}</td>
                    <td>
                      {Math.abs(city.longitude)}°{city.longitude < 0 ? "W" : "E"}
                    </td>
                    <td>{hhmm(solar)}</td>
                    <td>{signed(correctionMinutes)} min</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Ürümqi is listed on Beijing time (UTC+8). If a birth record there was written in Xinjiang time (UTC+6),
            convert it to Beijing time before entering it.
          </p>
          <p>
            <Link href="/en" className="learn-cta">
              See your chart in true solar time, free
            </Link>
          </p>
        </section>

        <section className="learn-section">
          <h2>What true solar time does not fix</h2>
          <p>
            It corrects the clock, not the record. If the birth time was rounded or remembered, the correction is
            applied to a rounded or remembered time. If you do not know your birth time, this site shows no hour
            pillar at all instead of guessing one.
          </p>
          <p>
            Not every calculator applies it, so two careful calculators can give different hour pillars for the same
            birth. Check which rule each one uses.
          </p>
        </section>

        <section className="learn-section">
          <h2>Sources</h2>
          <ul className="learn-list">
            <li>
              <a href="https://gml.noaa.gov/grad/solcalc/solareqns.PDF" rel="noopener noreferrer">
                NOAA Global Monitoring Laboratory, General Solar Position Calculations
              </a>
              . The equation of time formula this site uses.
            </li>
            <li>
              <a href="https://www.iana.org/time-zones" rel="noopener noreferrer">
                IANA Time Zone Database
              </a>
              . Time zone offsets and past daylight saving time, including the 1986–1991 rules for China.
            </li>
            <li>
              <a href="https://en.wikipedia.org/wiki/Equation_of_time" rel="noopener noreferrer">
                Wikipedia, Equation of time
              </a>
              . Gives the yearly extremes as 14 min 6 s behind around 11 February and 16 min 33 s ahead around 3
              November, which the figures above can be checked against. Read on 26 December 2026.
            </li>
          </ul>
        </section>
      </article>

      <p className="disclaimer">{t.disclaimer}</p>
    </main>
  );
}
