# Third-Party Licenses & Visual References

All added runtime dependencies are MIT-licensed. No paid UI component libraries were purchased or copied.

## Added Runtime Dependencies

| Package | Version | License | Source | Purpose |
|---|---|---|---|---|
| `three` | `^0.187.0` | MIT | https://github.com/mrdoob/three.js | WebGL 3D Counter Rings with tactile Five-Element / BaZi plaques (`app/[lang]/Ring3D.tsx`, dynamically loaded client-only) |
| `lucide-react` | `^1.91.0` | ISC | https://github.com/lucide-icons/lucide | Crisp minimalist UI icons |

## Visual & Interaction Pattern References (Original Implementations)

The following components are original implementations written for Eastern Rhythm, inspired by interaction patterns documented in `docs/HANDOFF-frontend.md`:

- **Counter Rings** (inspired by Awesmos): `app/[lang]/Ring3D.tsx` — custom Three.js dual counter-rotating orbital rings with beveled physical-material plaques.
- **Flap Board + Tilt Card** (inspired by Bencho & affectUI): `app/[lang]/FourPillars.tsx` — split-flap staggered reveal + pointer-reactive 3D tilt cards.
- **Season Dial** (inspired by Awesmos): `app/[lang]/LuckDial.tsx` — interactive semicircular 10-year Luck Pillar dial.
- **Domino Run** (inspired by Awesmos): `app/[lang]/DailyDeck.tsx` — angled 3D fanned 7-day wear & almanac deck with auto-play and pause controls.
- **Radar Chart** (inspired by BoardUI): `app/[lang]/ElementRadar.tsx` — jewel-tone pentagon Five-Element radar with tabular breakdown.
