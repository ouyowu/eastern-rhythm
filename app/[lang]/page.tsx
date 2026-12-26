// Server-rendered GET form + deterministic BaZi chart; the weekly reading streams in via <Suspense>.
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LunarUtil } from "lunar-javascript";
import { buildChart, type Chart, type Element } from "@/engine/chart";
import { CITIES } from "@/engine/cities";
import { dailyGuide, dayPillar } from "@/engine/daily";
import { DAY_MASTER_PROFILES, TEN_GOD_THEME, wearExplanation } from "@/engine/archetype";
import { annualOutlook } from "@/engine/annual";
import { parseBirth } from "@/birth";
import { SITE, SITE_NAME, pageMeta } from "@/seo";
import type { StoredBirth } from "@/subscribe/store";
import { getReader } from "@/reading/provider";
import { todayIn } from "@/reading/week";
import { cityName, element, isLang, messages, pinyin, shortDate, tenGod, type Messages } from "@/i18n";
import { EL_KEY, ORDER, ElementRadar } from "./ElementRadar";
import { BirthForm } from "./BirthForm";
import { HomePreview } from "./HomePreview";
import { TodaySpotlight } from "./TodaySpotlight";
import { DayMasterBlueprint } from "./DayMasterBlueprint";
import { FourPillars, type PillarView } from "./FourPillars";
import { LuckDial, type LuckItem } from "./LuckDial";
import { AnnualTimeline, type AnnualViewItem } from "./AnnualTimeline";
import { DailyDeck } from "./DailyDeck";
import { DateFinder, type FinderDay } from "./DateFinder";
import { WeeklyReading } from "./WeeklyReading";
import { SubscribeForm } from "./SubscribeForm";

type Params = Record<string, string | string[] | undefined>;

// Result pages share the home page's path and differ only in the query string, so the canonical is the home page.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return pageMeta(
    "Eastern Rhythm — Decode Your Five-Element Energy & Daily Timing",
    "Astronomical true solar time BaZi chart, Five-Element balance, 10-year energy cycles, and daily wear color & timing ritual.",
    `/${isLang(lang) ? lang : "en"}`,
  );
}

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

const HOME_JSON_LD = [
  { "@context": "https://schema.org", "@type": "Organization", name: SITE_NAME, url: `${SITE}/en` },
  { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: `${SITE}/en`, inLanguage: "en" },
];

// Home page cover date: the form's default city.
const HOME_TZ = CITIES.find((c) => c.id === "singapore")!.timeZone;

