# STYLE_GUIDE_FRAMER.md

Design language reference distilled from <https://www.framer.com/>, adapted for the **Solusi Dapur Restoran** project (Astro 5 + Tailwind v4 + GSAP + Lenis).

> **How to read this doc.** Each token block lists the value as it appears in framer.com's compiled output (verified by parsing the inline `<style>` blocks served with the homepage HTML), then how to express it in this project. The new tokens are **additive** — they sit alongside both the existing BMW-inspired tokens in [src/styles/tokens.css](src/styles/tokens.css) and the fiftyfiveandfive overlay documented in [STYLE_GUIDE.md](STYLE_GUIDE.md). Section 11 reconciles all three systems.
>
> **Source data.** Framer.com is itself built in Framer, so it ships *no* external `.css` files — all CSS is inlined in three `<style>` blocks (font face, breakpoint, and SSR-minified component CSS). 3.0 MB HTML + 527 KB inline CSS captured 2026-04-29.
>
> **Important caveat.** Framer's CSS is **atomic and obfuscated**: every design token appears as `--token-{uuid}` and every component class as `framer-{hash}`. There is no "design system file" to read — token roles must be inferred from where each `--token-*` is used in the cascade. Values reported here are exact (hex from the cascade); semantic names are inferred and labelled as such.

---

## 1. Overview & Design Principles

