// Confirm and unsubscribe links open a page with a button: mail scanners that follow links must not
// change anything, so the change happens only on the POST.
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { messages, type Lang } from "@/i18n";

type Kind = "confirm" | "unsub";

export function TokenPage({
  lang,
  kind,
  action,
  query,
}: {
  lang: Lang;
  kind: Kind;
  action: (f: FormData) => Promise<void>;
  query: { token?: string; done?: string; invalid?: string };
}) {
  const t = messages(lang);
  const done = kind === "confirm" ? t.confirmDone : t.unsubDone;
  return (
    <main className="page-shell narrow">
      <div className="back-nav">
        <Link href={`/${lang}`} className="back-link">
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
          <span>{t.home}</span>
        </Link>
      </div>
      <section className="surface-card token-card">
        <h1>{kind === "confirm" ? t.confirmTitle : t.unsubTitle}</h1>
        {query.done ? (
          <p className="token-msg">{done}</p>
        ) : query.invalid || !query.token ? (
          <p className="token-msg">{t.linkInvalid}</p>
        ) : (
          <form action={action} className="token-form">
            <input type="hidden" name="lang" value={lang} />
            <input type="hidden" name="token" value={query.token} />
            <button type="submit" className="cta-button">
              {kind === "confirm" ? t.confirmButton : t.unsubButton}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
