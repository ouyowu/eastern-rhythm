// Seven day cards: colour to wear and the almanac's dos and don'ts (src/engine/daily.ts, no model).
import type { Chart } from "@/engine/chart";
import { dailyGuide } from "@/engine/daily";
import { element, messages, shortDate, type Lang } from "@/i18n";
import { todayIn } from "@/reading/week";
import { EL_KEY } from "./ElementRadar";
import { DailyDeckClient, type DailyCardItem } from "./DailyDeckClient";

export function DailyDeck({ chart, timeZone, lang }: { chart: Chart; timeZone: string; lang: Lang }) {
  const t = messages(lang);
  const days = dailyGuide(chart, todayIn(timeZone), 7);

  const items: DailyCardItem[] = days.map((d) => ({
    date: d.date,
    dateLabel: shortDate(d.date, lang),
    ganzhi: d.ganzhi,
    wearHanzi: d.wear,
    wearElKey: EL_KEY[d.wear],
    wearElName: element(d.wear, lang),
    wearColors: t.colors[d.wear],
    good: d.good.map((a) => t.activities[a]),
    avoid: d.avoid.map((a) => t.activities[a]),
    clash: d.clash,
    allAvoid: d.allAvoid,
  }));

  return (
    <DailyDeckClient
      title={t.dailyTitle}
      note={t.dailyNote}
      labels={{
        wear: t.wear,
        good: t.good,
        avoid: t.avoid,
        clashDay: t.clashDay,
        allAvoid: t.allAvoid,
      }}
      days={items}
    />
  );
}
