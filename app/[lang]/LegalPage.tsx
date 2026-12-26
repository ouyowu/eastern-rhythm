// Privacy policy and terms. Rendered per request so OPERATOR_NAME etc. come from the deployment's environment
// (a missing one fails loudly in production instead of publishing a placeholder).
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { config } from "@/config";
import { isLang, messages } from "@/i18n";
import { legalDoc, type LegalKind } from "@/legal/content";
import { SITE_NAME, pageMeta } from "@/seo";

const DESCRIPTION: Record<LegalKind, Record<"zh-Hant" | "en", string>> = {
  privacy: {
    en: "What Eastern Rhythm does with birth details and email addresses: what is stored, for how long, who else receives it, and how to have it deleted.",
    "zh-Hant": "Eastern Rhythm 如何處理出生資料和電子郵件：保存什麼、保存多久、誰會接觸到，以及如何刪除。",
  },
  terms: {
    en: "Terms for using Eastern Rhythm: who may use it, entertainment and self-reflection only, price, acceptable use, liability and governing law.",
    "zh-Hant": "Eastern Rhythm 使用條款：使用資格、僅供娛樂與自我反思、費用、使用規範、責任限制與準據法。",
  },
};

export async function legalMetadata(kind: LegalKind, params: Promise<{ lang: string }>) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  // The title does not depend on the operator details, so no environment is needed here.
  const doc = legalDoc(kind, lang, { operator: "", contact: "", law: "" });
  return pageMeta(`${doc.title} — ${SITE_NAME}`, DESCRIPTION[kind][lang], `/${lang}/${kind}`);
}

export async function LegalPage({ kind, params }: { kind: LegalKind; params: Promise<{ lang: string }> }) {
  await connection();
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const doc = legalDoc(kind, lang, config.legal());
  return (
    <main className="page-shell narrow">
      <div className="back-nav">
        <Link href={`/${lang}`} className="back-link">
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
          <span>{messages(lang).home}</span>
        </Link>
      </div>
      <article className="surface-card legal-card">
        <h1>{doc.title}</h1>
        <p className="muted-note">{doc.updated}</p>
        {doc.sections.map((s) => (
          <section key={s.h} className="legal-section">
            <h2>{s.h}</h2>
            {s.p.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
        ))}
      </article>
    </main>
  );
}
