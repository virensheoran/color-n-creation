# Art Direction — Flute & Ink

**Visual thesis:** _Flute & Ink — a corrugated packaging atelier._ The site should feel like a
well-made printed box: deep ink navy, warm paper stock, kraft board, and two confident printing
inks (royal blue and signal red) sampled from the real Color N Creation logo.

## Palette (tokens in `src/styles/index.css`)

| Token | Hex | Use |
| --- | --- | --- |
| `ink` | `#0B1022` | Hero and dark section ground, primary text on light |
| `ink-2` | `#121936` | Raised panels on dark |
| `paper` | `#F4EDDF` | Warm light section ground |
| `paper-2` | `#EAE0CC` | Secondary paper, rules, cards |
| `kraft` | `#D8B892` | Corrugated material references |
| `kraft-deep` | `#A9825A` | Flute lines, kraft shadows |
| `blue` | `#2B358F` | Brand blue from the "C" — surfaces and links |
| `blue-deep` | `#1E2670` | Blue shading |
| `red` | `#EE2028` | Brand red from the "N" — primary CTA emphasis |
| `red-text` | `#FF5A4F` | Signal red tuned for legibility on ink |
| `muted` | `#5B5A63` | Secondary body text on paper |

## Typography

- **Display:** Archivo Variable, heavy weights, tight tracking for headlines.
- **Accent:** Instrument Serif italic for exactly one emphasised phrase per headline.
- **Body:** Manrope Variable, 16–19px, 1.6 line height.
- **Labels:** JetBrains Mono Variable, uppercase, small, letter-spaced.

## Section rhythm

ink hero → blue ticker → paper printed boxes → ink capabilities → kraft flute lab →
brand-blue industries → paper process → ink about → paper contact (shipping-label look) → ink footer.

## Motif

The corrugated flute wave is the recurring rule and divider: a sine line between two kraft liners
used in section dividers, the flute guide diagram, the process timeline and the loading/ticker
detail. Print registration marks (small blue/red crosses and rules) frame imagery.

## Imagery

- Real logo (cleaned from the client's PNG), never distorted or recoloured.
- Original generated product stills, labelled illustrative renders in the footer.
- Procedural 3D open corrugated box in the hero (Three.js) with a generated poster fallback.

## Motion

Short intro (under ~1.5s): masked word rises for the headline, box glide-in, ticker starts.
On scroll: masked word reveals, small rise/fade reveals, image parallax, flute morph,
process line draw, card rotation into place. Every animation has a reduced-motion final state.
