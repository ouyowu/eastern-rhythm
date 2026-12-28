// Explainer: ten stems, twelve branches and the sixty pairs. Tables come from src/learn/stemsBranches.ts.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { element, pinyin } from "@/i18n";
import { BRANCHES, STEMS } from "@/engine/chart";
import { stemElement } from "@/learn/dayMaster";
import { branchPinyin, dayMonth, stemPinyin } from "@/learn/format";
import { SIXTY, TEN_STEMS, twelveBranches, yearPosition } from "@/learn/stemsBranches";
import { SITE_NAME, pageMeta } from "@/seo";
import { EL_KEY } from "../../ElementRadar";
import { Figure, LearnArticle, Source } from "../Article";

const PATH = "/en/learn/stems-and-branches";
const TITLE = "Heavenly Stems and Earthly Branches: the 60 pairs in one chart";
const DESCRIPTION =
  "The 10 Heavenly Stems and 12 Earthly Branches with pinyin, elements, animals, hours, months and hidden stems, plus a chart of the 60 pairs and how to work out the pair for any year.";

export const metadata: Metadata = pageMeta(`${TITLE} — ${SITE_NAME}`, DESCRIPTION, PATH, "article");

const YEAR = 2027;
const LEFT = 44;
const TOP = 40;
const CELL_W = 31;
const CELL_H = 28;
const pad = (n: number) => String(n).padStart(2, "0");

