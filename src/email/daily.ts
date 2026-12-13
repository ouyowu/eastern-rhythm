// Daily email: today's colour to wear and the almanac's dos and don'ts (src/engine/daily.ts). Same layout rules as
// the weekly email: tables, inline styles, everything escaped.
import type { Element } from "@/engine/chart";
import type { DayGuide } from "@/engine/daily";
import { messages, shortDate, type Lang } from "@/i18n";
import { C, FONT, esc } from "./weekly";

// Light tint and ink per element, the same hues as the website (solid colours: mail clients drop gradients).
const EL: Record<Element, { bg: string; ink: string }> = {
  木: { bg: "#9fe3bb", ink: "#14683d" },
  火: { bg: "#ffad9c", ink: "#a72a1b" },
  土: { bg: "#f5d276", ink: "#7a5400" },
  金: { bg: "#c1c7f4", ink: "#3a4198" },
  水: { bg: "#a2cbfc", ink: "#12519e" },
};

export interface DailyEmailOptions {
  day: DayGuide;
  lang: Lang;
  webUrl: string;
  unsubscribeUrl: string;
  postalAddress: string;
}

export function renderDailyEmail(o: DailyEmailOptions): { subject: string; html: string; text: string } {
  const t = messages(o.lang);
  const d = o.day;
  const date = shortDate(d.date, o.lang);
  const el = EL[d.wear];
  const sep = o.lang === "en" ? ", " : "、";
  const list = (as: DayGuide["good"]) => as.map((a) => t.activities[a]).join(sep);
  // [label, text]; an empty label prints the text alone.
  const lines: [string, string][] = [];
  if (d.clash) lines.push(["", t.clashDay]);
  if (d.allAvoid) lines.push(["", t.allAvoid]);
  else if (d.good.length) lines.push([t.good, list(d.good)]);
  if (d.avoid.length) lines.push([t.avoid, list(d.avoid)]);
  const rows = lines
    .map(([k, v]) => `<tr><td style="padding:6px 0;font-size:15px;line-height:1.5;color:${C.fg};">${k ? `<b style="color:${C.muted};">${esc(k)}</b> ` : ""}${esc(v)}</td></tr>`)
    .join("");

  const html = `<!doctype html>
<html lang="${o.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t.dailySubject(date))}</title></head>
<body style="margin:0;padding:0;background:${C.bg};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:${C.card};border:1px solid ${C.line};border-radius:12px;font-family:${FONT};">
<tr><td style="padding:20px 20px 0;font-size:13px;color:${C.muted};">${esc(date)} ${esc(d.ganzhi)}</td></tr>
<tr><td align="center" style="padding:16px 20px 8px;">
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td align="center" width="88" height="88" style="width:88px;height:88px;border-radius:44px;background:${el.bg};color:${el.ink};font-size:36px;font-weight:700;">${esc(d.wear)}</td></tr></table>
<div style="margin-top:10px;font-size:18px;font-weight:700;color:${C.fg};">${esc(t.wear)} ${esc(t.colors[d.wear])}</div>
</td></tr>
<tr><td style="padding:8px 20px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
<tr><td style="padding:12px 20px 0;font-size:12px;line-height:1.5;color:${C.muted};">${esc(t.dailyNote)}</td></tr>
<tr><td style="padding:20px;"><a href="${esc(o.webUrl)}" style="display:block;text-align:center;padding:12px;background:${C.fg};color:#ffffff;text-decoration:none;font-weight:600;border-radius:24px;">${esc(t.emailOpen)}</a></td></tr>
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;font-family:${FONT};">
<tr><td style="padding:16px 8px;font-size:12px;line-height:1.5;color:${C.muted};">
${esc(t.disclaimer)}<br>${esc(t.emailWhyDaily)} <a href="${esc(o.unsubscribeUrl)}" style="color:${C.muted};">${esc(t.emailUnsubscribe)}</a> · <a href="${esc(o.webUrl)}/privacy" style="color:${C.muted};">${esc(t.emailPrivacy)}</a><br>${esc(o.postalAddress)}
</td></tr></table>
</td></tr></table>
</body></html>`;

  const text = [
    `${date} ${d.ganzhi}`,
    "",
    `${t.wear} ${t.colors[d.wear]}`,
    ...lines.map(([k, v]) => (k ? `${k}: ${v}` : v)),
    "",
    t.dailyNote,
    "",
    `${t.emailOpen}: ${o.webUrl}`,
    "",
    t.disclaimer,
    `${t.emailWhyDaily} ${t.emailUnsubscribe}: ${o.unsubscribeUrl}`,
    `${t.emailPrivacy}: ${o.webUrl}/privacy`,
    o.postalAddress,
  ].join("\n");

  return { subject: t.dailySubject(date), html, text };
}
