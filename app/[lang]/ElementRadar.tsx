// Five-element counts as a pentagon radar, drawn on the server (no chart library, no client JS).
// Axes follow the generating cycle 木 → 火 → 土 → 金 → 水, so neighbours on the chart feed each other.
import type { Element } from "@/engine/chart";
import { element, type Lang } from "@/i18n";

export const ORDER: Element[] = ["木", "火", "土", "金", "水"];
// CSS hook for each element's colours (globals.css, [data-el=...]).
export const EL_KEY: Record<Element, string> = { 木: "wood", 火: "fire", 土: "earth", 金: "metal", 水: "water" };
const R = 70;
const C = 100;

const point = (i: number, r: number) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / ORDER.length;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};
const polygon = (rs: number[]) => rs.map((r, i) => point(i, r).map((v) => v.toFixed(1)).join(",")).join(" ");

export function ElementRadar({ counts, lang }: { counts: Record<Element, number>; lang: Lang }) {
  const max = Math.max(4, ...ORDER.map((e) => counts[e]));
  const label = ORDER.map((e) => `${element(e, lang)} ${counts[e]}`).join(", ");
  return (
    <svg className="radar" viewBox="0 0 200 200" role="img" aria-label={label}>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon key={f} className="grid" points={polygon(ORDER.map(() => R * f))} />
      ))}
      {ORDER.map((_, i) => {
        const [x, y] = point(i, R);
        return <line key={i} className="grid" x1={C} y1={C} x2={x} y2={y} />;
      })}
      <g className="value">
        <polygon points={polygon(ORDER.map((e) => (R * counts[e]) / max))} />
        {ORDER.map((e, i) => {
          const [x, y] = point(i, (R * counts[e]) / max);
          return <circle key={e} data-el={EL_KEY[e]} cx={x} cy={y} r={4.5} />;
        })}
      </g>
      {ORDER.map((e, i) => {
        const [x, y] = point(i, R + 17);
        return (
          <text key={e} x={x} y={y} data-el={EL_KEY[e]} textAnchor="middle" dominantBaseline="middle">
            {element(e, lang)} {counts[e]}
          </text>
        );
      })}
    </svg>
  );
}
