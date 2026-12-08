// Weekly reading on the result page. Free: headline, hook, one action. Full (after payment): all of it.
// Locked content is never sent to the browser, so nothing can be read from the page source.
import { messages, shortDate, type Lang } from "@/i18n";
import type { ReadingInput } from "@/reading/signals";
import type { WeeklyReading } from "@/reading/validate";

export function ReadingCard({ reading, input, lang, full }: { reading: WeeklyReading; input: ReadingInput; lang: Lang; full: boolean }) {
  const t = messages(lang);
  const actions = full ? reading.actions : reading.actions.slice(0, 1);
  return (
    <section className="card reading">
      <p className="muted">{t.weekTitle(shortDate(input.week.start, lang), shortDate(input.week.end, lang))}</p>
      <h2>{reading.headline}</h2>
      <p>{reading.hook}</p>
      <ul className="actions">
        {actions.map((a) => (
          <li key={a.category}>
            <span className="tag">{t.categories[a.category]}</span>
            {a.text}
          </li>
        ))}
      </ul>
      {full && reading.calendar.length > 0 && (
        <>
          <h3>{t.calendar}</h3>
          <ul className="calendar">
            {reading.calendar.map((c) => (
              <li key={c.date + c.title}>
                <b>{shortDate(c.date, lang)}</b> {c.title}
              </li>
            ))}
          </ul>
        </>
      )}
      {!full && (
        <div className="locked">
          <p className="muted">{t.lockedTitle}</p>
          <ul>
            {t.lockedItems.map((x) => <li key={x}>{x}</li>)}
          </ul>
          <button type="button" disabled>{t.unlock}</button>
        </div>
      )}
    </section>
  );
}
