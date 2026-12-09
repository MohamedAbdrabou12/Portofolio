# Design System: "Atelier"

The identity of **Mohamed Abdrabou.ai** since P010 (ADR-020); it replaces "Signal" (navy, cyan,
Space Grotesk). The concept is **an engineer's atelier**: a calm, editorial surface where the work is
the subject, typography carries the personality, and color is spent only on meaning. It is original:
it does not copy the reference site, a template, or the Dribbble shot that inspired MIRA's motion.

## Brand
- **Name:** `Mohamed Abdrabou.ai` everywhere: header, drawer, footer, `<title>`, Open Graph,
  JSON-LD, admin, email subjects, MIRA's prompt and knowledge. It is always Latin and left-to-right
  (`dir="ltr"`, `translate="no"`), including in Arabic.
- **Wordmark** (`components/ui/Logo.tsx`): "Mohamed Abdrabou" in Inter semibold, then `.ai` in
  Instrument Serif italic in `--accent`. That is the only decoration.
- **Mark:** a rounded square in `--fg` with a single-stroke "m" in `--bg`. Its last stem ends in the
  accent dot of `.ai`. It inverts with the theme and is hidden at 400px and narrower.
- **Voice:** precise, warm, unembellished. Every claim traces to `content/` or `docs/USER_PROFILE.md`.

## Color tokens (CSS variables on `[data-theme]`, `src/styles/index.css`)

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | `#0c0d10` | `#f5f3ee` | page: charcoal / warm paper |
| `--bg-elev` | `#14161b` | `#fdfcf9` | cards, panels |
| `--bg-sunken` | `#090a0c` | `#ece9e2` | wells, code, inputs |
| `--line` / `--line-strong` | `#22252c` / `#343842` | `#e2ded5` / `#cdc7bb` | borders, grid |
| `--fg` | `#edebe6` | `#15161a` | text (warm off-white / ink) |
| `--fg-muted` | `#9b9da6` | `#5b5e67` | secondary text (AA on every surface) |
| `--accent` | `#7b93ff` | `#3d55d6` | muted electric blue: actions, links, the `.ai` |
| `--signal` | `#b8a4ff` | `#6d4fd0` | restrained violet: used sparingly (aura, MIRA glow) |
| `--success` / `--warn` / `--danger` | `#5ad1a0` / `#f2c46b` / `#f28b82` | `#047857` / `#8c4a02` / `#c62828` | status |

There is no neon and no generic AI purple. Gradients appear only as the soft two-tone `aura` (accent
and violet at low alpha) behind the hero, the Meet MIRA card and the closing CTA. `.text-signal-gradient`
remains for rare highlights.

## Typography
- **Sans (display and body):** Inter Variable. Headings are semibold, with tracking `-0.02em` to
  `-0.025em` and `text-balance`.
- **Serif accent:** Instrument Serif Italic (OFL, latin 400 italic only, 22 KB woff2), via `.serif-accent`.
  It sets the second line of two-line headings (`SectionHeader titleMuted`), the hero's closing
  clause, principle numerals and the `.ai`. In Arabic, `.serif-accent` falls back to IBM Plex Sans
  Arabic semibold, because there is no faux-italic Arabic.
- **Mono:** JetBrains Mono for eyebrows, indices, chips and data.
- **Arabic:** IBM Plex Sans Arabic for everything when `lang="ar"`.
- **Compact scale:**

  | Element | Size |
  |---|---|
  | Hero h1 | `clamp(1.85rem, 4.1vw, 3rem)` |
  | Page h1 | `clamp(2rem, 4.6vw, 3.25rem)` |
  | h2 | `clamp(1.6rem, 3.2vw, 2.35rem)` |
  | Body | 1rem to 1.05rem |

  Nothing is oversized, and the hero fits at 320px.

## Layout
- `.container-page` is 72rem max, with inline padding `clamp(1rem, 4vw, 2rem)`. Sections use `py-16 md:py-24`.
- **Section header:** a mono index and a short rule, then the eyebrow, then the h2, then a serif-italic muted line, then the lede.
- **Asymmetric compositions:**
  - the hero is about a 1.35fr text column with a 0.85fr identity card;
  - Capabilities and Journey use a sticky header column beside an editorial index or a timeline;
  - Human + AI is a heading beside a process rail.
- **Portrait:** small and real. 64px in the hero identity card; 80px (mobile) or at most 17rem (desktop) on About.

## Surfaces
- `.card`: `--bg-elev`, a 1px `--line` border, a 1.25rem radius and a soft shadow; interactive cards lift on hover.
- `.glass` is used for the sticky header only once the page scrolls. The MIRA panel and the drawer are opaque.
- `.chip` (mono, pill), `.hero-link` (equal touch-sized tiles), `.link-draw` (underline drawn from the inline start; RTL aware).
- Background: a faint 56px grid masked to the top, plus the `aura`. No canvas animation.

