# STYLE_GUIDE.md

Design language reference distilled from <https://fiftyfiveandfive.com/>, adapted for the **Solusi Dapur Restoran** project (Astro 5 + Tailwind v4 + GSAP + Lenis).

> **How to read this doc.** Each token block lists the value as it appears in fiftyfiveandfive.com's compiled stylesheet (verified by fetching `/css/main.min.*.css` directly), then how it should be expressed in this project. The new tokens are *additive* — they sit alongside the existing BMW-inspired tokens in [src/styles/tokens.css](src/styles/tokens.css) and do not overwrite them. Section 11 reconciles the two systems.
>
> **Source data.** Raw HTML head + bundled CSS were captured with `curl` on 2026-04-29 and parsed locally. Tailwind `v4.1.18` is the framework on the source site (same major version as this project).

---

## 1. Overview & Design Principles

Fiftyfiveandfive.com presents itself as an editorial AI agency: warm, confident, and unhurried. The visual signature is a **cream-on-charcoal contrast** wrapped inside a **rounded inset card** — the body has a 12px gutter on every side and the page content sits inside a `rounded-xl` cream panel that *appears framed* against a darker chrome. Headlines are oversized (clamp up to 4.5 rem / 72 px), set in a slightly geometric display face, and paired with a clean grotesque body. Orange (`#ff5200`) is the only chromatic accent — used sparingly for primary CTAs, focus rings, and selection.

The brand's tagline encodes the philosophy: *"55 minutes defining the problem, 5 minutes solving it."* Visually that translates to:

- **Generous whitespace** — sections breathe, never feel scrolled past.
- **Few colors, strong contrast** — cream surfaces, charcoal type, orange to mark intent.
- **Soft geometry** — every surface that touches another is rounded (12 → 24 px radii), no sharp corners except in print.
- **Animation as punctuation, not decoration** — staggered fade-up entrances on first paint, hover lifts of 4–8 px, no parallax shimmer or shimmer-loaders.

This contrasts sharply with the project's existing BMW-corporate tokens (rectangular 0 px buttons, BMW Blue accent, Inter type). Treat this guide as the *target* palette/system if a redesign is desired; until that decision is made, both systems can coexist as documented in §11.

---

## 2. Color Palette

All values lifted directly from the source site's compiled `:root` `@theme` block. Hex codes are exact.

### 2.1 Brand surfaces

| Token | Hex | Role | When to use |
|---|---|---|---|
| `--color-cream-50` | `#faf9f4` | Lightest cream | Footer band, soft-secondary surfaces sitting on cream-100 |
| `--color-cream-100` | `#f5f2e2` | **Default page background** | The main canvas — every page starts on this |
| `--color-cream-200` | `#ebe7d3` | Warm border / accent fill | Hairlines, divider blocks, content shelves on cream-100 |
| `--color-cream-200/50` | `color-mix(oklab, #ebe7d3 50%, transparent)` | Translucent warm tint | Subtle overlays |
| `--color-tan` | `#f3c892` | Warm peach accent | Tag pills, decorative shelf labels, chips |

### 2.2 Brand ink (dark)

| Token | Hex | Role |
|---|---|---|
| `--color-charcoal` | `#1a1c20` | Primary text, dark hero band, secondary button fill |
| `--color-charcoal-light` | `#2a2c30` | Charcoal hover, nested card on charcoal hero |
| `--color-charcoal/40` | `color-mix(oklab, #1a1c20 40%, transparent)` | Placeholder text |
| `--color-black` / `--color-white` | `#000` / `#fff` | Used only on `text-white` over charcoal |

### 2.3 Action color

| Token | Hex | Role |
|---|---|---|
| `--color-orange` | `#ff5200` | **Sole accent.** Primary CTA fill, focus ring, `::selection`, scroll-progress dot |
| `--color-orange-hover` | `#e64a00` | `:hover` for `.btn-primary` and the orange-bound interactives |

### 2.4 Selection & focus

```css
::selection { background-color: var(--color-orange); color: #fff; }
:focus-visible:not(input):not(textarea):not(select) {
  outline: 2px solid var(--color-orange);
  outline-offset: 2px;
}
input:focus, textarea:focus, select:focus {
  outline: none;
  border-color: var(--color-orange);
  box-shadow: none;
}
```

### 2.5 Tailwind v4 `@theme` mapping

Drop this into a new file (e.g. `src/styles/tokens.ff5.css`) and `@import` it from `global.css` *after* the existing `tokens.css` so it adds (not replaces) the brand color set:

```css
@theme {
  /* === fiftyfiveandfive.com palette === */
  --color-cream-50: #faf9f4;
  --color-cream-100: #f5f2e2;
  --color-cream-200: #ebe7d3;

  --color-charcoal: #1a1c20;
  --color-charcoal-light: #2a2c30;

  --color-orange: #ff5200;
  --color-orange-hover: #e64a00;

  --color-tan: #f3c892;
}
```

Page-level CSS variables (set on `:root`, not in `@theme`):

