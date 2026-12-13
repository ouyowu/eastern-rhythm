// Email sign-up under the result. Birth details travel as hidden fields; the browser's time zone is filled in
// by a one-line script (without JavaScript the birth city's zone is used).
import Link from "next/link";
import { Mail, ArrowRight } from "lucide-react";
import { messages, type Lang } from "@/i18n";
import { subscribe } from "./actions";

const BIRTH_FIELDS = ["date", "time", "unknownTime", "city", "gender"];

export function SubscribeForm({
  lang,
  query,
}: {
  lang: Lang;
  query: Record<string, string | string[] | undefined>;
}) {
  const t = messages(lang);
  return (
    <form action={subscribe} className="glass-card subscribe-card">
      <div className="subscribe-head">
        <span className="eyebrow">
          <Mail size={13} aria-hidden="true" />
          WEEKLY &amp; DAILY RITUAL
        </span>
        <h2>{t.subTitle}</h2>
      </div>

      <input type="hidden" name="lang" value={lang} />
      {BIRTH_FIELDS.map((k) =>
        typeof query[k] === "string" ? (
          <input key={k} type="hidden" name={k} value={query[k] as string} />
        ) : null,
      )}
      <input type="hidden" name="tz" />
      <script
        dangerouslySetInnerHTML={{
          __html:
            "document.currentScript.previousElementSibling.value=Intl.DateTimeFormat().resolvedOptions().timeZone",
        }}
      />

      <label className="field">
        <span className="field-label">{t.subEmail}</span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="field-input"
        />
      </label>

      <div className="subscribe-checks">
        <label className="check-row">
          <input type="checkbox" name="daily" />
          <span>{t.subDaily}</span>
        </label>

        <label className="check-row">
          <input type="checkbox" name="agree" required />
          <span>
            {t.subAgree[0]}
            <Link href={`/${lang}/privacy`}>{t.subAgree[1]}</Link>
            {t.subAgree[2]}
            <Link href={`/${lang}/terms`}>{t.subAgree[3]}</Link>
          </span>
        </label>
      </div>

      <button type="submit" className="cta-button">
        <span>{t.subButton}</span>
        <ArrowRight size={16} aria-hidden="true" />
      </button>
      <p className="muted-note">{t.subPrivacy}</p>
    </form>
  );
}