## Motion (CSS only; no animation library)
| Pattern | How | Notes |
|---|---|---|
| Load entrance | `.rise` / `.lift` keyframes with `--rise-delay` | Hero and page titles: never hidden waiting for a scroll |
| Scroll reveal | `<Reveal variant="up/fade/scale/mask">`: one `IntersectionObserver` per block, disconnected after the first hit | transform, opacity and clip-path only |
| Stagger | `<Reveal stagger>` plus `style={{'--i': n}}` on children | 70ms steps |
| Reading progress | `.scroll-progress`, `animation-timeline: scroll(root)` | Only inside `@supports`; no JS |
| Parallax | `.parallax`, `animation-timeline: view()` | Only inside `@supports` |
| Drawer | `.menu-backdrop`, `.menu-panel` (start offset `--menu-from`, so one rule serves LTR and RTL), staggered `.menu-links` | |

- Easing `--ease-soft: cubic-bezier(.22,1,.36,1)`; durations 0.3 to 0.9s.
- No scroll hijacking, no layout-affecting animation, and no scroll listeners except MIRA's single passive, rAF-throttled lean (skipped under reduced motion).
- **`prefers-reduced-motion: reduce`:** every animation is off, and reveals and staggers are shown immediately (`!important`, so no RTL or variant selector can outrank them).

## MIRA, the character (`features/mira/`)
- **`MiraBot.tsx`:** an original inline SVG with CSS animation; no Lottie or other runtime dependency. It is a soft rounded shell in `--mira-shell` with:
  - a dark visor with two rounded-rect eyes;
  - an antenna with a glowing tip;
  - ear pods, cheeks, small arms, and a core light on the chest.

  Its state comes from `data-mood` and `data-lean`, and is animated in `mira.css`:

  | Mood | Look |
  |---|---|
  | `idle` | floats; blinks every 5.2s; antenna glow |
  | `greet` | waves the right arm and hops |
  | `curious` | tilts its head and widens its eyes |
  | `think` | looks up; three thinking dots |
  | `speak` | mouth animates |
  | `success` | happy eyes and sparkles |
  | `sleep` | closed eyes, drifting "z", dimmed light |

  `data-lean=±1` follows the scroll direction.
- **`mood.ts`:** a tiny external store (`useSyncExternalStore`) shared by the launcher, the panel header and the Meet MIRA section:
  - `setMiraMood`, `sequenceMira`, and `reactMira`;
  - `reactMira` never interrupts think, speak or sleep.

  Moods are presentation only and never change what MIRA says.
- **`MiraLauncher.tsx`:**
  - Docks to the inline-end bottom corner at `z-40`, below the drawer (`z-70`) and the panel. It is 64 to 72px on phones.
  - Greets once per session.
  - Section hints (`data-mira-hint` on a `Section`) set `curious` and, from `md` up, a short bubble, at most one every 14s. On phones she only changes expression, so no bubble covers content.
  - Closing the panel puts her to `sleep`; pointer or focus wakes her.
- **`MiraPanel.tsx`:**
  - `think` while waiting;
  - `speak` for a time proportional to the reply, then `success`;
  - `curious` on error.

  The assistant itself (API, grounding, sources, safety, EN/AR, page context) is unchanged.

## Iconography
Lucide icons at stroke 1.75 and `currentColor`; brand marks are in `BrandIcons.tsx` (Simple Icons, CC0). Directional icons flip in RTL (`rtl:-scale-x-100`).

## Accessibility
- AA contrast in both themes. `npm run audit` (axe WCAG 2.2 AA) passes on every route × EN/AR × theme × viewport. The light `--warn` was darkened to 6:1 for P010.
- Visible focus (a 2px accent ring), skip link, landmarks, one h1 per page, `aria-live` for MIRA and form status.
- Touch targets of at least 44px for the hero links, drawer, chips and the MIRA button.
- **Mobile drawer:**
  - portalled to `<body>`, a labelled modal dialog;
  - `#root` is `inert`, scroll is locked with scrollbar compensation, Tab is trapped;
  - Escape, the backdrop or a link closes it, and focus returns to the toggle.

## RTL
- Logical properties only (`ms/me/ps/pe/start/end`), and RTL variants for every directional animation (drawer, mask reveal, link underline, progress bar, MIRA bubble and panel origin).
- `dir` and `lang` are set on `<html>` before first paint (`public/theme-init.js`). The brand, code, chips and email addresses stay LTR.