const INTERACTION_TAG: Record<"冲" | "六合" | "五合", string> = {
  冲: "Clash",
  六合: "Branch harmony",
  五合: "Stem harmony",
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
        const stem = l.ganzhi[0];
        const stemEl = STEM_ELEMENT[stem] ?? "土";
        const tg = LunarUtil.SHI_SHEN[chart.dayMaster.stem + stem] ?? "";
        return {
          ganzhi: l.ganzhi,
          pinyin: pinyin(l.ganzhi),
          startAge: l.startAge,
          startYear: l.startYear,
          stemElKey: EL_KEY[stemEl],
          stemElName: element(stemEl, lang),
          theme: TEN_GOD_THEME[tg],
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

  const today = birth ? todayIn(birth.timeZone) : undefined;
  const currentYear = today ? today.year : new Date().getFullYear();

  // Compute 30-day deterministic daily guide (feeds TodaySpotlight + 30-day DateFinder)
  const days30 = chart && today ? dailyGuide(chart, today, 30) : [];
  const todayGuide = days30[0];
  const dmProfile = chart ? DAY_MASTER_PROFILES[chart.dayMaster.stem] : undefined;

  const finderDays: FinderDay[] = days30.map((d) => ({
    date: d.date,
    dateLabel: shortDate(d.date, lang),
    ganzhi: d.ganzhi,
    wearElKey: EL_KEY[d.wear],
    wearColors: t.colors[d.wear],
    goodKeys: d.good,
    avoidKeys: d.avoid,
    clash: d.clash,
    allAvoid: d.allAvoid,
  }));

  // Compute 10-year annual turning points (2026–2035)
  const annualItems: AnnualViewItem[] = chart
    ? annualOutlook(chart, currentYear, 10).map((a) => ({
        year: a.year,
        ganzhi: a.ganzhi,
        pinyin: pinyin(a.ganzhi),
        stemElKey: EL_KEY[a.stemElement],
        stemElName: element(a.stemElement, lang),
        theme: a.theme,
        kind: a.kind,
        summary: a.summary,
        tags: a.interactions.map(
          (ix) => `${INTERACTION_TAG[ix.type]} · ${t.pillars[ix.pillar]} (${ix.yearChar}–${ix.natalChar})`,
        ),
      }))
    : [];

  // Cover: the day's 干支 colours the home page (Singapore, the form's default city); on a result, the day master.
  const coverDay = dayPillar(today ?? todayIn(HOME_TZ));
  const coverEl = chart ? chart.dayMaster.element : coverDay.element;
  const titleParts = t.title.match(/^(.*?)( in \d.*)$/);
  const cityLabel = birth ? cityName(CITIES.find((c) => c.id === birth.cityId)!, lang) : "";

  const form = (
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
  );

  return (
    <main className="page-shell" data-dm={chart ? EL_KEY[chart.dayMaster.element] : undefined}>
      {chart ? null : <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD) }} />}
      <section className={`cover ${chart ? "is-result" : "is-home"}`} data-el={EL_KEY[coverEl]}>
        <p className="cover-plate" aria-hidden="true">Eastern Rhythm</p>
        <p className="cover-issue">
          {chart && birth ? (
            <>
              <span>
                {birth.date.year}-{String(birth.date.month).padStart(2, "0")}-{String(birth.date.day).padStart(2, "0")} ·{" "}
                {cityLabel}
              </span>
              <span>
                {t.dayMaster} {chart.dayMaster.stem} · {element(chart.dayMaster.element, lang)}
              </span>
            </>
          ) : (
            <>
              <span>{t.coverDay(coverDay.ganzhi, element(coverDay.element, lang))}</span>
              <span>True solar time</span>
            </>
          )}
        </p>
        <div className="cover-giant" aria-hidden="true">
          {chart ? chart.dayMaster.stem : coverDay.ganzhi}
        </div>

        <div className="cover-lines">
          {chart && dmProfile ? (
            <>
              <div>
                <h1>{dmProfile.archetype}</h1>
                <p className="cover-dek">{dmProfile.tagline}</p>
              </div>
              {todayGuide && (
                <p className="cover-aside">
                  {t.todayWear(shortDate(todayGuide.date, lang), t.colors[todayGuide.wear])}
                </p>
              )}
            </>
          ) : (
            <>
              <div>
                <h1>
                  {titleParts ? (
                    <>
                      {titleParts[1]}
                      <em>{titleParts[2]}</em>
                    </>
                  ) : (
                    t.title
                  )}
                </h1>
                <p className="cover-dek">{t.trust}</p>
              </div>
              <div className="cover-insert">
                <p className="insert-title">{t.insertTitle}</p>
                {error && (
                  <p className="error-banner" role="alert">
                    {error}
                  </p>
                )}
                {form}
              </div>
            </>
          )}
        </div>
      </section>

      {chart && days30.length > 0 && (
        <div className="ticker" aria-hidden="true">
          <div className="ticker-track">
            {[0, 1].map((copy) =>
              days30.slice(0, 7).map((d) => (
                <span key={`${copy}-${d.date}`} data-el={EL_KEY[d.wear]}>
                  <i className="ticker-dot" />
                  {shortDate(d.date, lang)} — {t.colors[d.wear]}
                </span>
              )),
            )}
          </div>
        </div>
      )}

      {!chart && !error && <HomePreview />}

      {chart && (
        <div className="results-stack">
          {todayGuide && (
            <TodaySpotlight
              dateLabel={shortDate(todayGuide.date, lang)}
              ganzhi={todayGuide.ganzhi}
              wearElKey={EL_KEY[todayGuide.wear]}
              wearElName={element(todayGuide.wear, lang)}
              wearColors={t.colors[todayGuide.wear]}
              why={wearExplanation(
                todayGuide.relation,
                element(todayGuide.wear, lang),
                element(todayGuide.dayElement, lang),
              )}
              good={todayGuide.good.map((a) => t.activities[a])}
              avoid={todayGuide.avoid.map((a) => t.activities[a])}
              clash={todayGuide.clash}
              allAvoid={todayGuide.allAvoid}
              labels={{
                good: t.good,
                avoid: t.avoid,
                clashDay: t.clashDay,
                allAvoid: t.allAvoid,
              }}
            />
          )}

          {dmProfile && (
            <DayMasterBlueprint
              profile={dmProfile}
              elKey={EL_KEY[chart.dayMaster.element]}
              elName={element(chart.dayMaster.element, lang)}
            />
          )}

          <FourPillars pillars={pillarViews} solarNote={solarNote} />

          <DailyDeck chart={chart} timeZone={birth!.timeZone} lang={lang} />

          <section className="spread">
            <header className="spread-head">
              <h2>Five elements</h2>
            </header>
            <ElementRadar counts={chart.fiveElementCounts} lang={lang} dayMaster={chart.dayMaster} />
          </section>

          <section className="spread">
            <header className="spread-head">
              <h2>10-year energy cycles</h2>
            </header>
            <LuckDial
              items={luckItems}
              approxNote={chart.luckPillarsApproximate ? t.luckApprox.trim() : undefined}
              currentYear={currentYear}
            />
          </section>

          <AnnualTimeline items={annualItems} />

          <DateFinder days={finderDays} />

          {reader ? (
            <Suspense
              fallback={
                <section className="spread status-card">
                  <p className="muted-note">{t.readingLoading}</p>
                </section>
              }
            >
              <WeeklyReading chart={chart} timeZone={birth!.timeZone} lang={lang} reader={reader} />
            </Suspense>
          ) : (
            <section className="spread status-card">
              <header className="spread-head">
                <h2>Weekly guidance</h2>
              </header>
              <p className="muted-note">{t.readingPending}</p>
            </section>
          )}

          <SubscribeForm lang={lang} query={query} />

          <details className="spread edit-details">
            <summary>{t.editDetails}</summary>
            <div className="cover-insert">{form}</div>
          </details>
        </div>
      )}

      <p className="disclaimer">{t.disclaimer}</p>
    </main>
  );
}
