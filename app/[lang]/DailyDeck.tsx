// Seven day cards: colour to wear and the almanac's dos and don'ts (src/engine/daily.ts, no model).
// A horizontal deck you swipe; cards turn towards you as they reach the middle (CSS scroll-driven animation
// where the browser has it, a flat row elsewhere).
import type { Chart } from "@/engine/chart";
import { dailyGuide } from "@/engine/daily";
import { messages, shortDate, type Lang } from "@/i18n";
import { todayIn } from "@/reading/week";
import { EL_KEY } from "./ElementRadar";

export function DailyDeck({ chart, timeZone, lang }: { chart: Chart; timeZone: string; lang: Lang }) {
  const t = messages(lang);
  const days = dailyGuide(chart, todayIn(timeZone), 7);
  return (
    <section className="daily">
      <h2>{t.dailyTitle}</h2>
      <ol className="deck">
        {days.map((d, i) => (
          <li key={d.date} className="day-card" data-el={EL_KEY[d.wear]} style={{ ["--i" as string]: i }}>
            <p className="muted">{shortDate(d.date, lang)} {d.ganzhi}</p>
            <div className="swatch" aria-hidden="true"><b>{d.wear}</b></div>
            <p className="wear"><span>{t.wear}</span> {t.colors[d.wear]}</p>
            {d.clash && <p className="flag">{t.clashDay}</p>}
            {d.allAvoid ? (
              <p className="flag">{t.allAvoid}</p>
            ) : (
              d.good.length > 0 && (
                <p className="chips"><span>{t.good}</span>{d.good.map((a) => <em key={a}>{t.activities[a]}</em>)}</p>
              )
            )}
            {d.avoid.length > 0 && (
              <p className="chips avoid"><span>{t.avoid}</span>{d.avoid.map((a) => <em key={a}>{t.activities[a]}</em>)}</p>
            )}
          </li>
        ))}
      </ol>
      <p className="muted note">{t.dailyNote}</p>
    </section>
  );
}