```css
:root {
  --background: #f5f2e2;            /* alias for cream-100 */
  --foreground: #1a1c20;            /* alias for charcoal */
  --hero-height: calc(100dvh - 24px); /* full viewport minus the 12px×2 outer gutter */
}
```

---

## 3. Typography

### 3.1 Font stack

Two custom commercial faces, both self-hosted as `woff2`, both `font-display: swap`, both preloaded.

| Variable | Family | Weights served | Role |
|---|---|---|---|
| `--default-font-family` | `'PP Neue Montreal'`, ui-sans-serif, system-ui, sans-serif | 400 (Book), 500 (Medium) | All body, navigation, paragraphs |
| `--font-accent` | `'PP Gosha Sans'`, ui-sans-serif, system-ui, sans-serif | 400 (Regular) | All buttons, hero display, `.font-gosha` utility, service pills |

Files served from `/fonts/PPNeueMontreal-Book.woff2`, `…-Medium.woff2`, `PPGoshaSans-Regular.woff2`. **These are licensed faces** — you cannot redistribute them. For this project, replace with the closest free analogues:

| Source face | Free analogue | Notes |
|---|---|---|
| PP Neue Montreal | **Inter** (already loaded) or **General Sans** (Fontshare, free) | Inter at weight 300/400/500 maps cleanly; General Sans is the stylistic twin |
| PP Gosha Sans | **Sora** (Google) or **PolySans** (paid) or **Switzer** (Fontshare, free) | Geometric humanist with that Gosha softness; Switzer 600 is the closest free match |

If you stick with Inter (already in [tokens.css:47](src/styles/tokens.css)), accept that headlines will read more "corporate Helvetica" than "warm editorial".

### 3.2 Type scale (Tailwind v4 defaults — unmodified by source site)

| Token | rem | px | Source-site usage |
|---|---|---|---|
| `--text-xs` | 0.75 | 12 | Footnotes, small caps |
| `--text-sm` | 0.875 | 14 | Captions, nav, button-sm |
| `--text-base` | 1 | 16 | Body |
| `--text-lg` | 1.125 | 18 | Lead paragraphs, button-md |
| `--text-xl` | 1.25 | 20 | Subheads |
| `--text-2xl` | 1.5 | 24 | h4 |
| `--text-3xl` | 1.875 | 30 | h3 |
| `--text-4xl` | 2.25 | 36 | h2 |
| `--text-5xl` | 3 | 48 | h1 secondary |
| `--text-6xl` | 3.75 | 60 | Display |
| `--text-7xl` | 4.5 | 72 | **Hero ceiling** |
| `--text-8xl` | 6 | 96 | Reserved (not used on home) |

### 3.3 Hero headline (signature class)

```css
.hero-title { font-size: clamp(2.5rem, 6.5vw, 4.5rem); }
/* Mobile inline override observed: clamp(1.75rem, 6.5vw, 4.5rem) on smaller breakpoint */
```

This is the only place on the site where `font-size` uses `clamp()` directly — every other size is a Tailwind utility (`text-5xl md:text-7xl` etc.). The `6.5vw` middle term is the design's tell: it stays huge on tablets.

### 3.4 Line-heights & letter-spacing

| Token | Value |
|---|---|
| `--leading-tight` | 1.25 |
| `--leading-snug` | 1.375 |
| `--leading-relaxed` | 1.625 |
| `--tracking-tight` | -0.025 em |
| `--tracking-wide` | 0.025 em |
| `--tracking-widest` | 0.1 em |

Inline bracket utilities are used for ultra-tight display headings: `leading-[0.95]`, `leading-[1.1]`, `leading-[1.2]`, `sm:leading-[0.9]`. Reach for these on hero copy where the default `leading-tight` (1.25) feels too airy.

### 3.5 Weights actually used

Only **400** and **500**. No 700, no italic, no condensed. Weight contrast is achieved by switching family (Gosha for display/buttons, Neue Montreal for body) — not by going heavier within a family.

```css
--font-weight-medium: 500;
--font-weight-semibold: 600;  /* defined but no .font-semibold rules observed */
```

---

## 4. Spacing & Layout Grid

### 4.1 Base unit

`--spacing: 0.25rem` — Tailwind v4 default (4 px). Every `p-*`, `m-*`, `gap-*` resolves to a multiple of 4 px.

### 4.2 The "framed page" pattern (signature)

The whole document is wrapped in a 12 px outer gutter and the content sits inside a single rounded card. This is the most identifiable structural choice on the site:

```html
<body class="antialiased text-charcoal">
  <div class="m-3">  <!-- 12px gutter on all four sides -->
    <div class="bg-cream-100 rounded-xl overflow-clip hero-height">
      <header class="site-header fixed top-0 left-0 right-0 z-50">
        <div class="bg-charcoal p-3 pb-0">…</div>
      </header>
      <main>…</main>
    </div>
  </div>
</body>
```

Key dimensions:

