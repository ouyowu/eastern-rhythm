# DESIGN.md — Eastern Rhythm Design System (English-Only Obsidian Studio Dark)

> Updated 2026-12-13 per user decisions:
> 1. **Pure English** (targeting Singapore/Malaysia English-educated Chinese, Western diaspora, and US/EU wellness & self-reflection audience).
> 2. **Obsidian Studio Dark** theme (modern mysterious depth inspired by The Pattern + Awesmos; **zero black-and-gold clichés**).

---

## 1. Color System — Obsidian Studio Dark + Luminous Five-Element Materials

- **Canvas**: `#090B12` (deep obsidian ink)
- **Elevated Surface**: `#111521` / `rgba(17, 21, 33, 0.78)` with subtle backdrop blur
- **Hairline Border**: `rgba(255, 255, 255, 0.08)` (hover: `rgba(255, 255, 255, 0.16)`)
- **Primary Ink**: `#F4F6FB` (WCAG AAA on `#090B12`)
- **Secondary Ink**: `#98A4BC` (WCAG AA on `#111521`)

### Fixed Five-Element Palette (shared across 3D tokens, pillars, radar & daily wear color)

| Element | `data-el` | Core Accent | Surface Tint | Text on Dark | 3D Material Finish |
|---|---|---|---|---|---|
| Wood (`木`) | `wood` | `#18C484` | `rgba(24, 196, 132, 0.14)` | `#5CE6B0` | Celadon Emerald Glazed Ceramic |
| Fire (`火`) | `fire` | `#FF5447` | `rgba(255, 84, 71, 0.14)` | `#FF8C82` | Glossy Coral Vermilion Enamel |
| Earth (`土`) | `earth` | `#F5A623` | `rgba(245, 166, 35, 0.14)` | `#F9C96B` | Warm Honey Amber Ceramic |
| Metal (`金`) | `metal` | `#818CF8` | `rgba(129, 140, 248, 0.15)` | `#B4BCFF` | Brushed Cobalt-Silver Titanium |
| Water (`水`) | `water` | `#22B8F0` | `rgba(34, 184, 240, 0.14)` | `#72D6FA` | Translucent Sapphire Glass |

---

## 2. Typography

- **Editorial Headlines & Brand**: `Newsreader` (400, 500, optical-size humanist serif — Claude.ai editorial feel)
- **Body & UI**: `Inter` (400, 500, 600, 700)
- **Chinese Totem Characters**: `Noto Serif TC` (600, 700) — Traditional Chinese glyph forms only
- **Tabular Data / Solar Time / Ages**: `JetBrains Mono` (400, 500)

---

## 3. Motion & Accessibility Rules

- One hero WebGL component (`Ring3D.tsx`) loaded via `next/dynamic({ ssr: false })`.
- Decorative 3D canvas marked `aria-hidden="true"`; all chart facts rendered in semantic HTML.
- `@media (prefers-reduced-motion: reduce)` disables all orbital spin, flap transitions, and domino auto-play.
- Full keyboard navigation on Gender toggle, Luck Dial ticks, and 7-day Domino Deck controls.
