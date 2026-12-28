// Explainer: the five elements and their two cycles. Relations and counts come from src/learn/fiveElements.ts.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { element, messages, pinyin } from "@/i18n";
import { stemPinyin } from "@/learn/format";
import { CONTROLS, GENERATES, MEMBERS, elementCounts } from "@/learn/fiveElements";
import { ELEMENTS, type Element } from "@/engine/chart";
import { stemElement } from "@/learn/dayMaster";
import { SITE_NAME, pageMeta } from "@/seo";
import { EL_KEY } from "../../ElementRadar";
import { Figure, LearnArticle, Source } from "../Article";

const PATH = "/en/learn/five-elements";
const TITLE = "The five elements in BaZi: generating and controlling cycles";
const DESCRIPTION =
  "Wood, Fire, Earth, Metal and Water: a diagram of the generating and controlling cycles, which stems and branches belong to each, and why a chart “missing” an element may still contain it.";

export const metadata: Metadata = pageMeta(`${TITLE} — ${SITE_NAME}`, DESCRIPTION, PATH, "article");

const GENERATE_IMAGE: Record<Element, string> = {
  木: "wood is fuel for fire",
  火: "fire leaves ash",
  土: "ore comes out of the ground",
  金: "water beads on cold metal",
  水: "water feeds plants",
};
// 白虎通, 五行: 眾勝寡 / 精勝堅 / 剛勝柔 / 專勝散 / 實勝虛
const CONTROL_REASON: Record<Element, string> = {
  水: "the many overcome the few",
  火: "the refined overcomes the solid",
  金: "the hard overcomes the soft",
  木: "the concentrated overcomes the scattered",
  土: "the full overcomes the empty",
};

const CX = 180;
const CY = 176;
const R = 122;
const NODE = 36;
const point = (el: Element, r = R) => {
  const a = (ELEMENTS.indexOf(el) * 72 - 90) * (Math.PI / 180);
  return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
};
/** The line between two nodes, cut back so it starts and ends outside the circles. */
function edge(from: Element, to: Element) {
  const a = point(from);
  const b = point(to);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const ux = (b.x - a.x) / len;
  const uy = (b.y - a.y) / len;
  return { x1: a.x + ux * (NODE + 4), y1: a.y + uy * (NODE + 4), x2: b.x - ux * (NODE + 8), y2: b.y - uy * (NODE + 8) };
}