- Outer gutter: **12 px** (`m-3`) on every side.
- Inner panel radius: `rounded-xl` → resolves via the overridden scale to a chunky ~12 px corner; the design also uses `rounded-2xl` (16 px) and `rounded-3xl` (24 px) on inner cards.
- Hero panel min-height: `var(--hero-height)` = `calc(100dvh - 24px)` (viewport minus the two 12 px gutters).

If reproducing this on Solusi Dapur Restoran, decide whether to keep the project's existing edge-to-edge pages or adopt this framed look — they're stylistically incompatible.

### 4.3 Container widths

Source uses Tailwind v4 `.container` with the standard breakpoint-bound max-widths plus one custom inner-shell at `--container-6xl: 72rem` (1152 px) for the hero banner wrap.

```
--container-md: 28rem    (448 px)
--container-lg: 32rem    (512 px)
--container-xl: 36rem    (576 px)
--container-2xl: 42rem   (672 px)
--container-3xl: 48rem   (768 px)
--container-4xl: 56rem   (896 px)
--container-5xl: 64rem   (1024 px)
--container-6xl: 72rem   (1152 px)  ← used by .hero-banner-wrap
```

Compare to this project's `--container-max: 1440 px` in [tokens.css:80](src/styles/tokens.css). The source site is **narrower** — content tops out at ~1152 px, leaving generous side margins on 1440 px+ screens.

### 4.4 Section vertical rhythm

The source site does not expose a single `--space-section` token. Section padding is composed inline with Tailwind utilities, with the most common pattern being `py-16 md:py-24 lg:py-32` (64 / 96 / 128 px) plus inner content gaps via `space-y-*`. This project's `--space-section: 80 px` from [global.css](src/styles/global.css) sits inside that range and is a reasonable substitute — keep it.

### 4.5 Border radius scale (overridden — important)

The source site **overrides Tailwind's small radii to be much chunkier** while leaving the larger ones at default. Adopt the full block to get the look:

```css
@theme {
  --radius-sm: 12px;   /* Tailwind default: 2px  */
  --radius-md: 16px;   /* Tailwind default: 6px  */
  --radius-lg: 20px;   /* Tailwind default: 8px  */
  --radius-2xl: 1rem;  /* unchanged (16 px)      */
  --radius-3xl: 1.5rem; /* unchanged (24 px)     */
}
```

Practical effect: `rounded-sm` is no longer "barely rounded" — it's a bold 12 px corner. `rounded-md` becomes 16 px. This single change is what gives every button, card, and chip the distinctive soft-square look.

This **directly conflicts** with the project's `--r-none: 0px` button radius. See §11.

---

## 5. Breakpoints

Source ships standard Tailwind v4 breakpoints expressed in `rem` (modern syntax) with two legacy `(min-width:Npx)` overrides for the hero / mobile menu logic.

| Name | Value | Px | Tailwind v4 syntax |
|---|---|---|---|
| `sm` | 40 rem | 640 | `@media (width >= 40rem)` |
| `md` | 48 rem | 768 | `@media (width >= 48rem)` |
| `lg` | 64 rem | 1024 | `@media (width >= 64rem)` |
| `xl` | 80 rem | 1280 | `@media (width >= 80rem)` |
| `2xl` | 96 rem | 1536 | `@media (width >= 96rem)` |

Specific responsive rules observed:

- `(max-width: 767px)` — `.tag-grid` collapses from 4 cols to 2 cols, `.tag-card` removes hover-lift and the negative `margin-bottom: -40px`.
- `(min-width: 768px)` — `.hero-banner-wrap` switches from full-width centered to flex-start in a 72 rem container, banner pills become `border-radius: 9999px`.
- `(min-width: 1024px)` — used to bump z-index on the hero banner wrap.
- `(prefers-reduced-motion: reduce)` — disables stagger animations entirely (forces `opacity: 1` on `[data-animate]` items).

---

## 6. Components

Each subsection lists the source CSS verbatim, then an Astro component snippet that fits this project's structure (mirroring [Button.astro](src/components/ui/Button.astro)).

### 6.1 Buttons

```css
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-accent);   /* PP Gosha Sans / fallback */
  font-weight: 500;
  transition: all .2s;
}
.btn:focus-visible { outline: 2px solid var(--color-orange); outline-offset: 2px; }
.btn:disabled     { opacity: .5; cursor: not-allowed; }

.btn-primary       { background: var(--color-orange); color: #fff; }
.btn-primary:hover { background: var(--color-orange-hover); }
.btn-primary:active{ transform: scale(.98); }

.btn-secondary       { background: var(--color-charcoal); color: #fff; }
.btn-secondary:hover { background: var(--color-charcoal-light); }
.btn-secondary:active{ transform: scale(.98); }

.btn-outline       { border: 2px solid var(--color-charcoal); color: var(--color-charcoal); }
.btn-outline:hover { background: var(--color-charcoal); color: #fff; }
.btn-outline:active{ transform: scale(.98); }

.btn-ghost       { color: var(--color-charcoal); }
.btn-ghost:hover { background: rgba(26, 28, 32, 0.05); }
.btn-ghost:active{ background: rgba(26, 28, 32, 0.10); }

/* Sizes — note the radius scales with size */
.btn-sm { padding: 0.5rem;  font-size: 0.875rem; border-radius: 12px; }
.btn-md { padding: 0.75rem; font-size: 1rem;     border-radius: 16px; }
.btn-lg { padding: 1rem;    font-size: 1.125rem; border-radius: 20px; }
```

