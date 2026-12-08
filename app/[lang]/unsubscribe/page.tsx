import { notFound } from "next/navigation";
import { isLang } from "@/i18n";
import { unsubscribe } from "../actions";
import { TokenPage } from "../TokenPage";

export default async function Page({ params, searchParams }: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ token?: string; done?: string; invalid?: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <TokenPage lang={lang} kind="unsub" action={unsubscribe} query={await searchParams} />;
}
