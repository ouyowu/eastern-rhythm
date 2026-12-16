// Server-rendered GET form + deterministic BaZi chart; the weekly reading streams in via <Suspense>.
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { buildChart, type Chart, type Element } from "@/engine/chart";
import { CITIES } from "@/engine/cities";
import { parseBirth } from "@/birth";
import type { StoredBirth } from "@/subscribe/store";
import { getReader } from "@/reading/provider";
import { todayIn } from "@/reading/week";
import { cityName, element, isLang, messages, pinyin, tenGod, type Messages } from "@/i18n";
import { EL_KEY, ORDER, ElementRadar } from "./ElementRadar";
import { Ring } from "./Ring";
import type { RingToken } from "./Ring3D";
import { BirthForm } from "./BirthForm";
import { FourPillars, type PillarView } from "./FourPillars";
import { LuckDial, type LuckItem } from "./LuckDial";
import { DailyDeck } from "./DailyDeck";
import { WeeklyReading } from "./WeeklyReading";
import { SubscribeForm } from "./SubscribeForm";

type Params = Record<string, string | string[] | undefined>;

function compute(params: Params, t: Messages): { chart?: Chart; birth?: StoredBirth; error?: string } {
  if (!params.date) return {};
  const r = parseBirth(params);
  if ("error" in r) return { error: t[r.error] };
  return { chart: buildChart(r.birth), birth: r.birth };
}

const STEM_ELEMENT: Record<string, Element> = {
  甲: "木", 乙: "木",
  丙: "火", 丁: "火",
  戊: "土", 己: "土",
  庚: "金", 辛: "金",
  壬: "水", 癸: "水",
};

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Params>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const query = await searchParams;
  const t = messages(lang);
  const { chart, birth, error } = compute(query, t);

  const reader = getReader("page");
  const v = (k: string) => (typeof query[k] === "string" ? (query[k] as string) : undefined);

  // Build 3D Ring tokens: 5 elements on home; chart characters on result (never hour if unknown!)
  const ringTokens: RingToken[] = chart
    ? (["year", "month", "day", "hour"] as const).flatMap((k) => {
        const p = chart.pillars[k];
        if (!p) return [];
        return [
          {
            ch: p.stem,
            elKey: EL_KEY[p.stemElement] as RingToken["elKey"],
            elName: element(p.stemElement, lang),
            sublabel: `${t.pillars[k]}`,
          },
          {
            ch: p.branch,
            elKey: EL_KEY[p.branchElement] as RingToken["elKey"],
            elName: element(p.branchElement, lang),
            sublabel: `${t.pillars[k]}`,
          },
        ];
      })
    : ORDER.map((e) => ({
        ch: e,
        elKey: EL_KEY[e] as RingToken["elKey"],
        elName: element(e, lang),
      }));

  // Build pillar views (strictly omit hour pillar when birth time is unknown)
  const pillarViews: PillarView[] = chart
    ? (["year", "month", "day", "hour"] as const)
        .filter((k) => chart.pillars[k] !== null)
        .map((k) => {
          const p = chart.pillars[k]!;
          return {
            key: k,
            label: t.pillars[k],
            stem: p.stem,
            branch: p.branch,
            stemElKey: EL_KEY[p.stemElement],
            branchElKey: EL_KEY[p.branchElement],
            stemElName: element(p.stemElement, lang),
            branchElName: element(p.branchElement, lang),
            pinyin: pinyin(p.ganzhi),
            role: k === "day" ? t.dayMasterTag : p.stemTenGod ? tenGod(p.stemTenGod, lang) : "",
            isDayMaster: k === "day",
          };
        })
    : [];

  const luckItems: LuckItem[] = chart
    ? chart.luckPillars.map((l) => {
        const stemEl = STEM_ELEMENT[l.ganzhi[0]] ?? "土";
        return {
          ganzhi: l.ganzhi,
          pinyin: pinyin(l.ganzhi),
          startAge: l.startAge,
          startYear: l.startYear,
          stemElKey: EL_KEY[stemEl],
          stemElName: element(stemEl, lang),
        };
      })
    : [];

  const solarNote = chart
    ? `${
        chart.meta.trueSolarTime
          ? t.trueSolar(chart.meta.trueSolarTime, chart.meta.solarCorrectionMinutes!)
          : t.noHour
      }${chart.meta.ambiguous.length > 0 ? t.ambiguous : ""}`
    : "";

  const currentYear = birth ? todayIn(birth.timeZone).year : new Date().getFullYear();

  return (
    <main className="page-shell" data-dm={chart ? EL_KEY[chart.dayMaster.element] : undefined}>
      <section className={`hero-grid ${chart ? "is-result" : "is-home"}`}>
        <div className="hero-copy">
          <p className="eyebrow">Eastern five-element rhythm</p>
          <h1>{t.title}</h1>
          <p className="hero-sub">{t.trust}</p>

          <div className="surface-card form-card">
            <BirthForm
              cities={CITIES.map((c) => ({ id: c.id, label: cityName(c, lang) }))}
              defaults={{
                date: v("date"),
                time: v("time"),
                unknownTime: v("unknownTime") === "on",
                city: v("city") ?? "singapore",
                gender: v("gender") === "male" ? "male" : "female",
              }}
              labels={{
                birthDate: t.birthDate,
                birthTime: t.birthTime,
                unknownTime: t.unknownTime,
                birthPlace: t.birthPlace,
                gender: t.gender,
                female: t.female,
                male: t.male,
                submit: t.submit,
              }}
            />
          </div>
        </div>

        <div className="hero-visual">
          <Ring items={ringTokens} />
        </div>
      </section>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      {chart && (
        <div className="results-stack">
          <FourPillars pillars={pillarViews} solarNote={solarNote} />

          <div className="analytics-grid">
            <section className="surface-card">
              <div className="section-head compact">
                <div>
                  <p className="eyebrow">Elemental balance</p>
                  <h2>Five elements</h2>
                </div>
              </div>
              <ElementRadar
                counts={chart.fiveElementCounts}
                lang={lang}
                dayMaster={chart.dayMaster}
              />
            </section>

            <section className="surface-card">
              <div className="section-head compact">
                <div>
                  <p className="eyebrow">Timing dial</p>
                  <h2>10-year energy cycles</h2>
                </div>
              </div>
              <LuckDial
                items={luckItems}
                approxNote={chart.luckPillarsApproximate ? t.luckApprox.trim() : undefined}
                currentYear={currentYear}
              />
            </section>
          </div>

          <DailyDeck chart={chart} timeZone={birth!.timeZone} lang={lang} />

          {reader ? (
            <Suspense
              fallback={
                <section className="surface-card status-card">
                  <p className="muted-note">{t.readingLoading}</p>
                </section>
              }
            >
              <WeeklyReading chart={chart} timeZone={birth!.timeZone} lang={lang} reader={reader} />
            </Suspense>
          ) : (
            <section className="surface-card status-card">
              <p className="eyebrow">Weekly guidance</p>
              <p className="muted-note">{t.readingPending}</p>
            </section>
          )}

          <SubscribeForm lang={lang} query={query} />
        </div>
      )}

      <p className="disclaimer">{t.disclaimer}</p>
    </main>
  );
}
