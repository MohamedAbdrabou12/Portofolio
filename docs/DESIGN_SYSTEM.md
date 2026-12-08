# Design System: "Signal"

An original identity for MOHAMED.AI. The concept is **signal through noise**: a calm, deep
engineering canvas where information is precise and accents are reserved for meaning
(interactive elements, active state, data). Influences from the reference site are structural only:
numbered sections, two-line headlines with an emphasized second line, uppercase eyebrows, and
clear process steps. Its orange signal color, branding and copy are not used.

## Brand
- **Wordmark:** `MOHAMED.AI`, set in the display face, with the `.AI` in accent.
- **Mark:** an "M" built from two connected nodes and a signal trace (SVG). It works at 16 px.
- **Voice:** precise, confident, unembellished. Short declarative lines. Claims are verifiable.

## Color tokens (CSS variables, `[data-theme]`)

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | `#070B14` | `#F6F8FC` | page |
| `--bg-elev` | `#0C1322` | `#FFFFFF` | cards |
| `--bg-sunken` | `#050810` | `#EDF1F8` | code, wells |
| `--line` | `#1B2638` | `#DCE3EE` | borders, grid |
| `--fg` | `#E6EDF7` | `#0B1220` | body text |
| `--fg-muted` | `#93A1B8` | `#4A5872` | secondary text (AA on bg) |
| `--accent` | `#4F8CFF` | `#1D5FE0` | electric blue: primary actions, links |
| `--signal` | `#22D3EE` | `#0E7490` | cyan: live state, data, NOVA |
| `--success` / `--warn` / `--danger` | `#34D399` / `#FBBF24` / `#F87171` | `#059669` / `#B45309` / `#DC2626` | status |

Gradients are used in one way only: the `accent → signal` "signal gradient" for the NOVA orb, the
hero highlight and focus moments. There are no random gradients.

## Typography
- **Display:** Space Grotesk (variable) for headings. Tight tracking at large sizes.
- **Body:** Inter (variable).
- **Mono:** JetBrains Mono for code, eyebrows and data labels.
- **Arabic:** IBM Plex Sans Arabic for both display and body when `lang="ar"`.
- **Fluid scale** (`clamp`): display 2.25 → 4.5 rem, h2 1.75 → 2.75 rem, h3 1.25 → 1.5 rem, body 1 → 1.0625 rem.
  The hero never exceeds the viewport width at 320 px.

## Layout
- Container: `max-width: 1200px`, inline padding `clamp(1rem, 4vw, 2rem)`.
- Spacing scale: Tailwind default (4 px base). Sections use `py-20 md:py-28`.
- Section header pattern: `01 / EYEBROW` (mono, muted) → two-line H2 (second line in `--fg-muted`)
  → lede.

## Surfaces
- Cards: `--bg-elev`, 1 px `--line` border, 16 px radius, hover border shifts toward `--accent`.
- Glass: **only** for the sticky header and the NOVA panel (`backdrop-filter: blur(14px)` with a
  solid fallback).
- Background: a faint 48 px technical grid with radial fade, plus a slow, low-contrast animated signal
  field in the hero (canvas, paused when off-screen or reduced-motion).

## Motion
- Durations 150 / 250 / 400 ms. Easing `cubic-bezier(.2,.8,.2,1)`.
- Entrance: 12 px rise + fade, staggered 60 ms, once per element.
- `prefers-reduced-motion: reduce` turns off transforms and canvas animation and keeps opacity only.

## Iconography
Lucide icons, 1.75 stroke, 20 px default, `currentColor`. Directional icons flip in RTL.

## Accessibility
- Contrast AA verified for `--fg-muted` on `--bg` in both themes.
- Visible focus ring: 2 px `--accent` with a 2 px offset.
- Skip link, landmarks, one H1 per page, `aria-live` for NOVA and form status.

## RTL
- Logical properties only (`ms/me/ps/pe/start/end`).
- `dir` and `lang` are set on `<html>`. Mono and code blocks stay LTR (`dir="ltr"`).