export default async function StemsBranches({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "en") notFound();
  const branches = twelveBranches(YEAR);
  const position = yearPosition(YEAR);
  const pair = SIXTY[position - 1];
  const ganzhi = pair.stem + pair.branch;

  return (
    <LearnArticle
      path={PATH}
      title={TITLE}
      description={DESCRIPTION}
      heading="Heavenly Stems and Earthly Branches"
      answer={
        <>
          The ten Heavenly Stems and twelve Earthly Branches are two short lists of Chinese characters used to count years,
          months, days and hours. One stem and one branch make a pair, there are 60 pairs, and then the count starts again. A
          BaZi chart is four of these pairs: one each for your year, month, day and hour of birth.
        </>
      }
    >
      <section className="learn-section">
        <h2>Why 60 and not 120</h2>
        <p>
          Ten stems times twelve branches should give 120 pairs. But both lists move forward one step at a time, together. An
          odd-numbered stem only ever meets an odd-numbered branch, so half the grid stays empty.
        </p>
        <Figure
          height={TOP + 12 * CELL_H + 8}
          label={`A grid of ten stems across and twelve branches down. Sixty of the 120 cells are filled and numbered in the order the cycle runs, in a checkerboard pattern. Number ${position}, ${ganzhi}, is outlined.`}
          caption={
            <>
              Follow the numbers: each step goes one column right and one row down, wrapping at the edges. Colours are the
              stem&apos;s element. The outlined cell, {position}, is <span className="han">{ganzhi}</span> ({pinyin(ganzhi)}),
              the <Link href="/en/learn/year-of-the-goat-2027">BaZi year {YEAR}</Link>.
            </>
          }
        >
          {[...STEMS].map((s, i) => (
            <text key={s} className="fig-han" x={LEFT + (i + 0.5) * CELL_W} y={28} textAnchor="middle" fontSize={20}>
              {s}
            </text>
          ))}
          {[...BRANCHES].map((b, i) => (
            <text key={b} className="fig-han" x={22} y={TOP + (i + 0.5) * CELL_H + 7} textAnchor="middle" fontSize={20}>
              {b}
            </text>
          ))}
          {[...BRANCHES].map((b, row) => (
            <line key={b} className="fig-hair" x1={LEFT} x2={LEFT + 10 * CELL_W} y1={TOP + row * CELL_H} y2={TOP + row * CELL_H} />
          ))}
          {SIXTY.map((p) => {
            const x = LEFT + STEMS.indexOf(p.stem) * CELL_W;
            const y = TOP + BRANCHES.indexOf(p.branch) * CELL_H;
            return (
              <g key={p.n} data-el={EL_KEY[stemElement(p.stem)]}>
                <rect className="fig-el" x={x + 1} y={y + 1} width={CELL_W - 2} height={CELL_H - 2} />
                <text className="fig-text fig-on" x={x + CELL_W / 2} y={y + CELL_H / 2 + 5} textAnchor="middle">
                  {p.n}
                </text>
                {p.n === position && (
                  <rect className="fig-outline" x={x - 1} y={y - 1} width={CELL_W + 2} height={CELL_H + 2} />
                )}
              </g>
            );
          })}
        </Figure>
      </section>

      <section className="learn-section">
        <h2>The ten Heavenly Stems</h2>
        <p>
          Two stems for each element, first Yang, then Yin. The stem of your day pillar is your{" "}
          <Link href="/en/learn/day-master">Day Master</Link>.
        </p>
        <div className="learn-table-wrap">
          <table className="learn-table">
            <thead>
              <tr>
                <th scope="col">Stem</th>
                <th scope="col">Pinyin</th>
                <th scope="col">Element</th>
              </tr>
            </thead>
            <tbody>
              {TEN_STEMS.map((s) => (
                <tr key={s.stem}>
                  <td className="han">{s.stem}</td>
                  <td>{stemPinyin(s.stem)}</td>
                  <td>
                    {s.polarity} {element(s.element, "en")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="learn-section">
        <h2>The twelve Earthly Branches</h2>
        <p>
          The twelve zodiac animals are nicknames for the branches. The same twelve name the months and the two-hour blocks of
          the day, so everyone has up to four animals in a chart, not one.
        </p>
        <div className="learn-table-wrap">
          <table className="learn-table">
            <thead>
              <tr>
                <th scope="col">Branch</th>
                <th scope="col">Animal</th>
                <th scope="col">Element</th>
                <th scope="col">Hours</th>
              </tr>
            </thead>
            <tbody>
              {branches.map((b) => (
                <tr key={b.branch}>
                  <td>
                    <span className="han">{b.branch}</span> {branchPinyin(b.branch)}
                  </td>
                  <td>{b.animal}</td>
                  <td>
                    {b.polarity} {element(b.element, "en")}
                  </td>
                  <td>
                    {pad(b.hours.from)}–{pad(b.hours.to)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Two of the names look alike in pinyin: <span className="han">戊</span> Wu is a stem and{" "}
          <span className="han">午</span> Wu is the Horse branch. They are different characters with different tones. For how the
          hours work, see <Link href="/en/learn/hour-pillar">the hour pillar</Link>.
        </p>
      </section>

      <section className="learn-section">
        <h2>Months and hidden stems</h2>
        <p>
          BaZi months do not follow the moon. Each begins at a solar term, a fixed point of the sun&apos;s path, so the dates
          barely move from year to year. The first is <span className="han">寅</span>, which opens the BaZi year. Each branch
          also holds one to three hidden stems (<span className="han">藏干</span>), which let it act with more than one
          element.
        </p>
        <div className="learn-table-wrap">
          <table className="learn-table">
            <thead>
              <tr>
                <th scope="col">Branch</th>
                <th scope="col">Month starts (BaZi year {YEAR})</th>
                <th scope="col">Hidden stems</th>
              </tr>
            </thead>
            <tbody>
              {[...branches.slice(2), ...branches.slice(0, 2)].map((b) => (
                <tr key={b.branch}>
                  <td>
                    <span className="han">{b.branch}</span> {branchPinyin(b.branch)}
                  </td>
                  <td>
                    {dayMonth(b.monthStart)} {b.monthStart.year}
                  </td>
                  <td>
                    {b.hiddenStems.map((s, i) => (
                      <span key={s}>
                        {i > 0 && ", "}
                        <span className="han">{s}</span> {element(stemElement(s), "en")}
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Dates are in Beijing time and can be a day earlier or later on your local calendar. The first hidden stem listed is the
          branch&apos;s main one. Most books list the same stems for each branch; how much weight each one gets differs by
          school.
        </p>
      </section>

      <section className="learn-section">
        <h2>Work out the pair for a year</h2>
        <ol className="learn-list">
          <li>Subtract 3 from the year.</li>
          <li>Divide by 60 and keep the remainder. If it is 0, use 60.</li>
          <li>Find that number in the grid above.</li>
        </ol>
        <p>
          For {YEAR}: {YEAR} − 3 = {YEAR - 3}, and {YEAR - 3} divided by 60 leaves {position}. Number {position} is{" "}
          <span className="han">{ganzhi}</span>. This works for years from 4 CE. In a BaZi chart the year changes at Li Chun, around 4
          February, so for a birth before that use the year before. Days need a calculator: their cycle of 60 runs straight
          through months and years.
        </p>
        <p>
          <Link href="/en" className="learn-cta">
            See your own four pairs, free
          </Link>
        </p>
      </section>

      <section className="learn-section">
        <h2>How old is it?</h2>
        <p>
          The pairs are first found on Shang dynasty oracle bones, from before 1000 BCE, where they number the days. Counting
          years with them only began around the 3rd century BCE. They were a calendar long before anyone read a birth chart
          through them.
        </p>
      </section>

      <section className="learn-section">
        <h2>Sources</h2>
        <ul className="learn-list">
          <li>
            <Source href="https://en.wikipedia.org/wiki/Sexagenary_cycle">Wikipedia, Sexagenary cycle</Source>. The oracle
            bones, the move from days to years, and the year formula.
          </li>
          <li>
            <Source href="https://zh.wikisource.org/wiki/淵海子平">
              Yuanhai Ziping (<span className="han">淵海子平</span>), on Chinese Wikisource
            </Source>
            . Its verse on hidden stems, <span className="han">地支藏遁歌</span>, lists the same stems for all twelve branches.
            This site&apos;s tests check the table against it.
          </li>
          <li>
            <Source href="https://eco.mtk.nao.ac.jp/koyomi/yoko/2027/rekiyou272.html">
              National Astronomical Observatory of Japan, calendar for 2027
            </Source>
            . Used to check the month starts that fall in 2027.
          </li>
        </ul>
        <p>All read on 29 December 2026.</p>
      </section>
    </LearnArticle>
  );
}
