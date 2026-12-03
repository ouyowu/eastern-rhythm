// Double opt-in email. Same layout rules as weekly.ts: tables, inline styles, escaped text.
import { messages, type Lang } from "@/i18n";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const FONT = `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang TC', 'Microsoft JhengHei', sans-serif`;

export function renderConfirmEmail(o: { lang: Lang; confirmUrl: string; postalAddress: string }) {
  const t = messages(o.lang);
  const html = `<!doctype html>
<html lang="${o.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background:#faf8f4;font-family:${FONT};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border:1px solid #e6e1d8;border-radius:12px;">
<tr><td style="padding:20px;">
<h1 style="margin:0 0 8px;font-size:20px;color:#1c1b19;">${esc(t.confirmTitle)}</h1>
<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#1c1b19;">${esc(t.confirmEmailBody)}</p>
<a href="${esc(o.confirmUrl)}" style="display:block;text-align:center;padding:12px;background:#b4532a;color:#ffffff;text-decoration:none;font-weight:600;border-radius:8px;">${esc(t.confirmButton)}</a>
</td></tr></table>
<p style="max-width:480px;margin:12px auto 0;font-size:12px;color:#6b665e;">${esc(t.disclaimer)}<br>${esc(o.postalAddress)}</p>
</body></html>`;
  const text = `${t.confirmTitle}\n\n${t.confirmEmailBody}\n\n${t.confirmButton}: ${o.confirmUrl}\n\n${t.disclaimer}\n${o.postalAddress}`;
  return { subject: t.confirmEmailSubject, html, text };
}