Notable characteristics:

- **Active state is a 0.98 scale** — no color change on press, just a subtle squish. Use `transform: scale(.98)` for press feedback consistently.
- **Radius scales with size** (12 / 16 / 20 px). A small button has a smaller absolute radius than a large one, so they look proportionally consistent.
- **No raised shadow** — buttons are flat fills, depth comes from color alone.
- **No icon slot in the base CSS** — the source site composes icons inline as siblings of the label.

#### Astro variant for this project

Drop this into `src/components/ui/ButtonFF5.astro` (or replace the existing [Button.astro](src/components/ui/Button.astro) at the user's call):

```astro
---
export interface Props {
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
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
  .btn { display:inline-flex; align-items:center; justify-content:center;
         font-family: var(--font-accent); font-weight: 500; transition: all .2s; }
  .btn:focus-visible { outline:2px solid var(--color-orange); outline-offset:2px; }
  .btn:disabled { opacity:.5; cursor:not-allowed; }
  .btn-primary       { background: var(--color-orange); color:#fff; }
  .btn-primary:hover { background: var(--color-orange-hover); }
  .btn-primary:active,
  .btn-secondary:active,
  .btn-outline:active { transform: scale(.98); }
  .btn-secondary       { background: var(--color-charcoal); color:#fff; }
  .btn-secondary:hover { background: var(--color-charcoal-light); }
  .btn-outline       { border:2px solid var(--color-charcoal); color: var(--color-charcoal); }
  .btn-outline:hover { background: var(--color-charcoal); color:#fff; }
  .btn-ghost       { color: var(--color-charcoal); }
  .btn-ghost:hover { background: color-mix(in oklab, var(--color-charcoal) 5%, transparent); }
  .btn-sm { padding: .5rem;  font-size: .875rem;  border-radius: 12px; }
  .btn-md { padding: .75rem; font-size: 1rem;     border-radius: 16px; }
  .btn-lg { padding: 1rem;   font-size: 1.125rem; border-radius: 20px; }
</style>
```

#### Tailwind-utility-only variant

If you'd rather skip the component-scoped CSS and lean on utilities, the closest pure-utility expression is:

```html
<a href="…" class="inline-flex items-center justify-center font-accent font-medium
                   bg-orange text-white hover:bg-orange-hover active:scale-98
                   transition-all duration-200
                   px-3 py-3 text-base rounded-2xl">
  Get in touch
</a>
```

The `font-accent` utility requires registering `--font-accent` in `@theme` (see §3.1).

### 6.2 Header (sliding-on-scroll)

```css
.site-header {
  position: fixed; top: 0; left: 0; right: 0; z-index: 50;
  transition: transform 0.3s ease-out;
}
.site-header.is-hidden {
  transform: translateY(-180px);
  transition: transform 0.25s ease-in;     /* faster ease-in when hiding */
}
.site-header.is-scrolled #header-inner-bg { background-color: #1a1c20 !important; }
.site-header.is-scrolled #header-corners   { opacity: 1 !important; }
```

Behaviour to replicate via JS or GSAP ScrollTrigger:

- Add `.is-scrolled` once `window.scrollY > 0`.
- Hide on scroll-down (`translateY(-180px)`), reveal on scroll-up. Hiding uses `ease-in` (0.25 s), revealing uses `ease-out` (0.3 s) — asymmetric duration is intentional, makes reveal feel snappier.
- Inner background fades to charcoal once any scroll has occurred.

This project already has GSAP + Lenis, so wire this through Lenis's scroll callback rather than a raw scroll listener.

### 6.3 Hero block

Two pieces — the *banner pill* (a small chip floated above the headline) and the *headline block*:

```css
.hero-banner-wrap {
  position: absolute;
  top: 110px;                  /* sits below the fixed header */
  left: 0; right: 0;
  padding: 0 16px;
  display: flex;
  justify-content: center;
  z-index: 30;
  pointer-events: auto;
}
@media (min-width: 768px) {
  .hero-banner-wrap {
    z-index: 60;
    padding: 0 32px;
    justify-content: flex-start;
    max-width: 72rem;            /* ← the only place the 72rem container appears */
    margin: 0 auto;
  }
}
.hero-banner-wrap > a,
.hero-banner-wrap > span { width: 100%; justify-content: center; }
@media (min-width: 768px) {
  .hero-banner-wrap > a,
  .hero-banner-wrap > span {
    width: auto;
    border-radius: 9999px;       /* pill on tablet+ */
    justify-content: flex-start;
  }
}

.hero-title-block { padding-top: 35vh; }
@media (min-width: 768px) { .hero-title-block { padding-top: 0; } }

.hero-title { font-size: clamp(2.5rem, 6.5vw, 4.5rem); }
.hero-height{ min-height: var(--hero-height); }

.hero-lines-waiting [data-animate-load=stagger-item] {
  opacity: 0 !important; animation: none !important;
}
```

- Mobile: banner pill is full-width (centered), headline starts at `35vh` to leave breathing room for the banner.
- Tablet+: banner becomes a left-aligned pill, headline starts at the top.
- `.hero-lines-waiting` is a hold class — applied while waiting for fonts/JS, removed on ready to trigger the stagger fade-up.

### 6.4 Tag / category grid

This is the section where category chips form a horizontal row of tall, identical cards:

```css
.tag-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  flex: 1;
  margin-bottom: -40px;          /* visual overlap with the next section */
}
.tag-card-link { display: block; height: 100%; }
.tag-card {
  border-radius: 20px 20px 0 0;  /* top-rounded only — bottom flush */
  padding: 2rem 2rem 60px;
  height: 100%;
  min-height: 280px;
  transition: transform 0.3s ease;
}
.tag-card-link:hover .tag-card { transform: translateY(-8px); }

@media (max-width: 767px) {
  .tag-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
    margin-bottom: 0;
  }
  .tag-card {
    border-radius: 20px;          /* fully rounded on mobile */
    min-height: auto;
    padding: 1.5rem;
  }
  .tag-card-link:hover .tag-card { transform: none; }
}
```

Two design moves worth stealing:

- **Top-only radius + negative bottom margin** stitches the tag grid into the section underneath, like tabs poking out of a folder.
- **Hover-lift only on hover-capable devices** (`(max-width: 767px)` removes it). Small thing, big quality bump on touch devices.

### 6.5 Card hover (reusable)

```css
.card-hover         { transition: all 0.3s; }
.card-hover:hover   { transform: translateY(-4px); }
```

Apply to any card-shaped surface for a subtle pickup on hover. The 4 px lift is half of the tag-card's 8 px — use 4 px for content cards, 8 px for category/feature cards.

### 6.6 Service pill (long, slow swap)

The "what we do" section uses pills that swap with an unusually long transition:

```css
.service-pill,
.service-pill-hover {
  font-family: var(--font-accent);
  transition:
    transform 0.8s cubic-bezier(.25, .46, .45, .94),  /* 800ms — yes, that long */
    opacity   0.6s ease-out;
}
[data-service-pill] { width: 100%; }
```

This is intentional: the pill animates almost like a slow-mo lava lamp. Don't shorten it — it's the section's hook.

### 6.7 Forms

The source site styles inputs minimally — relying on the orange focus border:

```css
button, input, select, optgroup, textarea, ::file-selector-button {
  font: inherit;
  border-radius: 0;             /* RESET — buttons set their own radius via .btn-* */
  background-color: initial;
}
::placeholder { opacity: 1; }
@supports (color: color-mix(in lab, red, red)) {
  ::placeholder { color: color-mix(in oklab, currentcolor 50%, transparent); }
}
input:focus, textarea:focus, select:focus {
  outline: none;
  border-color: var(--color-orange);
  box-shadow: none;
}

/* Placeholder utilities used in markup */
.placeholder\:text-charcoal\/40::placeholder { color: color-mix(in oklab, #1a1c20 40%, transparent); }
.placeholder\:text-white\/40::placeholder    { color: color-mix(in oklab, #fff 40%, transparent); }
```

Inputs themselves carry their visual weight via Tailwind utilities in markup, typically:

```html
<input
  type="email"
  class="w-full bg-transparent border border-charcoal/20 rounded-2xl
         px-4 py-3 text-base placeholder:text-charcoal/40
         focus:border-orange transition-colors"
  placeholder="Your email"
/>
```

### 6.8 Noise overlay (texture)

A hidden-but-formative detail: the warm cream surfaces have a 15% SVG noise overlay blended in `mix-blend-mode: overlay`. This is what gives the cream a *paper* feel rather than a flat fill.

```css
.noise-overlay {
  position: absolute; inset: 0;
  opacity: 0.15;
  mix-blend-mode: overlay;
  pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
}
```

Drop a `<div class="noise-overlay" />` inside any positioned cream surface to add the grain. Kill it in print (`@media print { .noise-overlay { display: none } }`).

### 6.9 Footer / Site header print rule

```css
@media print {
  .site-header, footer, .mobile-menu, .skip-to-content,
  .btn, [data-form], .noise-overlay { display: none; }
}
```

Treat this as the canonical print-friendly subtraction list when the project ever needs a printable invoice / spec sheet.

---

## 7. Iconography & Imagery

Source site does not bundle an icon font. Icons are inline SVGs sized at `width: 14` to `24` px depending on placement. Stroke icons use `stroke-width: 1.4–1.5`. There's **no fill-style icon set** observed.

For images:

- The hero card uses `overflow-clip` on its container so internal images bleed to the rounded corners without a separate `border-radius` on each `<img>`.
- Service pillar images fall back to `aspect-video` (`16 / 9`) when no aspect is provided.
- No hover scale / Ken Burns effects — images are still by default.

---

## 8. Motion & Micro-interactions

### 8.1 Default durations & easings

```css
--default-transition-duration: 150 ms;
--default-transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
--ease-out:     cubic-bezier(0, 0, 0.2, 1);
--ease-in-out:  cubic-bezier(0.4, 0, 0.2, 1);
```

### 8.2 Keyframes shipped

| Name | Effect | Used by |
|---|---|---|
| `fadeIn` | opacity 0→1 | Generic reveal |
| `fadeInUp` | opacity 0→1 + translateY 30→0 | **Default stagger entrance** |
| `fadeInDown` | opacity 0→1 + translateY -30→0 | Drop-down menus |
| `slideUp` | translateY 30→0 (opacity stays 1) | Layout shifts |
| `slideInLeft` / `slideInRight` | opacity 0→1 + translateX ±50→0 | `[data-animate=stagger-right]` |
| `scaleIn` | opacity 0→1 + scale 0.95→1 | Modal-style appearances |
| `ping` | scale 1→2 + opacity 1→0 | Notification dot, scroll-progress |
| `pulse` | opacity 1→0.5→1 | Loading states |
| `blink` | opacity 1↔0 | Typewriter cursor |

### 8.3 Stagger pattern

Two parallel systems exist in the source — one triggered on page load (`[data-animate-load=stagger]`), one triggered on scroll-into-view (`[data-animate=stagger]` + `.is-visible`). Both use the same delay table:

```
nth-child(1) → 0.1 s
nth-child(2) → 0.2 s
nth-child(3) → 0.3 s
…
nth-child(12) → 1.2 s
```

A faster variant `[data-animate=stagger-right]` uses 0.15 s steps (0.1, 0.25, 0.4, 0.55) and `slideInRight`.

### 8.4 Reduced-motion guard

```css
@media (prefers-reduced-motion: reduce) {
  [data-animate], [data-animate-load],
  [data-animate=stagger-item],
  [data-animate-load=stagger-item] { opacity: 1 !important; }
}
```

Always apply this guard. Users with `prefers-reduced-motion` get an instant solid layout — no fades, no slides.

### 8.5 Mapping to this project's existing motion tokens

| fiftyfiveandfive.com | This project ([tokens.css](src/styles/tokens.css)) |
|---|---|
| `cubic-bezier(0, 0, 0.2, 1)` (`--ease-out`) | `cubic-bezier(0.22, 1, 0.36, 1)` (`--easing-out`) |
| `cubic-bezier(0.4, 0, 0.2, 1)` (`--ease-in-out`) | `cubic-bezier(0.65, 0, 0.35, 1)` (`--easing-in-out`) |
| 150 ms default duration | `--duration-fast: 150 ms` ✓ |
| 300 ms transitions on cards | `--duration: 250 ms` (close enough) |
| 500 ms slow transitions | `--duration-slow: 500 ms` ✓ |

The easings differ by ~10% — visually similar enough to skip, unless you want the exact source feel.

---

## 9. Tailwind v4 `@theme` Mapping (copy-pasteable)

This is the single block to add to extend the project's tokens with fiftyfiveandfive.com's design language. Save as `src/styles/tokens.ff5.css`:

```css
/* fiftyfiveandfive.com-derived tokens — additive to tokens.css */
@theme {
  /* Brand surfaces & ink */
  --color-cream-50:       #faf9f4;
  --color-cream-100:      #f5f2e2;
  --color-cream-200:      #ebe7d3;
  --color-charcoal:       #1a1c20;
  --color-charcoal-light: #2a2c30;
  --color-orange:         #ff5200;
  --color-orange-hover:   #e64a00;
  --color-tan:            #f3c892;

  /* Display + body fonts (replace strings with the analogues you license/load) */
  --font-default: 'PP Neue Montreal', ui-sans-serif, system-ui, sans-serif;
  --font-accent:  'PP Gosha Sans', ui-sans-serif, system-ui, sans-serif;

  /* Override Tailwind's small radii to be chunky */
  --radius-sm: 12px;
  --radius-md: 16px;
  --radius-lg: 20px;
  /* leave --radius-2xl (1rem) and --radius-3xl (1.5rem) as Tailwind defaults */
}

:root {
  --background: var(--color-cream-100);
  --foreground: var(--color-charcoal);
  --hero-height: calc(100dvh - 24px);
}
```

Then in [global.css](src/styles/global.css), import it after the existing tokens:

```css
@import 'tailwindcss';
@import './tokens.css';        /* existing BMW tokens — keep */
@import './tokens.ff5.css';    /* NEW — fiftyfiveandfive overlay */
```

If both files define the same custom property (none currently overlap, but `--font-default` vs `--font-sans` is similar in role), the *last* one wins. Adopt one or the other deliberately, don't mix.

---

## 10. Astro Component Patterns

### 10.1 Framed page layout

```astro
---
// src/layouts/FramedLayout.astro
import BaseLayout from './BaseLayout.astro';
const { title } = Astro.props;
---
<BaseLayout title={title}>
  <body class="antialiased text-charcoal bg-charcoal">
    <div class="m-3">
      <div class="bg-cream-100 rounded-xl overflow-clip min-h-[calc(100dvh-24px)] relative">
        <div class="noise-overlay" aria-hidden="true"></div>
        <slot />
      </div>
    </div>
  </body>
</BaseLayout>

<style>
  .noise-overlay {
    position: absolute; inset: 0;
    opacity: 0.15;
    mix-blend-mode: overlay;
    pointer-events: none;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  @media print { .noise-overlay { display: none; } }
</style>
```

### 10.2 Hero with banner pill + display headline

```astro
---
// src/components/sections/HeroFF5.astro
const { headline, bannerText, bannerHref } = Astro.props;
---
<section class="hero-height relative pt-24 md:pt-0 px-4 md:px-8" data-animate-load="stagger">
  <a href={bannerHref}
     class="hero-banner-wrap bg-tan rounded-full md:rounded-full
            inline-flex items-center gap-2 px-4 py-2
            text-charcoal text-sm md:text-base
            hover:bg-orange hover:text-white transition-colors"
     data-animate-load="stagger-item">
    {bannerText}
  </a>

  <div class="hero-title-block max-w-[72rem] mx-auto">
    <h1 class="hero-title font-accent leading-[0.95] tracking-tight text-charcoal"
        data-animate-load="stagger-item">
      {headline}
    </h1>
  </div>
</section>

<style>
  .hero-height { min-height: calc(100dvh - 24px); }
  .hero-banner-wrap {
    position: absolute; top: 110px; left: 0; right: 0;
    padding: 0 16px; display: flex; justify-content: center; z-index: 30;
  }
  @media (min-width: 768px) {
    .hero-banner-wrap {
      z-index: 60; padding: 0 32px;
      justify-content: flex-start;
      max-width: 72rem; margin: 0 auto;
    }
  }
  .hero-title-block { padding-top: 35vh; }
  @media (min-width: 768px) { .hero-title-block { padding-top: 0; } }
  .hero-title { font-size: clamp(2.5rem, 6.5vw, 4.5rem); }
</style>
```

### 10.3 Tag grid (category cards)

```astro
---
// src/components/sections/TagGrid.astro
const { tags } = Astro.props;     // [{ label, href, bg }, …]
---
<section class="px-4 md:px-8" data-animate="stagger">
  <div class="tag-grid">
    {tags.map(tag => (
      <a href={tag.href} class="tag-card-link" data-animate="stagger-item">
        <article class="tag-card noise-overlay-host" style={`background-color:${tag.bg}`}>
          <h3 class="font-accent text-2xl md:text-3xl text-charcoal">{tag.label}</h3>
        </article>
      </a>
    ))}
  </div>
</section>

<style>
  .tag-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    margin-bottom: -40px;
  }
  .tag-card {
    position: relative;
    border-radius: 20px 20px 0 0;
    padding: 2rem 2rem 60px;
    min-height: 280px;
    transition: transform .3s ease;
  }
  .tag-card-link:hover .tag-card { transform: translateY(-8px); }
  @media (max-width: 767px) {
    .tag-grid {
      grid-template-columns: repeat(2, 1fr);
      gap: 8px; margin-bottom: 0;
    }
    .tag-card {
      border-radius: 20px;
      min-height: auto;
      padding: 1.5rem;
    }
    .tag-card-link:hover .tag-card { transform: none; }
  }
</style>
```

### 10.4 GSAP stagger reveal (project already has GSAP + Lenis)

```ts
// src/lib/ff5-reveal.ts
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function bootRevealOnScroll(): void {
  if (prefersReduced) return;

  document.querySelectorAll<HTMLElement>('[data-animate=stagger]').forEach(group => {
    const items = group.querySelectorAll<HTMLElement>('[data-animate=stagger-item]');
    ScrollTrigger.create({
      trigger: group,
      start: 'top 80%',
      once: true,
      onEnter: () => group.classList.add('is-visible'),
    });
  });
}
```

Wire this from [src/lib/boot.ts](src/lib/boot.ts) alongside Lenis.

---

## 11. Reconciliation with existing BMW-inspired tokens

Side-by-side comparison of the two systems already in / proposed for this project.

| Concept | Existing (BMW-corp) [tokens.css](src/styles/tokens.css) | fiftyfiveandfive.com | Recommendation |
|---|---|---|---|
| Page background | `#ffffff` (`--canvas`) | `#f5f2e2` (cream-100) | **User decides.** The cream is the single biggest stylistic shift — every page becomes warmer. |
| Primary text | `#262626` (`--ink`) | `#1a1c20` (charcoal) | Adopt charcoal — already very close, slightly cooler |
| Action color | `#1c69d4` (BMW Blue, `--primary`) | `#ff5200` (orange) | **User decides.** Orange is bolder; conflicts with any existing copy referencing "BMW Blue" CTAs |
| Body font | Inter 300 (Light) | PP Neue Montreal 400 (Book) | Keep Inter — license-clean, structurally similar; bump default weight to **400** to match fiftyfiveandfive's body voice |
| Display font | Inter 700 (Bold) | PP Gosha Sans 400 | If you can't license Gosha, use **Inter 700** OR adopt **Switzer 600** (free, closer in spirit) |
| Display contrast | weight (700 vs 300) | family swap (Gosha vs Neue Montreal) | Family-swap is more editorial; weight-swap is more corporate. Match the rest of the system |
| Button radius | `0px` (rectangular, BMW signature) | 12 / 16 / 20 px (chunky soft-square) | **Cannot keep both** — rectangular vs chunky is a brand-defining choice. Adopt one |
| Card radius | `--r-md: 8px` | 16 / 20 / 24 px | If adopting fiftyfive look, override the small radii in [tokens.css](src/styles/tokens.css) per §4.5 |
| Section rhythm | `--space-section: 80px` | inline `py-16/24/32` (64–128 px) | Keep `80px` — sits in the middle of fiftyfive's range, simpler to enforce |
| Container width | `--container-max: 1440px` | `--container-6xl: 72rem` (1152 px) | If adopting fiftyfive look, narrow the container. Otherwise leave |
| Easing | `cubic-bezier(0.22, 1, 0.36, 1)` | `cubic-bezier(0, 0, 0.2, 1)` | Either is fine — visually within 10% |
| Page-frame pattern | edge-to-edge | 12 px outer gutter + rounded inset card | **Strong design move** — adopt or skip wholesale, do not partial |
| Texture | none | 15 % SVG noise overlay on cream surfaces | Optional flourish — adds 0 KB if inlined as data-URI |

### 11.1 Migration order if adopting fiftyfiveandfive style

If the user decides to flip the project to this design language, here's the order of changes that minimizes broken intermediate states:

1. Add `tokens.ff5.css` (additive). Confirm no visual regression.
2. Switch page background from `--canvas` to `--background` (cream-100). Audit for any white-on-white text bugs.
3. Override radius scale in `tokens.css`. All buttons/cards inherit chunkier corners — visual sanity check.
4. Swap primary action color from BMW Blue to orange. Update logo SVGs and copy.
5. Wrap layouts in the framed-page pattern (`m-3 + rounded-xl + overflow-clip`).
6. Replace Inter weight 300 body with weight 400.
7. Replace 700 headlines with the chosen Gosha-substitute family.
8. Add noise overlay component to cream surfaces.
9. Wire reveal-on-scroll utility (§10.4).

Each step is independently shippable; pause between any two for QA.

---

## 12. Sources & Verification

### 12.1 What was inspected

| Source | Method | Captured |
|---|---|---|
| <https://fiftyfiveandfive.com/> | `curl -sLk --tls-max 1.2` → 34 KB HTML | Inline `<style>` block, `<link>` tags, font preloads, SVG noise data-URI |
| <https://fiftyfiveandfive.com/css/main.min.a5b0d38c…ce199b.css> | `curl -sLk --tls-max 1.2` → 67 KB CSS | Full Tailwind v4.1.18 compiled stylesheet — `@theme`, `@layer base`, `@layer components`, `@layer utilities` |

Date of capture: **2026-04-29**. The CSS bundle is content-hashed, so when the source site updates this guide will lag — re-run the audit by:

```bash
# 1. Refresh HTML and find the new bundle URL
curl -sLk --tls-max 1.2 https://fiftyfiveandfive.com/ -o /tmp/ff5_home.html
grep -oE '/css/main\.min\.[a-f0-9]+\.css' /tmp/ff5_home.html | head -1

# 2. Fetch the new CSS bundle
curl -sLk --tls-max 1.2 "https://fiftyfiveandfive.com$(... new path ...)" -o /tmp/ff5_main.css

# 3. Diff against the captured version checked into this repo (if any)
```

### 12.2 What was *not* inspected

- **Inner pages** (/about, /labs, individual case studies) — only the homepage HTML was fetched. The bundled CSS is shared, so component CSS coverage is complete, but page-specific inline overrides may differ.
- **JavaScript behavior** — animation timings sourced from CSS only. The site likely uses GSAP/Lottie for richer motion that isn't in the stylesheet.
- **Live computed styles** — values reported here are *defined* values from the cascade, not what `getComputedStyle()` returns at 1440 / 768 / 375 px viewports. Spot-checks are recommended for any pixel-precise replication; the Chrome MCP extension is the right tool for that.

### 12.3 Provenance summary

```
Documented:
  - 9 brand colors (3 cream, 2 charcoal, 2 orange, 1 tan, 1 white-on-charcoal)
  - 13-step type scale (text-xs through text-8xl) + .hero-title clamp()
  - 2 custom font stacks (PP Neue Montreal, PP Gosha Sans)
  - 5 breakpoints (640 / 768 / 1024 / 1280 / 1536 px)
  - 5 radii (12 / 16 / 20 / 16 / 24 px)
  - 4 button variants × 3 sizes
  - 9 keyframe animations
  - 12-step stagger entrance pattern (data-animate)
  - The framed-page layout signature
Existing BMW tokens: untouched.
Conflicts flagged: 12 rows in §11.
```
