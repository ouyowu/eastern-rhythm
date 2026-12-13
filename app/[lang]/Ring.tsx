// A ring of coloured cards turning in 3D (CSS only, after the "Counter Rings" style in the UI 素材库 doc).
// Without a chart it holds the five elements; with one, the chart's characters, each in its element's colour.
// Decoration only: the same facts are in the pillars and the radar, so screen readers skip it.
import type { Chart } from "@/engine/chart";
import { element, type Lang } from "@/i18n";
import { EL_KEY, ORDER } from "./ElementRadar";

export function Ring({ chart, lang }: { chart?: Chart; lang: Lang }) {
  const items = chart
    ? (["year", "month", "day", "hour"] as const).flatMap((k) => {
        const p = chart.pillars[k];
        return p ? [{ ch: p.stem, el: p.stemElement }, { ch: p.branch, el: p.branchElement }] : [];
      })
    : ORDER.map((e) => ({ ch: e, el: e }));
  return (
    <div className="ring" aria-hidden="true" style={{ ["--count" as string]: items.length }}>
      <div className="tilt">
        <div className="spin">
          {items.map((it, i) => (
            <div key={i} className="orb" data-el={EL_KEY[it.el]} style={{ ["--i" as string]: i }}>
              <b>{it.ch}</b>
              <span>{element(it.el, lang)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
