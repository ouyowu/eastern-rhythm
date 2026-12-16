import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { isLang, messages } from "@/i18n";

export default async function Subscribed({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { error } = await searchParams;
  const t = messages(lang);
  const msg =
    error === "agree"
      ? t.subAgreeMissing
      : error === "email"
        ? t.subBadEmail
        : error === "send"
          ? t.subFailed
          : t.subCheckInbox;

  return (
    <main className="page-shell narrow">
      <div className="back-nav">
        <Link href={`/${lang}`} className="back-link">
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
          <span>{t.home}</span>
        </Link>
      </div>
      <section className="surface-card token-card">
        <p className="eyebrow">Subscription</p>
        <p className="token-msg">{msg}</p>
      </section>
    </main>
  );
}
