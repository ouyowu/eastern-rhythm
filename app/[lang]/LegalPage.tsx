// Privacy policy and terms. Rendered per request so OPERATOR_NAME etc. come from the deployment's environment
// (a missing one fails loudly in production instead of publishing a placeholder).
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { config } from "@/config";
import { isLang, messages } from "@/i18n";
import { legalDoc, type LegalKind } from "@/legal/content";

export async function LegalPage({ kind, params }: { kind: LegalKind; params: Promise<{ lang: string }> }) {
  await connection();
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const doc = legalDoc(kind, lang, config.legal());
  return (
    <main className="legal">
      <nav className="lang"><Link href={`/${lang}`}>{messages(lang).home}</Link></nav>
      <h1>{doc.title}</h1>
      <p className="muted">{doc.updated}</p>
      {doc.sections.map((s) => (
        <section key={s.h}>
          <h2>{s.h}</h2>
          {s.p.map((p) => <p key={p}>{p}</p>)}
        </section>
      ))}
    </main>
  );
}
