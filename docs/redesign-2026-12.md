# Front-end redesign — December 2026

Owner: Claude Code (session started 2026-12-17). Yang decides the direction; nothing merges without Yang.

## Goal

Restyle the public front end of easternrhythm.com (English) so it stops looking AI-generated and cheap.
Yang's words: fashionable magazine / editorial style, Apple-like design sensibility, motion where it helps.

Done = direction chosen by Yang, PR open with before/after screenshots at 375 and 1440, this doc updated.

Keep: URLs, SEO metadata, analytics, all copy, the subscribe flow, `/en/privacy` and `/en/terms`, the engine and
every chart fact. No external CDN (fonts through `next/font`, self-hosted), no glossy blobs, no blue-purple
gradients, motion off under `prefers-reduced-motion`.

## Plan

1. Three direction drafts (huashu-design three-direction gate) of the home page and the result page,
   screenshots at 375 and 1440 → Yang picks. Done 2026-12-17.
2. Port the chosen direction into the existing components through global tokens in `app/[lang]/globals.css`
   and `fonts.ts`, so every page (result, subscribed, confirm, unsubscribe, privacy, terms) follows.
3. Verify: typecheck + tests + build, local screenshots at 375/1440, no horizontal scroll, no console errors.
4. Branch, push, PR with before/after screenshots. Do not merge. PR: https://github.com/ouyowu/eastern-rhythm/pull/10 — merged 2026-12-17 by Yang's request.

## Directions (2026-12-17)

Drafts: `docs/redesign-2026-12/directions/dir-1.html`, `dir-2.html`, `dir-3.html` (open with `#home` or `#result`).
Cards, sources and the three backups: `docs/redesign-2026-12/directions/directions.md`.
Chart data in the drafts comes from the engine (`directions/sample-chart.json`, 1990-05-15 14:30 Singapore, female).
Screenshots: `directions/shots/` (`board-home.jpg`, `board-result.jpg` compare all three).

- **A · Keynote** — Apple product-page logic: light, huge sans headlines, one object per screen. Home: five element
  tiles on a slow turntable. Result: 240 px day-master glyph, pillar line-up, a black "stage" for 10-year cycles,
  swipeable 7 days.
- **B · Cover Story** — fashion-magazine cover: nameplate, full-bleed colour of the day's element (home) or your
  day master (result), giant cropped 干支 as the cover image, Didone headlines; inside, spreads ("The week in colour"
  as fabric strips, 10-year cycles as a contents page). Changes cover every day.
- **C · Almanac Jacket** — Republic-era book jacket + the 黃曆 almanac: vermilion spine with vertical 東方節律,
  ruled almanac cells, pillars written vertically right-to-left, 宜/忌 as stamped seals, tear-off day pages.

Before (live design): `docs/redesign-2026-12/before/`.

## Yang's choice

2026-12-17, Yang: 「选杂志封面那个方向，加上黄历的宜忌印章」 → **B · Cover Story**, plus the 宜/忌 stamped seals
from C. Shown: A, B, C (`directions/shots/board-*.jpg`).

## Progress log

- 2026-12-17 — Read AGENTS/CLAUDE/DESIGN/README and `docs/HANDOFF-frontend.md` (Yang rejected black+gold and pastel
  floating CSS before). Captured "before" screenshots from the local dev server. Built three directions with real
  engine data, one polish round each at 375/1440. Next: Yang picks A, B, C or a mix.
  Note: the dev overlay shows 3–4 existing Next.js issues on the current site; to check during the port.
- 2026-12-17 — Yang picked B + C's 宜/忌 seals. Ported into the real components: new tokens and fonts
  (Bodoni Moda + Schibsted Grotesk + Noto Serif TC, `next/font`), cover on home and result (`page.tsx`), today block
  with 宜/忌 seals (`TodaySpotlight`), cover story tabs, pillars as ruled columns, the week as colour strips
  (`DailyDeck`, now a server component; `DailyDeckClient` removed), five elements as one colour bar, 10-year cycles as
  a contents list, underlined tabs/filters. Removed the WebGL ring (`Ring.tsx`, `Ring3D.tsx`). Added `dayPillar()`
  in `src/engine/daily.ts` (+ test) for the home cover's 干支. New UI strings in `src/i18n` (both languages).
  DESIGN.md rewritten; CLAUDE.md look/daily lines updated.
  Checks: `vitest` 65/65, `tsc` clean, `next build` OK; 375 px has no horizontal scroll on /en, result (with and
  without birth time), error state, privacy, terms, subscribed, confirm, unsubscribe; no console errors.
  After screenshots: `docs/redesign-2026-12/after/`. Screenshots are taken with reduced motion (headless Chrome
  freezes CSS animations mid-way otherwise).
  Follow-up: `three` / `@types/three` no longer imported (removed 2026-12-17, see below).
  The repo has no lint script (`pnpm lint` does not exist), so "lint" = typecheck.
- 2026-12-17 — PR #10 merged (29be742); Vercel deploy succeeded. Live check on easternrhythm.com: home, result,
  privacy, terms, sitemap, robots return 200; `/` redirects to `/en`; the error state shows; fonts load only from
  easternrhythm.com; seals, pillars, strips and tabs work; no console errors (tracked after page load).
  Remote branch deleted. Then removed `three` and `@types/three` (`pnpm remove`; lockfile only loses three's own
  packages) and updated THIRD_PARTY_LICENSES.md. tsc, vitest 65/65 and next build pass.
