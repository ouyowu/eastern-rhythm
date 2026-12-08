import { notFound } from "next/navigation";
import { isLang, messages } from "@/i18n";

export default async function Subscribed({ params, searchParams }: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { error } = await searchParams;
  const t = messages(lang);
  return (
    <main>
      <p className="card">{error === "agree" ? t.subAgreeMissing : error === "email" ? t.subBadEmail : error === "send" ? t.subFailed : t.subCheckInbox}</p>
    </main>
  );
}
