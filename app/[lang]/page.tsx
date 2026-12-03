// Skeleton: a plain form (GET) that renders the deterministic chart on the server. No LLM, no payment yet.
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { buildChart, type Chart, type Element } from "@/engine/chart";
import { CITIES } from "@/engine/cities";
import { transitsFor } from "@/engine/transits";
import { generateWeeklyReading } from "@/reading/generate";
import { getCallModel } from "@/reading/provider";
import { buildReadingInput, type ReadingInput } from "@/reading/signals";
import type { WeeklyReading } from "@/reading/validate";
import { todayIn } from "@/reading/week";
import { ReadingCard } from "./ReadingCard";
import { cityName, element, isLang, messages, pinyin, tenGod, type Lang, type Messages } from "@/i18n";

const Query = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  unknownTime: z.literal("on").optional(),
  city: z.enum(CITIES.map((c) => c.id) as [string, ...string[]]),
  gender: z.enum(["male", "female"]),
});

type Params = Record<string, string | string[] | undefined>;

function compute(params: Params, t: Messages): { chart?: Chart; timeZone?: string; error?: string } {
  if (!params.date) return {};
  const q = Query.safeParse(params);
  if (!q.success) return { error: t.errInvalid };
  const { date, time, unknownTime, city, gender } = q.data;
  if (!unknownTime && !time) return { error: t.errNoTime };
  const [year, month, day] = date.split("-").map(Number);
  if (year < 1901 || year > 2099) return { error: t.errRange };
  const c = CITIES.find((x) => x.id === city)!;
  const [hour, minute] = (time ?? "12:00").split(":").map(Number);
  return {
    timeZone: c.timeZone,
    chart: buildChart({
      date: { year, month, day },
      time: unknownTime ? null : { hour, minute },
      timeZone: c.timeZone,
      longitude: c.longitude,
      gender,
    }),
  };
}

export default async function Page({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<Params> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const query = await searchParams;
  const t = messages(lang);
  const { chart, timeZone, error } = compute(query, t);

  // Seven days from today. The birth city's time zone stands in for where the user lives now.
  let reading: { reading: WeeklyReading; input: ReadingInput } | null = null;
  const call = getCallModel();
  if (chart && call) {
    const start = todayIn(timeZone!);
    const input = buildReadingInput(chart, transitsFor(chart, start, 7), lang, start.year);
    const result = await generateWeeklyReading(input, call);
    if (result.reading) reading = { reading: result.reading, input };
  }
  const v = (k: string) => (typeof query[k] === "string" ? (query[k] as string) : undefined);
  const other: Lang = lang === "en" ? "zh-Hant" : "en";
  const qs = new URLSearchParams(Object.entries(query).filter((e): e is [string, string] => typeof e[1] === "string")).toString();

  return (
    <main>
      <nav className="lang">
        <Link href={`/${other}${qs ? `?${qs}` : ""}`} hrefLang={other}>{t.switchTo}</Link>
      </nav>
      <h1>{t.title}</h1>
      <p className="muted">{t.trust}</p>

      <form method="get">
        <label>
          {t.birthDate}
          <input type="date" name="date" required defaultValue={v("date")} />
        </label>
        <label>
          {t.birthTime}
          <input type="time" name="time" defaultValue={v("time")} />
        </label>
        <label className="check">
          <input type="checkbox" name="unknownTime" defaultChecked={v("unknownTime") === "on"} />
          {t.unknownTime}
        </label>
        <label>
          {t.birthPlace}
          <select name="city" defaultValue={v("city") ?? (lang === "en" ? "newyork" : "taipei")}>
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>{cityName(c, lang)}</option>
            ))}
          </select>
        </label>
        <label>
          {t.gender}
          <select name="gender" defaultValue={v("gender") ?? "female"}>
            <option value="female">{t.female}</option>
            <option value="male">{t.male}</option>
          </select>
        </label>
        <button type="submit">{t.submit}</button>
      </form>

      {error && <p className="error">{error}</p>}

      {chart && (
        <section className="card">
          <div className="pillars">
            {(["hour", "day", "month", "year"] as const).map((k) => {
              const p = chart.pillars[k];
              return (
                <div key={k}>
                  <span className="muted">{t.pillars[k]}</span>
                  <b>{p?.ganzhi ?? "—"}</b>
                  {lang === "en" && p && <span className="muted">{pinyin(p.ganzhi)}</span>}
                  <span className="muted">{k === "day" ? t.dayMasterTag : p?.stemTenGod ? tenGod(p.stemTenGod, lang) : ""}</span>
                </div>
              );
            })}
          </div>
          <p className="muted">
            {chart.meta.trueSolarTime
              ? t.trueSolar(chart.meta.trueSolarTime, chart.meta.solarCorrectionMinutes!)
              : t.noHour}
            {chart.meta.ambiguous.length > 0 && t.ambiguous}
          </p>
          <p>
            {t.dayMaster} {chart.dayMaster.stem}{lang === "en" ? " " : ""}{element(chart.dayMaster.element, lang)} · {t.fiveElements}
            {Object.entries(chart.fiveElementCounts).map(([el, n]) => `${element(el as Element, lang)} ${n}`).join(" · ")}
          </p>
          <p className="muted">
            {t.luck}{chart.luckPillars.map((l) => `${l.ganzhi} (${t.age(l.startAge)})`).join(" ")}
            {chart.luckPillarsApproximate && t.luckApprox}
          </p>
        </section>
      )}

      {chart && (reading ? <ReadingCard {...reading} lang={lang} full={false} /> : <p className="muted">{t.readingPending}</p>)}

      <p className="disclaimer">{t.disclaimer}</p>
    </main>
  );
}
