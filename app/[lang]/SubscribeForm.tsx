// Email sign-up under the result. Birth details travel as hidden fields; the browser's time zone is filled in
// by a one-line script (without JavaScript the birth city's zone is used).
import { messages, type Lang } from "@/i18n";
import { subscribe } from "./actions";

const BIRTH_FIELDS = ["date", "time", "unknownTime", "city", "gender"];

export function SubscribeForm({ lang, query }: { lang: Lang; query: Record<string, string | string[] | undefined> }) {
  const t = messages(lang);
  return (
    <form action={subscribe} className="subscribe">
      <h2>{t.subTitle}</h2>
      <input type="hidden" name="lang" value={lang} />
      {BIRTH_FIELDS.map((k) =>
        typeof query[k] === "string" ? <input key={k} type="hidden" name={k} value={query[k] as string} /> : null,
      )}
      <input type="hidden" name="tz" />
      <script
        dangerouslySetInnerHTML={{
          __html: "document.currentScript.previousElementSibling.value=Intl.DateTimeFormat().resolvedOptions().timeZone",
        }}
      />
      <label>
        {t.subEmail}
        <input type="email" name="email" required autoComplete="email" />
      </label>
      <button type="submit">{t.subButton}</button>
      <p className="muted">{t.subPrivacy}</p>
    </form>
  );
}
