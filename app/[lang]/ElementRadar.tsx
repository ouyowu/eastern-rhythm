// Five-element counts as one proportional colour bar (like a magazine colour story) plus the exact counts.
// Order follows the generating cycle 木 → 火 → 土 → 金 → 水.
import type { Element } from "@/engine/chart";
import { element, type Lang } from "@/i18n";

export const ORDER: Element[] = ["木", "火", "土", "金", "水"];
// CSS hook for each element's colours (globals.css, [data-el=...]).
export const EL_KEY: Record<Element, string> = { 木: "wood", 火: "fire", 土: "earth", 金: "metal", 水: "water" };

export function ElementRadar({
  counts,
  lang,
}: {
  counts: Record<Element, number>;
  lang: Lang;
  dayMaster?: { stem: string; element: Element };
}) {
  const total = Math.max(1, ORDER.reduce((sum, e) => sum + counts[e], 0));
  const label = ORDER.map((e) => `${element(e, lang)} ${counts[e]}`).join(", ");

  return (
    <div className="elements">
      <div className="mix" role="img" aria-label={label}>
        {ORDER.filter((e) => counts[e] > 0).map((e, i) => (
          <span
            key={e}
            data-wear={EL_KEY[e]}
            style={{ flexGrow: counts[e], animationDelay: `${i * 80}ms` }}
          >
            {element(e, lang)} {counts[e]}
          </span>
        ))}
      </div>
      <ul className="element-list">
        {ORDER.map((e) => (
          <li key={e} className={counts[e] === 0 ? "is-absent" : undefined}>
            <b className="han" data-el={EL_KEY[e]}>
              {e}
            </b>
            <span>{element(e, lang)}</span>
            <span className="num">
              {counts[e]} / {total}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