export default async function FiveElements({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "en") notFound();
  const t = messages(lang);
  const { birth, pillars, visible, hidden } = elementCounts();
  const el = (e: Element) => element(e, "en");
  const missing = ELEMENTS.filter((e) => visible[e] === 0);
  const holders = pillars.flatMap(({ key, p }) =>
    p.hiddenStems.filter((s) => missing.includes(stemElement(s))).map((stem) => ({ key, branch: p.branch, stem })),
  );

  return (
    <LearnArticle
      path={PATH}
      title={TITLE}
      description={DESCRIPTION}
      heading="The five elements"
      answer={
        <>
          The five elements (<span className="han">五行</span>, wuxing) are Wood, Fire, Earth, Metal and Water. In BaZi they
          are less five materials than five roles, tied together by two cycles: each element generates one other and controls
          one other. Every character in a chart belongs to one element, and a chart is read through how those elements relate
          to the <Link href="/en/learn/day-master">Day Master</Link>.
        </>
      }
    >
      <section className="learn-section">
        <h2>The two cycles in one picture</h2>
        <Figure
          height={330}
          label="Five circles in a ring, clockwise from the top: Wood, Fire, Earth, Metal, Water. Solid arrows around the ring show the generating cycle. Dashed arrows across the ring show the controlling cycle."
          caption="Solid arrows around the outside: generates. Dashed arrows across the middle: controls. Each element has one arrow of each kind going out and one coming in."
        >
          <defs>
            <marker id="fe-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" className="fig-ink" />
            </marker>
          </defs>
          {GENERATES.map(({ from, to }) => (
            <line key={from} className="fig-line" strokeWidth={2} {...edge(from, to)} markerEnd="url(#fe-arrow)" />
          ))}
          {CONTROLS.map(({ from, to }) => (
            <line key={from} className="fig-dash" {...edge(from, to)} markerEnd="url(#fe-arrow)" />
          ))}
          {ELEMENTS.map((e) => {
            const { x, y } = point(e);
            return (
              <g key={e} data-el={EL_KEY[e]}>
                <circle className="fig-el" cx={x} cy={y} r={NODE} />
                <text className="fig-han fig-on" x={x} y={y + 6} textAnchor="middle" fontSize={28}>
                  {e}
                </text>
                <text className="fig-text fig-on" x={x} y={y + 24} textAnchor="middle">
                  {el(e)}
                </text>
              </g>
            );
          })}
        </Figure>
        <p>
          The list is old. The Huainanzi, a Chinese book of the 2nd century BCE, gives both cycles in the same order used
          today. &ldquo;Generates&rdquo; does not mean good and &ldquo;controls&rdquo; does not mean bad. The same book
          has the elements working on each other in turn, water on earth, fire on metal, metal on wood, and says this is how
          useful things are made.
        </p>
      </section>

      <section className="learn-section">
        <h2>The generating cycle</h2>
        <div className="learn-table-wrap">
          <table className="learn-table">
            <thead>
              <tr>
                <th scope="col">Pair</th>
                <th scope="col">A way to remember it</th>
              </tr>
            </thead>
            <tbody>
              {GENERATES.map(({ from, to }) => (
                <tr key={from}>
                  <td>
                    {el(from)} generates {el(to)}
                  </td>
                  <td>{GENERATE_IMAGE[from]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>These pictures are memory aids. The order came first and people have explained it in different ways since.</p>
      </section>

      <section className="learn-section">
        <h2>The controlling cycle</h2>
        <p>
          For this one there is a classical explanation. The Baihutong, a Han dynasty record of court debates, gives a reason
          for each pair:
        </p>
        <div className="learn-table-wrap">
          <table className="learn-table">
            <thead>
              <tr>
                <th scope="col">Pair</th>
                <th scope="col">Reason in the Baihutong (our translation)</th>
              </tr>
            </thead>
            <tbody>
              {CONTROLS.map(({ from, to }) => (
                <tr key={from}>
                  <td>
                    {el(from)} controls {el(to)}
                  </td>
                  <td>{CONTROL_REASON[from]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="learn-section">
        <h2>Which characters belong to which element</h2>
        <p>
          A chart is written with ten stems and twelve branches. Each has a fixed element. Earth has four branches and the
          others two, so a chart picks up Earth more easily than anything else.
        </p>
        <div className="learn-table-wrap">
          <table className="learn-table">
            <thead>
              <tr>
                <th scope="col">Element</th>
                <th scope="col">Stems</th>
                <th scope="col">Branches</th>
              </tr>
            </thead>
            <tbody>
              {MEMBERS.map((m) => (
                <tr key={m.element}>
                  <td>
                    <span className="han">{m.element}</span> {el(m.element)}
                  </td>
                  <td className="han">{m.stems.join(" ")}</td>
                  <td className="han">{m.branches.join(" ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          See <Link href="/en/learn/stems-and-branches">Heavenly Stems and Earthly Branches</Link> for their names, animals
          and hidden stems.
        </p>
      </section>

      <section className="learn-section">
        <h2>Does your chart lack an element?</h2>
        <p>
          Take this site&apos;s sample chart, a birth on 15 August {birth.date.year} at {birth.time.hour}:{birth.time.minute}{" "}
          in Beijing:{" "}
          {pillars.map(({ key, p }, i) => (
            <span key={key}>
              {i > 0 && ", "}
              {t.pillars[key].toLowerCase()} <span className="han">{p.ganzhi}</span> ({pinyin(p.ganzhi)})
            </span>
          ))}
          . Here are two ways to count it.
        </p>
        <div className="learn-table-wrap">
          <table className="learn-table">
            <thead>
              <tr>
                <th scope="col">Element</th>
                <th scope="col">The eight visible characters</th>
                <th scope="col">Hidden stems in the four branches</th>
              </tr>
            </thead>
            <tbody>
              {ELEMENTS.map((e) => (
                <tr key={e}>
                  <td>{el(e)}</td>
                  <td>{visible[e]}</td>
                  <td>{hidden[e]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          On the surface there is no {missing.map(el).join(" or ")}. Inside the branches there is:{" "}
          {holders.map((h, i) => (
            <span key={h.key}>
              {i > 0 && " and "}
              <span className="han">{h.stem}</span> {stemPinyin(h.stem)} inside the {t.pillars[h.key].toLowerCase()} branch{" "}
              <span className="han">{h.branch}</span>
            </span>
          ))}
          . So &ldquo;you have no Fire&rdquo; and &ldquo;you have some Fire&rdquo; can both be said of the same chart,
          depending on what was counted.
        </p>
        <ul className="learn-list">
          <li>
            <strong>What this site shows.</strong> The first column: eight characters, one point each. It is a plain count,
            not a score.
          </li>
          <li>
            <strong>What other methods do.</strong> Many weigh the month branch more, because it stands for the season, and
            give hidden stems part of a point. Schools disagree on the weights, so percentages from two calculators are
            rarely comparable.
          </li>
          <li>
            <strong>What a zero does not mean.</strong> It is not a fault to repair. Whether an element would help a chart is
            a separate question that depends on the school, and this site does not answer it.
          </li>
        </ul>
        <p>
          <Link href="/en" className="learn-cta">
            Count the elements in your chart, free
          </Link>
        </p>
      </section>

      <section className="learn-section">
        <h2>From five elements to Ten Gods</h2>
        <p>
          Put the Day Master in the centre and each element has one of five positions: the same as it, generated by it,
          controlled by it, controlling it, or generating it. Split each by Yin and Yang and you have the{" "}
          <Link href="/en/learn/ten-gods">Ten Gods</Link>. They are the same two cycles seen from one seat.
        </p>
      </section>

      <section className="learn-section">
        <h2>Sources</h2>
        <ul className="learn-list">
          <li>
            Huainanzi, on Chinese Wikisource:{" "}
            <Source href="https://zh.wikisource.org/wiki/淮南子/天文訓">chapter 3</Source> has the generating order and the
            stems and branches of each element, <Source href="https://zh.wikisource.org/wiki/淮南子/墜形訓">chapter 4</Source>{" "}
            the controlling order. This site&apos;s tests check the engine against both.
          </li>
          <li>
            <Source href="https://zh.wikisource.org/wiki/白虎通/卷03">Baihutong, chapter on the five elements</Source>. The
            reasons in the second table.
          </li>
          <li>
            <Source href="https://en.wikipedia.org/wiki/Wuxing_(Chinese_philosophy)">Wikipedia, Wuxing</Source>. Other
            translations (five phases, five agents) and the usual images for the generating cycle.
          </li>
        </ul>
        <p>All read on 29 December 2026.</p>
      </section>
    </LearnArticle>
  );
}