Framer.com presents itself as a *premium product surface for designers*: pure-black canvas, minimal chrome, fonts that breathe through variable-axis tuning. The visual signature is **dense type-on-black with a single bright cyan-blue link color (#09f) and a wider rainbow palette reserved for product categories** (purple for AI, magenta for "Pro", green for "Live", etc.). Surfaces are layered using **translucent white hairlines** (5–10 % alpha on white) rather than borders, and depth comes from **stacked sub-pixel shadows** plus selective **backdrop blur** (5–10 px) for floating panels.

Stylistic moves you can copy:

- **Pure-black canvas, not "near-black".** `#000` is the body color. Avoid grayish-blacks; they read as dirty next to the crisp UI.
- **Translucent white hairlines, not solid borders.** A panel sitting on `#000` with `border: 1px solid #ffffff1a` (10 % white) reads as crisp at any zoom and disappears gracefully against light overlays.
- **Variable fonts with continuous weight tuning.** The site uses Inter Variable + Geist + Instrument Serif and tunes weights to non-standard values (e.g. `wght 490`, `wght 500`, `opsz 24`). The headline isn't 500 *or* 600 — it's 530.
- **Big numbers, no apologies.** The scale jumps from 24 px body-large straight to 36 / 48 / 62 / 84 / 110 px for hero blocks. Mid-range sizes (28–32) barely exist.
- **8 px primary radius.** Almost every card, button, badge, and chip uses `border-radius: 8px`. 100 px pills are the only common alternative.
- **One easing, two durations.** The whole site shares `cubic-bezier(0.44, 0, 0.56, 1)` at either 200 ms or 300 ms. Motion is consistent, not characterful.

This is a **dark, dense, dev-tool-flavoured aesthetic**. It is the *opposite* of the project's existing BMW-corporate light system and the fiftyfiveandfive cream-warm system — adopting it would mean redesigning the whole project for dark mode.

---

## 2. Color Palette

Framer uses **token-{uuid}** CSS variables instead of named tokens. The hex values below are exact; the role names are inferred from where each variable is applied (body bg, link color, link hover, etc.).

### 2.1 Surfaces (dark canvas + nested elevations)

| Inferred role | Hex | Notes |
|---|---|---|
| **Page canvas** | `#000` | `body` background — pure black, not `#0a0a0a` |
| Surface 1 (banner) | `#080808` | Slightly lifted band over canvas |
| Surface 2 (card) | `#141414` | Default raised card (used 2× in tokens) |
| Surface 3 (popover) | `#171717` | Higher elevation |
| Surface 4 (panel) | `#1d1d1d` | Hover/focus state on cards |
| Surface 5 (toolbar) | `#1f1f1f`, `#222`, `#242424` | Editor toolbar / nested controls |
| Surface 6 (control) | `#2e2e2e`, `#303030`, `#333`, `#404040`, `#474747` | Buttons, switches, input wells |

Light-mode equivalents (only set inside `@media (prefers-color-scheme: light)`):

| Inferred role | Hex |
|---|---|
| Light canvas | `#fff` |
| Light surface 1 | `#0000000d` (5 % black on white) |
| Light surface 2 | `#00000012` (~7 % black) |

### 2.2 Translucent whites (the signature trick)

Framer's depth comes from **white-on-black at low alpha**, not solid grays. These are the exact alphas in use:

| Token value | Computed | Use case |
|---|---|---|
| `#ffffff05` | white 2 % | Inset hairline on dark surface |
| `#ffffff0d` | white 5 % | Subtle divider |
| `#ffffff12` | white 7 % | Card border |
| `#ffffff14` | white 8 % | Card border (alt) |
| `#ffffff1a` | white 10 % | **Most common border** on dark — adopt this |
| `#ffffff26` | white 15 % | Button outline |
| `#fff3` | white 20 % | Disabled text |
| `#fff6` | white 40 % | Tertiary label |
| `#fff9` | white 60 % | Secondary body text |
| `#fffc` | white 80 % | Body text on dark |
| `#fff` | white 100 % | Primary heading on dark |

This 9-step alpha ramp on a single hue is **the core trick** of Framer's design language. A typical dark card might read as: text `#fff`, body `#fffc`, caption `#fff9`, hairline `#ffffff1a`, inset `#ffffff05`. No grays at all.

### 2.3 Brand & accent colors (rainbow)

| Inferred role | Hex | Where it's used |
|---|---|---|
| **Primary action** | `#09f` (`#0099ff`) | Link text color, focused border, brand hero glow — *the* Framer blue |
| Primary deep | `#05f` (`#0055ff`) | Deeper accent, button hover variant |
| Purple | `#60f` (`#6600ff`) | "AI" / "Vibe" category color |
| Bright violet | `#90f` (`#9900ff`) | "Animations" / "Effects" category |
| Magenta / hot pink | `#f06` (`#ff0066`) | "Marketing" / "Conversion" category |
| Red | `#f02` (`#ff0022`) | Error / destructive |
| Orange | `#fd7702` | "Live" status / warning warm |
| Yellow | `#fb0` (`#ffbb00`) | "Pro" badge / highlight |
| Cyan | `#2dd` (`#22dddd`) | "Real-time" / "Sync" category |
| Green | `#4cd963` | Success / "Online" |

These accent colors appear as **product category chips** and **single-pixel glows** (e.g. a button with shadow `0 4px 8px #09f3` — the cyan-blue is bled out as a 20 % halo). They are *not* used as page backgrounds.

### 2.4 Selection, link, and focus

```css
/* Link colors observed in inline styles */
--framer-link-text-color:        rgb(0, 153, 255);   /* #09f */
--framer-link-text-decoration:   underline;

/* Inferred from token usage */
--framer-text-primary:           #fff;
--framer-text-secondary:         #fffc;   /* white 80% */
--framer-text-tertiary:          #fff9;   /* white 60% */
```

No `::selection` rule was found in the captured CSS — the browser default is used.

### 2.5 Tailwind v4 `@theme` mapping

Because Framer's tokens are role-named, this block uses **role names** rather than copying the UUIDs:

```css
@theme {
  /* === Framer-derived dark palette === */

  /* Surfaces (dark elevation ramp) */
  --color-canvas:       #000000;
  --color-surface-1:    #080808;
  --color-surface-2:    #141414;
  --color-surface-3:    #171717;
  --color-surface-4:    #1d1d1d;
  --color-surface-5:    #1f1f1f;
  --color-surface-6:    #2e2e2e;

  /* Translucent white ramp (apply via .border-white/10 etc., or as raw vars) */
  --color-line-2:       rgb(255 255 255 / 0.02);
  --color-line-5:       rgb(255 255 255 / 0.05);
  --color-line-7:       rgb(255 255 255 / 0.07);
  --color-line-10:      rgb(255 255 255 / 0.10);
  --color-line-15:      rgb(255 255 255 / 0.15);

  /* Text on dark */
  --color-text:         #ffffff;
  --color-text-muted:   rgb(255 255 255 / 0.80);
  --color-text-soft:    rgb(255 255 255 / 0.60);
  --color-text-faint:   rgb(255 255 255 / 0.40);

  /* Primary action */
  --color-action:       #0099ff;
  --color-action-deep:  #0055ff;

  /* Category accents (use sparingly — 1 per content card/section) */
  --color-cat-purple:   #6600ff;
  --color-cat-violet:   #9900ff;
  --color-cat-magenta:  #ff0066;
  --color-cat-orange:   #fd7702;
  --color-cat-yellow:   #ffbb00;
  --color-cat-cyan:     #22dddd;
  --color-cat-green:    #4cd963;
  --color-cat-red:      #ff0022;
}
```

Project integration: append to a new `src/styles/tokens.framer.css` and `@import` *after* `tokens.css`; Tailwind classes like `bg-canvas`, `text-text-muted`, `border-line-10` will then exist.

---

## 3. Typography

### 3.1 Font stack

Framer.com uses Inter Variable as the default and exposes a long list of additional faces (Geist, Geist Mono, Instrument Sans, Instrument Serif, Inter Tight, Mona Sans, Roboto Flex, Space Grotesk, Azeret Mono, JetBrains Mono, VT323) — most of those are *available* but not actively rendered on the homepage. The active stack is:

| Variable | Family | Weights/axes | Role |
|---|---|---|---|
| `--framer-font-family` (default) | `'Inter Variable', 'Inter Variable Placeholder', sans-serif` | continuous (`wght 100–900`, `opsz 14–32`) | All body, UI, headings |
| Display (specific blocks) | `'Geist'` | 400, 500, 600 | Editor demo / code-flavoured copy |
| Display (italic emphasis) | `'Instrument Serif'` | 400 normal + italic | Emphasis flourishes |
| Display (heavy headlines) | `'Inter Tight'` | 700 | Reserved for very loud display headlines |

OpenType features applied via `font-feature-settings` (visible in inline styles):

```
'cv11' on, 'cv06' on, 'ss03' on, 'ss07' on, 'cv01' on, 'cv09' on
```

These are Inter's "alternate character" set: open-counter `g`, cleaner `i`/`l`, simplified `1` — **the** Inter UI variant. If you adopt Inter, copy this feature-settings string verbatim.

**Variable axes used in inline styles:**

```css
font-variation-settings: "opsz" 24, "wght" 490;   /* hero pill */
font-variation-settings: "opsz" 24, "wght" 500;   /* button label */
font-variation-settings: "opsz" 24, "wght" 700;   /* display */
```

The `opsz` (optical size) axis is pinned at **24** for almost every text element — Framer uses Inter's "Display" optical-size variant even for body copy. This makes small text feel slightly more open and headlines slightly tighter than the static-weight Inter most projects ship.

### 3.2 Type scale (px values found in static rules)

| px | Likely role |
|---|---|
| 12 | Footnote, status pill |
| 14 | Caption, nav link |
| 15 | Secondary label |
| 16 | Body |
| 18 | Lead |
| 20 | Subhead |
| 24 | h4 / large body |
| 36 | h3 |
| 42 | h2 small |
| 48 | h2 |
| 54 | Display sm |
| 61.5 / 62 | Display md |
| 84 / 85 | Display lg |
| 110 | **Hero ceiling** |

Most type sizes on the live page come from inline `--framer-font-size` overrides per component, not from Tailwind utility classes — so the static values above understate the true variability. The takeaway is the **shape of the scale**: 12-14-16-18-20-24, then a *gap*, then 36-48-62-84-110. There are no 26 / 28 / 30 / 32 px sizes in active use.

### 3.3 Line-heights & letter-spacing

| Value | Where applied |
|---|---|
| `1.4em` | Body / pills (observed `--framer-line-height: 1.4em`) |
| `1` | Display (no leading) — implied for 110 px hero |
| `0px` | Default letter-spacing — Framer never applies negative tracking even on display |

This is unusual: most modern dark-themed sites use negative letter-spacing on display (-0.02 em or so). Framer does **not** — Inter's intrinsic kerning at `wght 700, opsz 24` is tight enough.

### 3.4 Tailwind v4 `@theme` for typography

```css
@theme {
  --font-sans: 'Inter Variable', 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-display: 'Inter Tight', 'Inter Variable', 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-mono: 'Geist Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace;

  /* Static type scale — match Framer's gap pattern */
  --text-xs:   0.75rem;     /* 12 */
  --text-sm:   0.875rem;    /* 14 */
  --text-base: 1rem;        /* 16 */
  --text-lg:   1.125rem;    /* 18 */
  --text-xl:   1.25rem;     /* 20 */
  --text-2xl:  1.5rem;      /* 24 */
  --text-4xl:  2.25rem;     /* 36 */
  --text-5xl:  3rem;        /* 48 */
  --text-6xl:  3.875rem;    /* 62 */
  --text-7xl:  5.25rem;     /* 84 */
  --text-8xl:  6.875rem;    /* 110 — hero ceiling */
}
```

Notice: no `text-3xl` (30 px). Framer skips it entirely. If you adopt this scale, decide whether to keep `text-3xl` or follow the gap.

### 3.5 Inter Variable wiring (Astro)

Inter Variable is a *single* file with continuous weight + optical-size axes. Load it once via Google Fonts (which serves the variable build) or self-host:

```astro
---
// src/layouts/BaseLayout.astro — head
---
<head>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Inter+Tight:wght@700&display=swap" />
</head>
```

Then in `global.css`:

```css
:root {
  /* Match Framer's optical-size pinning on UI text */
  font-variation-settings: "opsz" 24;
  font-feature-settings: 'cv11' on, 'cv06' on, 'ss03' on, 'ss07' on, 'cv01' on, 'cv09' on;
}

/* Use precise weights — Framer goes 490/500/530, not just 400/500 */
.text-ui-medium { font-weight: 490; }
.text-ui-bold   { font-weight: 530; }
.text-display   { font-weight: 700; font-family: var(--font-display); }
```

---

## 4. Spacing & Layout

### 4.1 Base unit

No explicit `--spacing` token is exposed (it's not Tailwind v4 — it's hand-rolled CSS). Observed gap and padding values cluster around **multiples of 5** (5, 10, 15, 20, 25, 30, 40, 100), with occasional non-grid values (11, 38, 39, 47) where designs were nudged by eye.

If you adopt this language, two reasonable choices:

- **Strict 4-px grid** (Tailwind default): `space-2.5` = 10 px, `space-5` = 20 px, etc. Closest match.
- **Custom 5-px grid**: redefine `--spacing: 0.3125rem` (5 px), then `space-2` = 10, `space-3` = 15, `space-4` = 20, `space-6` = 30. Matches Framer exactly.

The project's existing `--space-*` scale in [tokens.css](src/styles/tokens.css) is 4/8/12/16/24/32/48/80 — also 4-px-based, so keep it.

### 4.2 Container widths

Three container widths observed in the cascade:

| px | Use |
|---|---|
| 1000 | Narrow inner content (article body) |
| 1200 / 1199 | **Default desktop max-width** — most sections cap here |
| 1400 | Widest container (hero + footer rare) |

Compare to this project's `--container-max: 1440 px`. Framer is slightly narrower (1200) for content, identical (1400) for hero. Either keep 1440 or adopt 1200 for a visibly tighter feel.

### 4.3 Section vertical rhythm

Padding values like `0 0 200px` (200 px bottom margin) and explicit `padding: 0 0 30px` / `0 0 20px` are common — sections vary their bottom padding heavily rather than using a single rhythm token. Top padding tends to be 100–200 px on hero, 60–80 px on subsequent sections.

The existing `--space-section: 80 px` is fine; for the Framer feel, double it on hero blocks (`160 px` / `200 px` top pad).

### 4.4 Border-radius scale (frequency-ranked)

Sorted by how many distinct rules use each value:

| Radius | Uses | Role |
|---|---|---|
| **8 px** | 45 | **Default** — every button, card, badge, chip, image |
| 10 px | 15 | Slight emphasis (CTA card) |
| 15 px | 7 | Section card / large block |
| 100 px | 6 | **Pill** (tag, status indicator) |
| 20 px | 4 | Hero figure / large frame |
| 6 px | 3 | Tight (inline icon button) |
| 18, 5, 2 px | 2 | Edge cases |
| 4 px | 1 | Micro (input chevron) |

**Adopt `8 px` as the project's default radius if matching Framer.** Reserve `100 px` for true pills (status, tag, avatar). The existing project radii (`--r-md: 8 px`, `--r-pill: 9999 px`) already match.

### 4.5 The "framed canvas" pattern

Framer.com does **not** use the body-padded-around-an-inset-card pattern (the fiftyfiveandfive signature). Pages are edge-to-edge: the body is `#000`, sections fill width, content is centered via inner containers (1200 px max). This is closer to the project's existing layout than the fiftyfiveandfive style.

---

## 5. Breakpoints

Framer ships a **3-tier responsive system**, expressed in mobile-first `@media` rules:

| Tier | Range | Rule |
|---|---|---|
| Mobile | 0 – 809 px | `@media (max-width: 809.98px)` or `(max-width: 809px) and (min-width: 0)` |
| Tablet | 810 – 1199 px | `@media (min-width: 810px) and (max-width: 1199.98px)` |
| Desktop | ≥ 1200 px | default (no media query) |

Plus `@media (prefers-color-scheme: dark)` to swap a *light* fallback palette when the user prefers light. (Framer is dark-first; light is the override.)

Tailwind v4 mapping:

```css
@theme {
  --breakpoint-md: 810px;    /* tablet starts */
  --breakpoint-lg: 1200px;   /* desktop starts */
}
```

This is **2 breakpoints**, not 5. If adopting, drop the `sm` (640) and `xl` (1280) and `2xl` (1536) breakpoints — Framer doesn't use them.

---

## 6. Components

Framer's CSS is auto-generated (one class per component), so there's no shared `.btn` rule to copy. Instead, here are the **patterns** observed across multiple components.

### 6.1 Button / link pattern

```css
/* Inferred from inline styles + typical Framer button structure */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;             /* sm: 8 12  ·  md: 10 16  ·  lg: 14 22 */
  border-radius: 8px;             /* 100px on pill variant */
  background: var(--color-canvas);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-variation-settings: "opsz" 24, "wght" 500;
  font-size: 14px;
  line-height: 1.4em;
  border: 1px solid var(--color-line-15);
  transition: color 0.2s cubic-bezier(0.44, 0, 0.56, 1);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1) inset;
}
.btn--primary {
  background: var(--color-action);
  color: #fff;
  border-color: transparent;
  box-shadow: 0 1px 2px #0099ff26, 0 2px 4px #09f3;   /* signature blue glow */
}
.btn--primary:hover {
  box-shadow: 0 4px 8px #09f3;
}
.btn--ghost {
  background: transparent;
  border-color: var(--color-line-10);
}
.btn--ghost:hover {
  background: var(--color-surface-2);
}
```

Key observations:

- **Glow on primary button via box-shadow alone.** No filter/halo — just two stacked shadows in the brand color at low alpha.
- **Inset hairline.** Most pressed-into-surface buttons have `inset 0 0 0 1px #ffffff1a` to look "embossed" against the dark surface.
- **Variable weight.** Buttons set `font-variation-settings: "wght" 500` (or 490) directly, not a static weight class.
- **No active-scale.** Unlike fiftyfiveandfive's 0.98 scale on press, Framer buttons stay still — relying on color/shadow change for feedback.

### 6.2 Card pattern

```css
.card {
  background: var(--color-surface-2);            /* #141414 */
  border-radius: 8px;
  padding: 20px;
  box-shadow:
    0 2px 4px rgba(0, 0, 0, 0.10),
    0 1px rgba(0, 0, 0, 0.05),
    0 0 0 1px rgba(255, 255, 255, 0.15);          /* hairline */
  transition: transform 0.3s cubic-bezier(0.44, 0, 0.56, 1);
}
.card:hover { transform: translateY(-2px); }      /* subtle, not 8 px like fiftyfive */
```

The 3-stop layered shadow is the signature: a *real* drop shadow (10 % black) + a *contact* shadow (5 % black, 1 px) + a *hairline* (15 % white). On dark surfaces this reads as a card "sitting on" the canvas with a clean light edge — no border, no glow.

### 6.3 Pill / status badge

```css
.pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 100px;
  background: var(--color-surface-2);
  color: var(--color-text);
  font-size: 12px;
  font-variation-settings: "opsz" 24, "wght" 490;
  border: 1px solid var(--color-line-10);
}
.pill--primary { background: var(--color-canvas); color: var(--color-action); border-color: transparent; }
.pill--green   { background: rgba(76, 217, 99, 0.15); color: var(--color-cat-green); }
.pill--purple  { background: rgba(102, 0, 255, 0.15); color: var(--color-cat-purple); }
```

The "tag with hot accent color" pattern uses the **15 % alpha of the accent** for the background and the **full accent** for the text. This produces a high-contrast read without a solid color block.

### 6.4 Glassmorphism overlay

Used for floating navbar, dropdown panel, and CMS toolbar:

```css
.overlay {
  background: rgba(20, 20, 20, 0.6);             /* surface-2 at 60% */
  backdrop-filter: blur(10px);                   /* 5 / 8 / 10 px observed */
  border: 1px solid var(--color-line-10);
  border-radius: 12px;
}
```

`backdrop-filter` blurs are 5, 8, or 10 px. Use 5 px for cursor-attached tooltips, 8 px for dropdown menus, 10 px for fullwidth headers.

### 6.5 Hero block (signature pattern)

Inferred from the homepage structure:

```html
<section class="hero">
  <div class="hero-banner-pill"><!-- "State of Sites '26 — Unlock the report now" --></div>
  <h1 class="hero-title">Frame your<br>perfect site</h1>
  <div class="hero-cta-group">
    <button class="btn btn--primary">Start for free</button>
    <button class="btn btn--ghost">View live demo</button>
  </div>
</section>
```

```css
.hero { padding: 160px 24px 80px; }
@media (min-width: 810px) { .hero { padding: 200px 40px 120px; } }

.hero-banner-pill {
  display: inline-flex;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 100px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--color-line-10);
  font-size: 14px;
  margin-bottom: 32px;
}

.hero-title {
  font-family: var(--font-display);
  font-size: clamp(48px, 9vw, 110px);             /* matches static range */
  font-variation-settings: "opsz" 24, "wght" 700;
  line-height: 1;
  letter-spacing: 0;
  color: #fff;
  margin: 0 0 24px;
}
```

The hero pill above the headline carries a *very subtle* white-4% background — almost invisible but provides separation from the canvas. Don't darken it; that's the look.

### 6.6 Form input

```css
input, textarea, select {
  background: var(--color-surface-2);
  color: var(--color-text);
  border: 1px solid var(--color-line-10);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 14px;
  transition: border-color 0.2s cubic-bezier(0.44, 0, 0.56, 1);
}
input:focus {
  outline: none;
  border-color: var(--color-action);
  box-shadow: 0 0 0 3px rgba(0, 153, 255, 0.2);
}
input::placeholder { color: var(--color-text-soft); }
```

The 3-px focus ring at 20 % alpha is the same "halo" as the primary button — consistent throughout the system.

### 6.7 Astro snippet — Framer-flavoured Button

Save as `src/components/ui/ButtonFramer.astro`:

```astro
---
export interface Props {
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'ghost' | 'pill';
  size?: 'sm' | 'md' | 'lg';
  external?: boolean;
  class?: string;
}
const {
  href, type = 'button',
  variant = 'primary', size = 'md',
  external = false, class: klass = ''
} = Astro.props;
const Tag = href ? 'a' : 'button';
const externalAttrs = external && href?.startsWith('http')
  ? { target: '_blank', rel: 'noopener noreferrer' } : {};
---
<Tag
  {...href ? { href } : { type }}
  class:list={['btn', `btn-${variant}`, `btn-${size}`, klass]}
  {...externalAttrs}
><slot /></Tag>

<style>
  .btn {
    display: inline-flex; align-items: center; justify-content: center;
    gap: 6px;
    font-family: var(--font-sans);
    font-variation-settings: "opsz" 24, "wght" 500;
    line-height: 1.4em;
    border: 1px solid transparent;
    transition: color .2s cubic-bezier(.44, 0, .56, 1),
                background-color .2s cubic-bezier(.44, 0, .56, 1),
                box-shadow .2s cubic-bezier(.44, 0, .56, 1);
    cursor: pointer;
  }
  .btn-sm  { padding: 8px 12px;  font-size: 12px; border-radius: 6px; }
  .btn-md  { padding: 10px 16px; font-size: 14px; border-radius: 8px; }
  .btn-lg  { padding: 14px 22px; font-size: 16px; border-radius: 10px; }
  .btn-pill { border-radius: 100px; padding: 6px 12px; font-size: 12px; }

  .btn-primary {
    background: var(--color-action, #0099ff);
    color: #fff;
    box-shadow: 0 1px 2px rgba(0,153,255,0.15), 0 2px 4px rgba(0,153,255,0.20);
  }
  .btn-primary:hover { box-shadow: 0 4px 8px rgba(0,153,255,0.20); }

  .btn-ghost {
    background: transparent;
    color: var(--color-text, #fff);
    border-color: rgba(255,255,255,0.10);
  }
  .btn-ghost:hover { background: rgba(20,20,20, 1); }

  .btn:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px rgba(0,153,255,0.2);
  }
  .btn:disabled { opacity: .5; cursor: not-allowed; }
</style>
```

---

## 7. Iconography & Imagery

- **No icon font.** Icons are inline SVG, monoline (1.5 px stroke), `currentColor` fill so they inherit text color.
- **Image rounding.** Hero images use `border-radius: 20 px` with `overflow: hidden` so internal content respects the rounding. Smaller thumbnails: `8 px`.
- **Aspect ratios.** Hero figures use `aspect-ratio: 16 / 10` (slightly taller than 16/9). Card thumbs use 4 / 3.
- **Image hover.** No scale-on-hover. Static images, except for cards which lift via `translateY(-2px)`.

---

## 8. Motion & Micro-interactions

### 8.1 The single easing

```css
--ease: cubic-bezier(0.44, 0, 0.56, 1);
```

Slightly snappier than Tailwind's `cubic-bezier(0.4, 0, 0.2, 1)`. Apply to **everything** — color, transform, opacity, shadow.

### 8.2 Durations observed

- `0.2s` — color / background changes (most interactions)
- `0.3s` — transform / opacity (card hover, section reveal)
- `10ms` — `__framer-blink-input` keyframe (rapid blink for editor cursor)

That's the entire vocabulary. No 150 / 250 / 500 ms tokens like the other systems.

### 8.3 Keyframes shipped

Only **one** real keyframe in the bundle:

```css
@keyframes __framer-blink-input { /* used for input cursor */ }
```

Everything else is direct `transition: …` on hover — no scroll-triggered staggers, no entrance fades baked into CSS. Framer drives those through its runtime JS (Framer Motion under the hood).

### 8.4 If you want the Framer feel without their runtime

Use GSAP (already in this project) with these defaults:

```ts
import { gsap } from 'gsap';
gsap.defaults({
  ease: 'power3.out',                                  // approximates cubic-bezier(.44,0,.56,1)
  duration: 0.3,
});
```

Or in CSS:

```css
:root {
  --duration: 0.2s;
  --duration-slow: 0.3s;
  --ease: cubic-bezier(0.44, 0, 0.56, 1);
}
.transition-default { transition: all var(--duration) var(--ease); }
```

---

## 9. Tailwind v4 `@theme` Mapping (copy-pasteable)

Save as `src/styles/tokens.framer.css`:

```css
/* framer.com-derived tokens — additive to tokens.css */
@theme {
  /* Surfaces (dark elevation ramp) */
  --color-canvas:       #000000;
  --color-surface-1:    #080808;
  --color-surface-2:    #141414;
  --color-surface-3:    #171717;
  --color-surface-4:    #1d1d1d;
  --color-surface-5:    #1f1f1f;
  --color-surface-6:    #2e2e2e;

  /* Translucent white ramp — borders, dividers */
  --color-line-2:    rgb(255 255 255 / 0.02);
  --color-line-5:    rgb(255 255 255 / 0.05);
  --color-line-7:    rgb(255 255 255 / 0.07);
  --color-line-10:   rgb(255 255 255 / 0.10);
  --color-line-15:   rgb(255 255 255 / 0.15);

  /* Text on dark */
  --color-text:        #ffffff;
  --color-text-muted:  rgb(255 255 255 / 0.80);
  --color-text-soft:   rgb(255 255 255 / 0.60);
  --color-text-faint:  rgb(255 255 255 / 0.40);

  /* Action + accents */
  --color-action:       #0099ff;
  --color-action-deep:  #0055ff;
  --color-cat-purple:   #6600ff;
  --color-cat-violet:   #9900ff;
  --color-cat-magenta:  #ff0066;
  --color-cat-orange:   #fd7702;
  --color-cat-yellow:   #ffbb00;
  --color-cat-cyan:     #22dddd;
  --color-cat-green:    #4cd963;
  --color-cat-red:      #ff0022;

  /* Type */
  --font-sans:    'Inter Variable', 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-display: 'Inter Tight', 'Inter Variable', ui-sans-serif, system-ui, sans-serif;
  --font-mono:    'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace;

  /* Type scale (Framer's gap pattern: skip 30 / 28) */
  --text-xs:   0.75rem;
  --text-sm:   0.875rem;
  --text-base: 1rem;
  --text-lg:   1.125rem;
  --text-xl:   1.25rem;
  --text-2xl:  1.5rem;
  --text-4xl:  2.25rem;
  --text-5xl:  3rem;
  --text-6xl:  3.875rem;
  --text-7xl:  5.25rem;
  --text-8xl:  6.875rem;

  /* Radius (8 px is dominant) */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 10px;
  --radius-xl: 15px;
  --radius-2xl: 20px;
  --radius-pill: 100px;

  /* Motion */
  --ease: cubic-bezier(0.44, 0, 0.56, 1);

  /* Breakpoints — Framer uses 2, not 5 */
  --breakpoint-md: 810px;
  --breakpoint-lg: 1200px;
}

:root {
  --background: var(--color-canvas);
  --foreground: var(--color-text);
  font-variation-settings: "opsz" 24;
  font-feature-settings: 'cv11' on, 'cv06' on, 'ss03' on, 'ss07' on, 'cv01' on, 'cv09' on;
}
```

Then in [global.css](src/styles/global.css):

```css
@import 'tailwindcss';
@import './tokens.css';            /* existing BMW tokens — keep */
@import './tokens.framer.css';     /* NEW — Framer dark overlay */
```

---

## 10. Astro Component Patterns

### 10.1 Dark-canvas page layout

```astro
---
// src/layouts/DarkLayout.astro
import BaseLayout from './BaseLayout.astro';
const { title } = Astro.props;
---
<BaseLayout title={title}>
  <body class="bg-canvas text-text antialiased">
    <slot />
  </body>
</BaseLayout>
```

```css
/* In global.css */
html, body { background: var(--color-canvas); color: var(--color-text); }
```

No outer gutter, no inset card — pages fill the viewport.

### 10.2 Hero block

```astro
---
// src/components/sections/HeroFramer.astro
const { headline, subline, banner, ctaPrimary, ctaSecondary } = Astro.props;
---
<section class="hero">
  {banner && (
    <a href={banner.href} class="banner-pill">
      <span>{banner.text}</span>
      <span class="text-action">{banner.cta}</span>
    </a>
  )}

  <h1 class="hero-title" set:html={headline} />
  {subline && <p class="hero-subline">{subline}</p>}

  <div class="hero-ctas">
    {ctaPrimary && <a href={ctaPrimary.href} class="btn btn-primary btn-md">{ctaPrimary.label}</a>}
    {ctaSecondary && <a href={ctaSecondary.href} class="btn btn-ghost btn-md">{ctaSecondary.label}</a>}
  </div>
</section>

<style>
  .hero {
    max-width: 1200px;
    margin: 0 auto;
    padding: 160px 24px 80px;
    text-align: center;
  }
  @media (min-width: 810px) { .hero { padding: 200px 40px 120px; } }

  .banner-pill {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 6px 12px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--color-line-10);
    border-radius: 100px;
    font-size: 14px;
    color: var(--color-text);
    margin-bottom: 32px;
  }
  .text-action { color: var(--color-action); }

  .hero-title {
    font-family: var(--font-display);
    font-size: clamp(48px, 9vw, 110px);
    font-variation-settings: "opsz" 24, "wght" 700;
    line-height: 1;
    letter-spacing: 0;
    color: var(--color-text);
    margin: 0 0 24px;
  }
  .hero-subline {
    font-size: 18px;
    color: var(--color-text-muted);
    max-width: 600px;
    margin: 0 auto 40px;
    line-height: 1.5;
  }
  .hero-ctas { display: inline-flex; gap: 12px; }
</style>
```

### 10.3 Card grid with hairline shadows

```astro
---
const { items } = Astro.props;
---
<section class="grid">
  {items.map(item => (
    <article class="card">
      <h3 class="card-title">{item.title}</h3>
      <p class="card-body">{item.body}</p>
      {item.tag && <span class={`pill pill-${item.tag.color}`}>{item.tag.label}</span>}
    </article>
  ))}
</section>

<style>
  .grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 16px;
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 24px;
  }
  @media (min-width: 810px) { .grid { grid-template-columns: repeat(2, 1fr); } }
  @media (min-width: 1200px) { .grid { grid-template-columns: repeat(3, 1fr); gap: 20px; } }

  .card {
    background: var(--color-surface-2);
    border-radius: 8px;
    padding: 20px;
    box-shadow:
      0 2px 4px rgba(0, 0, 0, 0.10),
      0 1px rgba(0, 0, 0, 0.05),
      0 0 0 1px var(--color-line-15);
    transition: transform 0.3s var(--ease);
  }
  .card:hover { transform: translateY(-2px); }
  .card-title { font-size: 20px; font-variation-settings: "wght" 600; margin: 0 0 8px; color: var(--color-text); }
  .card-body  { font-size: 14px; color: var(--color-text-muted); margin: 0 0 16px; }

  .pill {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 4px 10px;
    border-radius: 100px;
    font-size: 12px;
    font-variation-settings: "opsz" 24, "wght" 490;
  }
  .pill-green { background: rgba(76, 217, 99, 0.15); color: var(--color-cat-green); }
  .pill-purple{ background: rgba(102, 0, 255, 0.15); color: var(--color-cat-purple); }
  .pill-cyan  { background: rgba(34, 221, 221, 0.15); color: var(--color-cat-cyan); }
</style>
```

### 10.4 Glass header (sticky + backdrop-blur)

```astro
<header class="site-header">
  <a href="/" class="logo">…</a>
  <nav>…</nav>
  <a href="/login" class="btn btn-ghost btn-sm">Log in</a>
</header>

<style>
  .site-header {
    position: sticky; top: 0; z-index: 50;
    display: flex; align-items: center; justify-content: space-between;
    padding: 12px 24px;
    background: rgba(20, 20, 20, 0.6);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--color-line-10);
  }
</style>
```

The 60 % opaque charcoal + 10 px blur is the exact recipe for the Framer header.

---

## 11. Reconciliation across the three systems

Side-by-side comparison of all three design languages now documented for this project.

| Concept | Existing BMW [tokens.css](src/styles/tokens.css) | fiftyfiveandfive [STYLE_GUIDE.md](STYLE_GUIDE.md) | framer.com (this doc) |
|---|---|---|---|
| Page background | `#fff` (light) | `#f5f2e2` (cream-100) | `#000` (pure black) |
| Primary text | `#262626` | `#1a1c20` (charcoal) | `#fff` (pure white) |
| Action color | `#1c69d4` (BMW Blue) | `#ff5200` (orange) | `#0099ff` (cyan-blue) |
| Body font | Inter 300 | PP Neue Montreal 400 → Inter 400 | Inter Variable, opsz 24, wght 490 |
| Display font | Inter 700 | PP Gosha Sans 400 → Switzer 600 | Inter Tight 700 / Inter Variable wght 700 |
| Default radius | 8 px | 12 / 16 / 20 px chunky | 8 px (dominant) |
| Button radius | **0 px** (rectangular) | 12 / 16 / 20 px (size-scaled) | 6 / 8 / 10 px (size-scaled) |
| Button glow | none | none | **brand glow `0 4px 8px #09f3`** |
| Card depth | flat / 1 px hairline | flat | **layered shadow + hairline** signature |
| Border style | solid hairline | solid hairline | **translucent white at 5/10/15 %** signature |
| Texture | none | 15 % SVG noise | none |
| Backdrop blur | none | none | 5 / 8 / 10 px on overlays |
| Section padding | 80 px (`--space-section`) | inline 64–128 px | inline 80–200 px |
| Container width | 1440 px | 1152 px (72rem) | 1200 px |
| Breakpoints | (none defined) | 5 (sm/md/lg/xl/2xl) | **2** (md=810, lg=1200) |
| Easing | `cubic-bezier(0.22, 1, 0.36, 1)` | `cubic-bezier(0, 0, 0.2, 1)` | `cubic-bezier(0.44, 0, 0.56, 1)` |
| Type scale gaps | 13–14–16–18–20–24–32–48–64 | xs–sm–base–lg–xl–2xl–…–7xl | **skips 30/28**; jumps 24 → 36 → 48 → 62 → 84 → 110 |
| Color philosophy | **monochrome + 1 action color** | **2 surface colors + 1 action** | **8 category accents + 1 action + alpha-only borders** |
| Mood | corporate, editorial light | warm, editorial, AI-agency | **dark, dense, dev-tool** |

### 11.1 Are these compatible?

- **Framer + BMW**: incompatible. BMW is light/rectangular/blue; Framer is dark/rounded/cyan. Pick one for the project; flipping between them mid-page would look broken.
- **Framer + fiftyfiveandfive**: incompatible for the same reason (light cream vs pure black). However, the *backdrop-blur header* and *layered hairline shadows* could be borrowed into either light system.
- **All three together**: only as a *catalogue* — keep all three docs as reference; pick one to actually drive the project.

### 11.2 What to lift from Framer regardless of base system

These three patterns are stylistically neutral enough to adopt without committing to dark mode:

1. **Layered hairline shadow on cards** (`0 2px 4px rgba(0,0,0,.10), 0 1px rgba(0,0,0,.05), 0 0 0 1px rgba(0,0,0,.08)` for light mode). Visually crisper than a solid border.
2. **Variable-font weight tuning.** Switch Inter to its variable build, set `font-variation-settings: "opsz" 24` globally, use precise weights (490, 530, 700) instead of 300/400/500.
3. **The `cubic-bezier(0.44, 0, 0.56, 1)` easing.** Snappier than the project's current easing on hover/transitions — try it on buttons and cards before committing.

### 11.3 Migration order if going full Framer-dark

1. Add `tokens.framer.css` (additive). No visual change yet.
2. Switch `--canvas` from `#fff` to `#000` and `--ink` from `#262626` to `#fff` in `tokens.css`. **Big bang** — every component flips at once. Audit text-on-image readability.
3. Replace 1 px solid borders with `1px solid rgba(255,255,255,0.1)` everywhere.
4. Adopt the 3-stop layered shadow on all card-shaped surfaces.
5. Switch Inter from static 300/400/700 to Inter Variable; pin `opsz` to 24 globally.
6. Update primary action color: BMW Blue → `#0099ff`. Audit logos / hero copy.
7. Add backdrop-blur to fixed/sticky headers.
8. Drop the 5-breakpoint Tailwind default down to 2 breakpoints (md/lg only).

---

## 12. Sources & Verification

### 12.1 What was inspected

| Source | Method | Captured |
|---|---|---|
| <https://www.framer.com/> | `curl -sLk --tls-max 1.2` → 3.0 MB HTML | Inline `<style data-framer-font-css>`, `<style data-framer-css-ssr-minified>`, `<style data-framer-html-style>` blocks |
| `<style data-framer-css-ssr-minified>` | `awk` extraction → 527 KB CSS | All token definitions, all @media rules, all class definitions |

Date of capture: **2026-04-29**. Framer's atomic CSS is regenerated on every build (token UUIDs may rotate); to refresh:

```bash
curl -sLk --tls-max 1.2 https://www.framer.com/ -A "Mozilla/5.0" -o /tmp/framer.html
awk 'BEGIN{found=0} /<style data-framer-css-ssr-minified/{found=1; sub(/^.*<style data-framer-css-ssr-minified[^>]*>/,""); print; next} found && /<\/style>/{sub(/<\/style>.*$/,""); print; found=0; exit} found' /tmp/framer.html > /tmp/framer.css

grep -oE -- '--token-[a-f0-9-]+:#[0-9a-fA-F]+[a-fA-F0-9]*' /tmp/framer.css | sort -u
grep -oE 'border-radius:[0-9]+px' /tmp/framer.css | sort | uniq -c | sort -rn
```

### 12.2 Caveats specific to Framer

- **Token names are UUIDs.** I inferred semantic roles (canvas, surface-1, action, etc.) from cascade context. A different inspector might bucket them differently.
- **Component CSS is per-instance.** Framer compiles each component to its own class — there is no shared `.btn` rule. The button pattern in §6.1 is *reconstructed* from observed inline-style + class-rule pairs, not lifted verbatim.
- **No external icon library.** Icons are bespoke SVG, so I can't link to one — re-create with Lucide / Heroicons in a similar weight (1.5 px stroke).
- **Many fonts loaded ≠ many fonts used.** The page declares 11 font families but renders ~4 of them (Inter Variable + Geist + Instrument Serif + Inter Tight). The rest are probably reserved for editor previews.

### 12.3 Provenance summary

```
Documented:
  - 67 unique color hex tokens (deduped to ~30 semantic roles)
  - 9-step translucent-white alpha ramp (the signature)
  - 16-step type scale (12 → 110 px) with intentional gaps
  - 4 active fonts (Inter Variable, Geist, Instrument Serif, Inter Tight)
  - 2 breakpoints (md=810, lg=1200) — half the usual count
  - 11 distinct radius values (8 px dominates, 100 px for pills)
  - 16 box-shadow patterns (3-stop layered hairline is canonical)
  - 3 backdrop-blur values (5 / 8 / 10 px)
  - 1 shared easing (cubic-bezier(0.44, 0, 0.56, 1))
  - 2 transition durations (200 ms / 300 ms)
Existing BMW + fiftyfiveandfive systems: untouched.
Conflicts flagged: 16 rows in §11; this system is dark-themed and incompatible with the others as a base.
```
