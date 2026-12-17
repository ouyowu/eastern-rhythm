# DESIGN.md — Eastern Rhythm design system ("Cover Story")

> 2026-12-17: Yang picked the magazine-cover direction plus the almanac's 宜/忌 seals
> (「选杂志封面那个方向，加上黄历的宜忌印章」). Replaces the 2026-12-13 "Obsidian Studio Dark" system.
> Process, drafts and screenshots: `docs/redesign-2026-12.md`. Tokens live in `app/[lang]/globals.css`, fonts in
> `app/[lang]/fonts.ts`. English-only site (2026-12-13).

## 1. Idea

The site is a daily magazine. Every page with a chart opens on a **cover**: the nameplate, an issue line, one
full-bleed element colour, and giant cropped Chinese characters as the cover image. Home: the day's 干支 (Singapore,
the form's default city) and its element. Result: the day master's stem and element. Inside, sections are
**spreads**: a black rule, a large Didone headline, ruled lists and columns instead of cards.

## 2. Colour

- Paper `#ffffff`, ink `#111111`, secondary ink `#5a5a5a`, rules `#111111`, hairlines `#dcdcdc`.
- One colour per element (`[data-el]` / `[data-wear]` set `--el-text`, `--el-bg`, `--el-on`):

| Element | key | Text on white | Fill | Text on fill |
|---|---|---|---|---|
| Wood 木 | `wood` | `#17734d` | `#17734d` | white |
| Fire 火 | `fire` | `#c8372a` | `#c8372a` | white |
| Earth 土 | `earth` | `#946509` | `#d9a334` | ink |
| Metal 金 | `metal` | `#6b7079` | `#d9dadd` | ink |
| Water 水 | `water` | `#14335c` | `#14335c` | white |

- Seals: 宜 vermilion `#c8372a`, 忌 navy `#14335c`, white glyph, square, no border radius.
- Wear-colour swatches use hard colour stops (e.g. metal = white / silver / gold), never gloss or gradients.
- Not used: black + gold, dark "obsidian" themes, blue-purple gradients, glossy orbs, rounded cards.

## 3. Type

- Headlines, nameplate, kickers, numbers in lists: **Bodoni Moda** (Didone, optical sizes, italic for kickers).
- Text and UI: **Schibsted Grotesk**. Body ≥ 16px; labels ≥ 12px.
- Chinese characters: **Noto Serif TC** 600 / 900 (Traditional forms).
- All via `next/font/google`, self-hosted at build time (no request to Google from the visitor).

## 4. Components (one pattern each)

- Cover (`.cover`), issue line, form as a white "subscription insert" on the cover.
- Ticker of the week's wear colours under the result cover.
- Spread (`.spread`, `.spread-head`, `.kicker` used sparingly).
- Today: colour swatch + 宜 / 忌 seals in a ruled three-cell almanac block.
- Pillars as ruled columns, the day master column reversed (black).
- The week in colour: seven fabric strips (rows on mobile) with mini 宜/忌 seals.
- Five elements: one proportional colour bar + counts. 10-year cycles: contents-page rows, current decade reversed.
- Tabs and filters are underlined text, not pills.

## 5. Motion and accessibility

- CSS only: nameplate drops in, cover characters slide in, columns and strips rise, the colour bar grows, seals are
  stamped, the ticker scrolls. No WebGL.
- `prefers-reduced-motion: reduce` turns every animation off.
- Tap targets ≥ 44px; decorative characters are `aria-hidden`; every chart fact is real text.
