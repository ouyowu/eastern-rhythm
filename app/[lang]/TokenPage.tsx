// Confirm and unsubscribe links open a page with a button: mail scanners that follow links must not
// change anything, so the change happens only on the POST.
import { messages, type Lang } from "@/i18n";

type Kind = "confirm" | "unsub";

export function TokenPage({ lang, kind, action, query }: {
  lang: Lang;
  kind: Kind;
  action: (f: FormData) => Promise<void>;
  query: { token?: string; done?: string; invalid?: string };
}) {
  const t = messages(lang);
  const done = kind === "confirm" ? t.confirmDone : t.unsubDone;
  return (
    <main>
      <h1>{kind === "confirm" ? t.confirmTitle : t.unsubTitle}</h1>
      {query.done ? (
        <p className="card">{done}</p>
      ) : query.invalid || !query.token ? (
        <p className="card">{t.linkInvalid}</p>
      ) : (
        <form action={action}>
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="token" value={query.token} />
          <button type="submit">{kind === "confirm" ? t.confirmButton : t.unsubButton}</button>
        </form>
      )}
    </main>
  );
}
