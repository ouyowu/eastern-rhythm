// Five-element counts as a luminous pentagon radar + tabular energy bars.
// Axes follow the generating cycle 木 → 火 → 土 → 金 → 水, so neighbours on the chart feed each other.
import type { Element } from "@/engine/chart";
import { element, type Lang } from "@/i18n";

export const ORDER: Element[] = ["木", "火", "土", "金", "水"];
// CSS hook for each element's colours (globals.css, [data-el=...]).
export const EL_KEY: Record<Element, string> = { 木: "wood", 火: "fire", 土: "earth", 金: "metal", 水: "water" };

const R = 68;
const C = 100;

const point = (i: number, r: number) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / ORDER.length;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};
const polygon = (rs: number[]) => rs.map((r, i) => point(i, r).map((v) => v.toFixed(1)).join(",")).join(" ");

export function ElementRadar({
  counts,
  lang,
  dayMaster,
}: {
  counts: Record<Element, number>;
  lang: Lang;
  dayMaster?: { stem: string; element: Element };
}) {
  const total = Math.max(1, ORDER.reduce((sum, e) => sum + counts[e], 0));
  const max = Math.max(4, ...ORDER.map((e) => counts[e]));
  const label = ORDER.map((e) => `${element(e, lang)} ${counts[e]}`).join(", ");

  return (
    <div className="radar-layout">
      <svg className="radar-svg" viewBox="0 0 200 200" role="img" aria-label={label}>
        <defs>
          <radialGradient id="radarFill" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#22B8F0" stopOpacity="0.14" />
          </radialGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <polygon key={f} className="radar-grid" points={polygon(ORDER.map(() => R * f))} />
        ))}
        {ORDER.map((_, i) => {
          const [x, y] = point(i, R);
          return <line key={i} className="radar-grid" x1={C} y1={C} x2={x} y2={y} />;
        })}
        <g className="radar-value">
          <polygon
            points={polygon(ORDER.map((e) => Math.max(8, (R * counts[e]) / max)))}
            fill="url(#radarFill)"
          />
          {ORDER.map((e, i) => {
            const [x, y] = point(i, Math.max(8, (R * counts[e]) / max));
            return <circle key={e} data-el={EL_KEY[e]} cx={x} cy={y} r={4.5} />;
          })}
        </g>
        {ORDER.map((e, i) => {
          const [x, y] = point(i, R + 19);
          return (
            <text
              key={e}
              x={x}
              y={y}
              data-el={EL_KEY[e]}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {element(e, lang)}
            </text>
          );
        })}
      </svg>

      <div className="element-bars">
        {dayMaster && (
          <div className="dm-summary" data-el={EL_KEY[dayMaster.element]}>
            <span className="dm-summary-label">Day Master</span>
            <strong>
              <span className="dm-char">{dayMaster.stem}</span> {element(dayMaster.element, lang)}
            </strong>
          </div>
        )}
        <ul className="bar-list">
          {ORDER.map((e) => {
            const n = counts[e];
            const pct = Math.round((n / total) * 100);
            return (
              <li key={e} className="bar-row" data-el={EL_KEY[e]}>
                <div className="bar-meta">
                  <span className="bar-name">
                    <span className="bar-dot" aria-hidden="true" />
                    {element(e, lang)} <em className="bar-hanzi">{e}</em>
                  </span>
                  <span className="bar-num">
                    {n} <small>({pct}%)</small>
                  </span>
                </div>
                <div className="bar-track" aria-hidden="true">
                  <span className="bar-fill" style={{ width: `${Math.max(4, pct)}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
