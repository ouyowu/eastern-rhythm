// Weekly reading on the result page. Free: headline, hook, one action. Full (after payment): all of it.
// Locked content is never sent to the browser, so nothing can be read from the page source.
import { Lock, Sparkles, CalendarCheck2 } from "lucide-react";
import { messages, shortDate, type Lang } from "@/i18n";
import type { ReadingInput } from "@/reading/signals";
import type { WeeklyReading } from "@/reading/validate";

export function ReadingCard({
  reading,
  input,
  lang,
  full,
}: {
  reading: WeeklyReading;
  input: ReadingInput;
  lang: Lang;
  full: boolean;
}) {
  const t = messages(lang);
  const actions = full ? reading.actions : reading.actions.slice(0, 1);

  return (
    <section className="glass-card reading-section">
      <div className="reading-head">
        <span className="eyebrow">
          <Sparkles size={13} aria-hidden="true" />
          {t.weekTitle(shortDate(input.week.start, lang), shortDate(input.week.end, lang))}
        </span>
        <h2>{reading.headline}</h2>
        <p className="reading-hook">{reading.hook}</p>
      </div>

      <ul className="action-cards">
        {actions.map((a) => (
          <li key={a.category} className="action-card">
            <span className="category-pill">{t.categories[a.category]}</span>
            <p>{a.text}</p>
          </li>
        ))}
      </ul>

      {full && reading.calendar.length > 0 && (
        <div className="calendar-block">
          <h3>
            <CalendarCheck2 size={16} aria-hidden="true" />
            {t.calendar}
          </h3>
          <ul className="calendar-list">
            {reading.calendar.map((c) => (
              <li key={c.date + c.title}>
                <b>{shortDate(c.date, lang)}</b>
                <span>{c.title}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!full && (
        <div className="locked-box">
          <div className="locked-head">
            <Lock size={15} aria-hidden="true" />
            <span>{t.lockedTitle}</span>
          </div>
          <ul className="locked-list">
            {t.lockedItems.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <button type="button" className="locked-btn" disabled>
            {t.unlock}
          </button>
        </div>
      )}
    </section>
  );
}
