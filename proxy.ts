// Sends paths without a language prefix to /zh-Hant or /en, chosen from Accept-Language.
import { NextResponse, type NextRequest } from "next/server";
import { LANGS, langFromAcceptLanguage } from "@/i18n";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (LANGS.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;
  request.nextUrl.pathname = `/${langFromAcceptLanguage(request.headers.get("accept-language"))}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = { matcher: ["/((?!_next|api|favicon.ico).*)"] };
