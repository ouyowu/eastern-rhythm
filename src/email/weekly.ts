// Monday email: subject, HTML and plain text for one subscriber. Table layout and inline styles only, because
// mail clients (Gmail, Outlook) drop <style> blocks and modern CSS. Every user-facing string is escaped.
import { messages, shortDate, type Lang } from "@/i18n";
import type { ReadingInput } from "@/reading/signals";
import type { WeeklyReading } from "@/reading/validate";

export interface WeeklyEmailOptions {
  reading: WeeklyReading;
  input: ReadingInput;
  lang: Lang;
  webUrl: string;
  unsubscribeUrl: string;
  /** Sender's postal address; anti-spam laws (e.g. US CAN-SPAM) require one in commercial email. */
  postalAddress: string;
}

export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export const C = { bg: "#faf8f4", card: "#ffffff", fg: "#1c1b19", muted: "#6b665e", line: "#e6e1d8", accent: "#b4532a" };
// Single quotes: this goes inside style="...".
export const FONT = `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang TC', 'Microsoft JhengHei', sans-serif`;

export function renderWeeklyEmail(o: WeeklyEmailOptions): { subject: string; html: string; text: string } {
  const t = messages(o.lang);
  const { reading: r, input } = o;
  const week = t.weekTitle(shortDate(input.week.start, o.lang), shortDate(input.week.end, o.lang));

  const actionRows = r.actions
    .map(
      (a) => `<tr><td style="padding:12px 0;border-top:1px solid ${C.line};">
<div style="font-size:12px;font-weight:600;color:${C.accent};">${esc(t.categories[a.category])}</div>
<div style="font-size:16px;line-height:1.5;color:${C.fg};">${esc(a.text)}</div></td></tr>`,
    )
    .join("");
  const calendarRows = r.calendar
    .map((c) => `<tr><td style="padding:4px 0;font-size:15px;color:${C.fg};"><b>${esc(shortDate(c.date, o.lang))}</b> ${esc(c.title)}</td></tr>`)
    .join("");

  const html = `<!doctype html>
<html lang="${o.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(r.headline)}</title></head>
<body style="margin:0;padding:0;background:${C.bg};">
<div style="display:none;max-height:0;overflow:hidden;">${esc(r.hook)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:${C.card};border:1px solid ${C.line};border-radius:12px;font-family:${FONT};">
<tr><td style="padding:20px 20px 0;">
<div style="font-size:13px;color:${C.muted};">${esc(week)}</div>
<h1 style="margin:6px 0 8px;font-size:22px;line-height:1.3;color:${C.fg};">${esc(r.headline)}</h1>
<p style="margin:0 0 8px;font-size:16px;line-height:1.6;color:${C.fg};">${esc(r.hook)}</p>
</td></tr>
<tr><td style="padding:0 20px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${actionRows}</table></td></tr>
${
  calendarRows
    ? `<tr><td style="padding:12px 20px 0;"><div style="font-size:14px;font-weight:600;color:${C.fg};">${esc(t.calendar)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${calendarRows}</table></td></tr>`
    : ""
}
<tr><td style="padding:20px;"><a href="${esc(o.webUrl)}" style="display:block;text-align:center;padding:12px;background:${C.accent};color:#ffffff;text-decoration:none;font-weight:600;border-radius:8px;">${esc(t.emailOpen)}</a></td></tr>
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;font-family:${FONT};">
<tr><td style="padding:16px 8px;font-size:12px;line-height:1.5;color:${C.muted};">
${esc(t.disclaimer)}<br>${esc(t.emailWhy)} <a href="${esc(o.unsubscribeUrl)}" style="color:${C.muted};">${esc(t.emailUnsubscribe)}</a> · <a href="${esc(o.webUrl)}/privacy" style="color:${C.muted};">${esc(t.emailPrivacy)}</a><br>${esc(o.postalAddress)}
</td></tr></table>
</td></tr></table>
</body></html>`;

  const text = [
    week,
    "",
    r.headline,
    "",
    r.hook,
    "",
    ...r.actions.map((a) => `【${t.categories[a.category]}】${a.text}`),
    ...(r.calendar.length ? ["", t.calendar, ...r.calendar.map((c) => `${shortDate(c.date, o.lang)} ${c.title}`)] : []),
    "",
    `${t.emailOpen}: ${o.webUrl}`,
    "",
    t.disclaimer,
    `${t.emailWhy} ${t.emailUnsubscribe}: ${o.unsubscribeUrl}`,
    `${t.emailPrivacy}: ${o.webUrl}/privacy`,
    o.postalAddress,
  ].join("\n");

  return { subject: r.headline, html, text };
}
