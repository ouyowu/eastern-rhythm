// The week in colour: seven fabric strips, one per day — colour to wear and the almanac's dos and don'ts
// (src/engine/daily.ts, no model).
import type { Chart } from "@/engine/chart";
import { dailyGuide } from "@/engine/daily";
import { messages, shortDate, type Lang } from "@/i18n";
import { todayIn } from "@/reading/week";
import { EL_KEY } from "./ElementRadar";

export function DailyDeck({ chart, timeZone, lang }: { chart: Chart; timeZone: string; lang: Lang }) {
  const t = messages(lang);
  const days = dailyGuide(chart, todayIn(timeZone), 7);

  return (
    <section className="spread">
      <header className="spread-head">
        <p className="kicker">The week in colour</p>
        <h2>{t.dailyTitle}</h2>
      </header>

      <ol className="strips">
        {days.map((d, i) => (
          <li key={d.date} className="strip" data-wear={EL_KEY[d.wear]} style={{ animationDelay: `${i * 70}ms` }}>
            <div className="strip-top">
              <span className="strip-date">{shortDate(d.date, lang)}</span>
              <span className="strip-gz">{d.ganzhi}</span>
            </div>
            <div className="strip-body">
              <strong>
                {t.wear} {t.colors[d.wear]}
              </strong>
              {d.clash && <span className="flag">{t.clashDay}</span>}
              {d.allAvoid ? (
                <span>{t.allAvoid}</span>
              ) : (
                d.good.length > 0 && (
                  <span>
                    <i className="mini-seal yi" aria-label={t.good}>
                      宜
                    </i>
                    {d.good.map((a) => t.activities[a]).join(", ")}
                  </span>
                )
              )}
              {d.avoid.length > 0 && (
                <span>
                  <i className="mini-seal ji" aria-label={t.avoid}>
                    忌
                  </i>
                  {d.avoid.map((a) => t.activities[a]).join(", ")}
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>
      <p className="muted-note">{t.dailyNote}</p>
    </section>
  );
}
