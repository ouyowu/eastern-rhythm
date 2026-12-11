"use server";
// Form actions for subscribing, confirming and unsubscribing. Responses never reveal whether an address
// is already subscribed.
import { redirect } from "next/navigation";
import { z } from "zod";
import { parseBirth } from "@/birth";
import { config } from "@/config";
import { getSql } from "@/db";
import { renderConfirmEmail } from "@/email/confirm";
import { resendSender } from "@/email/send";
import { isLang, type Lang } from "@/i18n";
import { confirmSubscription, deleteSubscription, requestSubscription } from "@/subscribe/store";

const langOf = (f: FormData): Lang => {
  const l = String(f.get("lang"));
  return isLang(l) ? l : "en";
};

const validTimeZone = (tz: string) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

export async function subscribe(form: FormData) {
  const lang = langOf(form);
  const fields = Object.fromEntries(form);
  const email = z.email().safeParse(String(fields.email ?? "").trim());
  const parsed = parseBirth(fields);
  if (fields.agree !== "on") redirect(`/${lang}/subscribed?error=agree`);
  if (!email.success || "error" in parsed) redirect(`/${lang}/subscribed?error=email`);

  const tz = String(fields.tz ?? "");
  const token = await requestSubscription(getSql(), {
    email: email.data,
    lang,
    timeZone: validTimeZone(tz) ? tz : parsed.birth.timeZone,
    birth: parsed.birth,
    daily: fields.daily === "on",
  });
  if (token) {
    try {
      const mail = renderConfirmEmail({
        lang,
        confirmUrl: `${config.siteUrl()}/${lang}/confirm?token=${token}`,
        postalAddress: config.postalAddress(),
      });
      await resendSender(config.resendApiKey(), config.emailFrom())({ to: email.data, ...mail });
    } catch (e) {
      console.error("confirmation email failed", e);
      redirect(`/${lang}/subscribed?error=send`);
    }
  }
  redirect(`/${lang}/subscribed`);
}

export async function confirm(form: FormData) {
  const lang = langOf(form);
  const ok = await confirmSubscription(getSql(), String(form.get("token")));
  redirect(`/${lang}/confirm?${ok ? "done=1" : "invalid=1"}`);
}

export async function unsubscribe(form: FormData) {
  const lang = langOf(form);
  const ok = await deleteSubscription(getSql(), String(form.get("token")));
  redirect(`/${lang}/unsubscribe?${ok ? "done=1" : "invalid=1"}`);
}
