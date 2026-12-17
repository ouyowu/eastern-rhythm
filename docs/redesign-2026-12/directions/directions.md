# Eastern Rhythm redesign — spec and direction cards (2026-12-17)

## Spec (shared by all three directions)

- What: easternrhythm.com, English-only BaZi site. Home = title + birth form + what you get. Result (`/en?date=…`) =
  today's colour, day-master archetype, four pillars, five elements, 10-year cycles, 10-year outlook, 7 days,
  30-day finder, weekly reading, subscribe.
- Audience: English-reading overseas Chinese (SG/MY), diaspora, Western wellness / self-reflection readers. Mobile first.
- Tone Yang asked for: fashionable magazine / editorial, Apple-like restraint, motion where it helps. Must stop
  looking AI-made and cheap. Already rejected: black + gold; pastel blobs + floating CSS; the current obsidian dark.
- Format: one HTML per direction, `#home` and `#result` views, checked at 375 and 1440.
- Content: real copy from `src/i18n` and `HomePreview.tsx`; chart data from the engine
  (`sample-chart.json`: 1990-05-15 14:30 Singapore, female). Nothing typed by hand.
- Constraints: no external CDN (system fonts in the drafts; the port uses next/font, self-hosted), no glossy blobs,
  no blue-purple gradients, motion off under `prefers-reduced-motion`.

## Six candidate cards

### 1 · Best designer — Apple Marketing Communications (product-page team) → **built as A "Keynote"**
- Borrowed mechanism: one object per screen, very large type over a lot of air, sections alternate light / one black
  "stage" section; the product (here: the chart) is shown, not described.
- Own: element colours from the five elements, matte (no gloss); glyphs set in a Chinese serif.
- Hero asset: the five element tiles as physical objects on a slow turntable (CSS 3D), on the result page the eight
  characters of the chart.
- Skeleton: centred hero → form card → 4 alternating feature rows; result = giant day-master glyph, pillar line-up,
  black stage for the 10-year dial, swipe row for 7 days.
- Boldest point: 240 px day-master glyph as the result page's opening.
- Form from content: a chart is literally eight characters — they are the product shot.

### 2 · Best designer — Fabien Baron (Harper's Bazaar era) → **built as B "Cover Story"**
- Borrowed mechanism: the magazine cover as the opening screen — nameplate, a cropped giant image, cover lines;
  inside, spreads with a single huge headline and narrow text columns.
- Own: the "image" is the day's 干支 characters cropped off the edge; the cover colour is the day's element (home) or
  your day master's element (result). Didone headline + grotesk body.
- Hero asset: giant cropped Chinese characters as the cover photograph; fabric-swatch chips for wear colours.
- Skeleton: full-bleed colour cover → spreads (pillars as 4 columns, "The week in colour" fashion column, 10-year
  forecast as a contents page).
- Boldest point: full-bleed element colour that changes daily.
- Form from content: the almanac is published daily — so the site is an issue that changes cover every day.

### 3 · Seconds roulette (S=50) — east #3 Republic-era book jacket → **built as C "Almanac Jacket"**
- (Web #11 Dark Editorial skipped: it is what the live site already looks like.)
- Borrowed mechanism: two spot colours on paper, geometric double-rule frames, vertical title column.
- Own: the 黃曆 almanac page — 宜 / 忌 as stamped seals, the four pillars written as vertical columns right-to-left,
  which is how a chart is traditionally written. Vermilion + indigo on cool paper (not cream + terracotta).
- Hero asset: the chart in vertical columns inside a framed "almanac leaf"; stamp animation for 宜/忌.
- Skeleton: framed page, vertical title strip on the side, content in ruled cells like an almanac.
- Boldest point: true vertical writing for the pillars.
- Form from content: the dos/don'ts literally come from the almanac; the chart is literally four columns.

### Not built (backups)
- 4 · Real reference — Apple Fitness+/Health "rings" summary screen: the five elements as concentric rings. Risk:
  too close to A.
- 5 · Real reference — Kinfolk / Apartamento online: quiet photo-led editorial. Needs real photography we do not have.
- 6 · Seconds roulette web #12 Warm Editorial (cream + terracotta): too close to the generic AI look; skipped.
