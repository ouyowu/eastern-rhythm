// Development only: the result card (free and full) and the Monday email, filled with the sample reading.
import { notFound } from "next/navigation";
import { buildChart } from "@/engine/chart";
import { transitsFor } from "@/engine/transits";
import { renderWeeklyEmail } from "@/email/weekly";
import { isLang } from "@/i18n";
import { SAMPLE_BIRTH, SAMPLE_READINGS, SAMPLE_WEEK_START } from "@/reading/sample";
import { buildReadingInput } from "@/reading/signals";
import { ReadingCard } from "../ReadingCard";

export default async function Preview({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (process.env.NODE_ENV === "production" || !isLang(lang)) notFound();
  const chart = buildChart(SAMPLE_BIRTH);
  const input = buildReadingInput(chart, transitsFor(chart, SAMPLE_WEEK_START, 7), lang, SAMPLE_WEEK_START.year);
  const reading = SAMPLE_READINGS[lang];
  const email = renderWeeklyEmail({
    reading, input, lang,
    webUrl: "https://example.com/reading",
    unsubscribeUrl: "https://example.com/unsubscribe",
    postalAddress: "[postal address]",
  });
  return (
    <main>
      <h1>Preview</h1>
      <h2>Free</h2>
      <ReadingCard reading={reading} input={input} lang={lang} full={false} />
      <h2>Full</h2>
      <ReadingCard reading={reading} input={input} lang={lang} full />
      <h2>Email: {email.subject}</h2>
      <iframe title="email" srcDoc={email.html} style={{ width: "100%", height: 900, border: 0 }} />
      <pre style={{ whiteSpace: "pre-wrap", fontSize: 13 }}>{email.text}</pre>
    </main>
  );
}
