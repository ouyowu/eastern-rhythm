// A plain form (GET) that renders the deterministic chart on the server; the weekly reading streams in after it.
import Link from "next/link";
import { notFound } from "next/navigation";
import { buildChart, type Chart, type Element } from "@/engine/chart";
import { CITIES } from "@/engine/cities";
import { parseBirth } from "@/birth";
import type { StoredBirth } from "@/subscribe/store";
import { SubscribeForm } from "./SubscribeForm";
import { Suspense } from "react";
import { getReader } from "@/reading/provider";
import { WeeklyReading } from "./WeeklyReading";
import { EL_KEY, ElementRadar, ORDER } from "./ElementRadar";
import { cityName, element, isLang, messages, pinyin, tenGod, type Lang, type Messages } from "@/i18n";

type Params = Record<string, string | string[] | undefined>;

function compute(params: Params, t: Messages): { chart?: Chart; birth?: StoredBirth; error?: string } {
  if (!params.date) return {};
  const r = parseBirth(params);
  if ("error" in r) return { error: t[r.error] };
  return { chart: buildChart(r.birth), birth: r.birth };
}

export default async function Page({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<Params> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const query = await searchParams;
  const t = messages(lang);
  const { chart, birth, error } = compute(query, t);

  const reader = getReader("page");
  const v = (k: string) => (typeof query[k] === "string" ? (query[k] as string) : undefined);
  const other: Lang = lang === "en" ? "zh-Hant" : "en";
  const qs = new URLSearchParams(Object.entries(query).filter((e): e is [string, string] => typeof e[1] === "string")).toString();

  return (
    <main>
      <nav className="lang">
        <Link href={`/${other}${qs ? `?${qs}` : ""}`} hrefLang={other}>{t.switchTo}</Link>
      </nav>
      <section className="top">
        <header className="hero">
          <h1>{t.title}</h1>
          <p className="muted">{t.trust}</p>
        </header>
        {/* The five elements as coloured tiles; with a chart, each shows its count and grows with it. */}
        <div className="tiles" aria-hidden="true">
          {ORDER.map((e, i) => (
            <div key={e} className="tile" data-el={EL_KEY[e]} style={{ animationDelay: `${i * 90}ms`, ["--n" as string]: chart ? chart.fiveElementCounts[e] : 1 }}>
              <b>{e}</b>
              <span>{chart ? chart.fiveElementCounts[e] : lang === "en" ? element(e, lang) : ""}</span>
            </div>
          ))}
        </div>
        <div className="formwrap">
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
        </div>
      </section>

      {error && <p className="error">{error}</p>}

      {chart && (
        <section className="card">
          <div className="pillars">
            {(["hour", "day", "month", "year"] as const).map((k, i) => {
              const p = chart.pillars[k];
              return (
                <div key={k} className={k === "day" ? "day" : undefined} data-el={p ? EL_KEY[p.stemElement] : undefined}>
                  <span className="muted">{t.pillars[k]}</span>
                  {/* Each character flips in like a departure board, left to right. */}
                  <b>
                    {[...(p?.ganzhi ?? "??")].map((ch, j) => (
                      <span key={j} className="flap" style={{ animationDelay: `${(i * 2 + j) * 120}ms` }}>{ch}</span>
                    ))}
                  </b>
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
          <ElementRadar counts={chart.fiveElementCounts} lang={lang} />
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

      {chart && (reader ? (
        <Suspense fallback={<p className="muted">{t.readingLoading}</p>}>
          <WeeklyReading chart={chart} timeZone={birth!.timeZone} lang={lang} reader={reader} />
        </Suspense>
      ) : <p className="muted">{t.readingPending}</p>)}

      {chart && <SubscribeForm lang={lang} query={query} />}

      <p className="disclaimer">{t.disclaimer}</p>
    </main>
  );
}
