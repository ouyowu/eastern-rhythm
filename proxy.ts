// Pure English site (user decision 2026-12-13): redirect root and non-/en paths to /en.
// src/i18n/index.ts remains intact so existing backend and email tests continue to pass.
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/en" || pathname.startsWith("/en/")) return;
  if (pathname === "/zh-Hant" || pathname.startsWith("/zh-Hant/")) {
    request.nextUrl.pathname = pathname.replace(/^\/zh-Hant/, "/en");
    return NextResponse.redirect(request.nextUrl);
  }
  if (pathname === "/") {
    // Permanent (user decision 2026-12-31): /en is the home page. Other paths stay temporary.
    request.nextUrl.pathname = "/en";
    return NextResponse.redirect(request.nextUrl, 308);
  }
  request.nextUrl.pathname = `/en${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = { matcher: ["/((?!_next|api|favicon.ico|icon.svg|robots.txt|sitemap.xml).*)"] };
