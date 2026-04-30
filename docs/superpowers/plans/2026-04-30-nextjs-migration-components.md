# Next.js Migration — Components Plan (Phase 6)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port all 18 components and 3 layouts from `.astro` → `.tsx`, install GSAP + Lenis packages back into the project (they were removed from `package.json` in Phase 1), and wire a `MotionProvider` that runs animation init once per app load. End state: every component compiles, the dev server still renders the locale stub home page, and the components are ready to be slotted into pages in Phase 7.

**Architecture:** Each `.astro` file maps to a focused `.tsx` file in the same directory pattern. Server Components by default; `'use client'` only where state/refs/GSAP/Lenis/event handlers force it. Imports of UI strings come from `next-intl`'s `useTranslations` (server) / `useTranslations` (client); imports of CMS data come from Payload's REST API or Local API helpers (depending on whether the component is server-rendered or client-rendered).

**Out of scope for this plan:** building the page templates that USE these components (Phase 7), server-side data-fetching helpers (also Phase 7), API routes (Phase 8), SEO metadata (Phase 9), Astro source deletion (Phase 10), final smoke test + PR (Phase 11).

**Branch:** continue on `feat/nextjs-migration` (already created in Phase 0).

**Foundation state (already in place from Phases 1–5):**
- Next.js 15.4 + React 19 + TypeScript 5.9 + Tailwind v4 + next-intl 3.26 + Payload v3.84 + Neon Postgres
- `[locale]` segment with all 6 locales rendering at `/`, `/en/`, `/zh/`, `/ja/`, `/ko/`, `/ar/`
- All 11 services + 3 articles + 3 clients + site config in Postgres across all 6 locales (via Payload)
- `/admin/` reachable; collection schemas defined in `src/collections/{Users,Services,Articles,Clients,Media}.ts` and `src/globals/SiteConfig.ts`
- 58 UI translation keys in `src/i18n/messages/{id,en,zh,ja,ko,ar}.json` across namespaces: `nav`, `header`, `languageSwitch`, `footer`, `common`, `article`, `notFound`
- Astro source files (`src/pages/*.astro`, `src/layouts/*.astro`, `src/components/**/*.astro`, `src/content/*`, `src/lib/{boot,i18n,images,page-copy}.ts`) still on disk for reference until Phase 10

---

## Conversion Patterns (read once, applies to all component tasks)

Before any per-component task, the executor must understand these patterns. They describe how to translate Astro idioms into Next.js + React + next-intl + Payload idioms. Each per-component task references this section by category number; the patterns themselves are not repeated in each task.

### Pattern A: Astro server-rendered HTML → React Server Component

**When to use:** the Astro file has no `<script>` tag, no `client:*` directive, no event handlers, no `import { onMount }`/etc. Pure rendering.

**Translation:**

```astro
---
// some-name.astro
import { t } from '../lib/i18n';
import type { Locale } from '../lib/i18n';
interface Props { locale: Locale; title: string }
const { locale, title } = Astro.props;
---
<section class="hero">
  <h1>{title}</h1>
  <p>{t('common.tagline', locale)}</p>
</section>
```

becomes

```tsx
// some-name.tsx
import { useTranslations } from 'next-intl';

interface Props {
  title: string;
}

export function SomeName({ title }: Props) {
  const t = useTranslations('common');
  return (
    <section className="hero">
      <h1>{title}</h1>
      <p>{t('tagline')}</p>
    </section>
  );
}
```

Key swaps:
- `class="..."` → `className="..."`
- `for="..."` (on `<label>`) → `htmlFor="..."`
- Self-closing void elements with explicit close: `<br />`, `<img />`, `<input />` (React requires)
- `t('common.tagline', locale)` → `useTranslations('common')` then `t('tagline')`. The locale comes from `next-intl`'s context, NOT a prop.
- Astro `<style>` blocks → either inline `style={{}}` for simple cases, or component-scoped CSS via Tailwind classes, or a `.module.css` file. For a 1:1 port, prefer Tailwind utilities + arbitrary-value brackets matching the existing `class="..."` strings. If the original used custom CSS classes from `globals.css`, KEEP those classes (they still apply globally).
- No `Astro.props` — use destructured React props with a TypeScript `interface Props`.

### Pattern B: Astro hydrated component → React Client Component

**When to use:** the Astro file has a `<script>` block, uses `client:load`/`client:idle`/`client:visible`, or uses any browser API (`window`, `document`, `IntersectionObserver`).

**Translation:** add `'use client';` as the very first non-comment line. Move script logic into `useEffect`. Convert event handlers from inline scripts to JSX `onClick` etc.

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';

export function SomeName() {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // browser-side init that the .astro <script> did
    return () => {
      // cleanup
    };
  }, []);

  return <div ref={ref}>...</div>;
}
```

### Pattern C: GSAP / ScrollTrigger animations

**When to use:** Astro `<script>` imports `gsap`, `ScrollTrigger`, or uses `lib/motion.ts` helpers like `initBaseReveals`.

**Translation:** dynamic-import GSAP inside `useEffect` (it touches `window`, can't be statically imported on server-side). Set up timelines, store the timeline in a ref, and clean up on unmount.

```tsx
'use client';
import { useEffect, useRef } from 'react';

export function PinnedHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { gsap } = await import('gsap');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      gsap.registerPlugin(ScrollTrigger);
      if (cancelled) return;

      const section = sectionRef.current;
      if (!section) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=100%',
          scrub: 1,
          pin: true,
        }
      });
      // ... animation steps
      tlRef.current = tl;
    })();
    return () => {
      cancelled = true;
      tlRef.current?.scrollTrigger?.kill();
      tlRef.current?.kill();
    };
  }, []);

  return <section ref={sectionRef}>...</section>;
}
```

`type { ScrollTrigger }` import is for typing only; runtime resolves via dynamic import.

### Pattern D: Locale-aware data from Payload

**When to use:** the original Astro component pulls service/article/client data from `astro:content`, `lib/page-copy.ts`, or `src/content/*.md/.json`.

**Translation (server component):** call Payload via the Local API in a server-only helper. We will write `src/lib/payload.ts` in Task 6.0c that exposes `getPayloadInstance()` returning a memoized Payload instance. Server components then call:

```ts
import { getPayloadInstance } from '@/lib/payload';

export async function ServicePillars({ locale }: { locale: string }) {
  const payload = await getPayloadInstance();
  const services = await payload.find({
    collection: 'services',
    locale: locale as 'id' | 'en' | 'zh' | 'ja' | 'ko' | 'ar',
    where: { category: { equals: 'pillar' } },
    sort: 'order',
    limit: 100,
  });
  return <section>{services.docs.map(s => <article key={s.id}>{s.title}</article>)}</section>;
}
```

**Translation (client component):** fetch from Payload's REST API:

```ts
const res = await fetch(`/api/services?locale=${locale}&where[category][equals]=pillar&sort=order&limit=100`);
const { docs } = await res.json();
```

### Pattern E: `<style>` blocks

Astro `<style>` blocks are component-scoped. We have three options for porting:

1. **Convert classes to Tailwind utilities** — works only when the styling is simple (`flex`, `gap`, colors, etc.).
2. **Move to `globals.css`** — appropriate when the same class is used by multiple components OR when arbitrary-value Tailwind would be unreadable.
3. **Use a `.module.css` co-located file** — `import styles from './X.module.css'` then `className={styles.foo}`. Use this when (1) doesn't work and the styles are component-specific.

Default order of preference: 1 → 2 → 3. Don't over-engineer.

### Pattern F: Astro `<slot />` → React `children`

```astro
<div class="card"><slot /></div>
```
becomes
```tsx
export function Card({ children }: { children: React.ReactNode }) {
  return <div className="card">{children}</div>;
}
```

Named slots (`<slot name="header" />`) become explicit React props (`header?: React.ReactNode`).

### Pattern G: Astro `set:html` → React `dangerouslySetInnerHTML`

```astro
<div set:html={parsedMarkdown} />
```
```tsx
<div dangerouslySetInnerHTML={{ __html: parsedMarkdown }} />
```

This is needed for rendering rich-text or pre-built HTML; Lexical content from Payload should NOT use this (use Payload's `<RichText>` instead, see Pattern H).

### Pattern H: Lexical rich-text from Payload

For the `body` field on services and articles, Payload returns Lexical JSON. Render with:

```tsx
import { RichText } from '@payloadcms/richtext-lexical/react';

<RichText data={service.body} />
```

This component is part of the `@payloadcms/richtext-lexical` package already installed.

---

## Phase 6.0: Pre-work (5 tasks before component porting)

### Task 6.0.1: Install gsap + lenis

**Files:**
- Modify: `package.json`

- [ ] **Step 1:** Install:

```bash
cd C:/@develop/parallax/solusidapurrestoran && npm install gsap@^3.13.0 lenis@^1.1.18
```

- [ ] **Step 2:** Verify:

```bash
cd C:/@develop/parallax/solusidapurrestoran && cat node_modules/gsap/package.json | grep '"version"' | head -1 && cat node_modules/lenis/package.json | grep '"version"' | head -1
```

Expected: gsap 3.13.x and lenis 1.1.x installed.

- [ ] **Step 3:** Commit:

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add package.json package-lock.json && git commit -m "feat(motion): install GSAP + Lenis for animation porting"
```

---

### Task 6.0.2: Re-include kept lib files in tsconfig

**Files:**
- Modify: `tsconfig.json`

- [ ] **Step 1:** Read current `tsconfig.json`. Confirm it currently excludes the entire `src/lib` directory (added in Phase 1.2 follow-up commit).

- [ ] **Step 2:** Replace the exclude list with a more precise one that keeps `gsap.ts`, `lenis.ts`, `motion.ts`, `reduced-motion.ts`, `wa.ts` included for type-checking, but excludes the deletion-bound files (`boot.ts`, `i18n.ts`, `images.ts`, `page-copy.ts`):

```json
"exclude": [
  "node_modules",
  "src/pages",
  "src/layouts",
  "src/components/**/*.astro",
  "src/content",
  "src/lib/boot.ts",
  "src/lib/i18n.ts",
  "src/lib/images.ts",
  "src/lib/page-copy.ts"
]
```

- [ ] **Step 3:** Verify the kept files type-check now that gsap/lenis packages are installed:

```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run typecheck 2>&1
```

Expected: exit 0. If errors appear in `gsap.ts`/`lenis.ts`/`motion.ts`/`reduced-motion.ts`/`wa.ts`, examine them — these files originally targeted Astro environment. Common fixes:
- `wa.ts` imports `'../content/site.json'` — change to read from Payload at runtime, OR delete this file (we'll write a new `wa.ts` if needed in Phase 7).
- Other files likely compile cleanly.

If `wa.ts` is the only blocker, just delete it for now: `rm C:/@develop/parallax/solusidapurrestoran/src/lib/wa.ts`. We'll regenerate WhatsApp helpers from Payload's site config in Phase 7 if needed.

- [ ] **Step 4:** Commit:

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add tsconfig.json src/lib && git commit -m "chore(scaffold): re-include kept lib files in tsc; remove Astro-tied wa.ts if needed"
```

---

### Task 6.0.3: Create `src/lib/payload.ts` helper

**Files:**
- Create: `src/lib/payload.ts`

- [ ] **Step 1:** Write to `src/lib/payload.ts`:

```ts
import { getPayload } from 'payload';
import config from '../payload.config';

let cached: Awaited<ReturnType<typeof getPayload>> | null = null;

/**
 * Returns a memoized Payload instance for use in Server Components, Server
 * Actions, and Route Handlers. Do NOT import this from a Client Component —
 * Payload's Local API is server-only.
 */
export async function getPayloadInstance() {
  if (!cached) {
    cached = await getPayload({ config });
  }
  return cached;
}
```

- [ ] **Step 2:** Typecheck:

```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run typecheck 2>&1
```

Expected: exit 0.

- [ ] **Step 3:** Commit:

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add src/lib/payload.ts && git commit -m "feat(cms): add memoized getPayloadInstance helper for server components"
```

---

### Task 6.0.4: Create `MotionProvider` client component

**Files:**
- Create: `src/components/providers/MotionProvider.tsx`

- [ ] **Step 1:** Read `src/lib/lenis.ts` and `src/lib/gsap.ts` to understand the existing init signatures:

```bash
Read tool: src/lib/lenis.ts
Read tool: src/lib/gsap.ts
Read tool: src/lib/reduced-motion.ts
```

The existing `lib/lenis.ts` likely exports an `initLenis()` function. The existing `lib/gsap.ts` likely exports a `track()` helper or just re-exports `gsap` and `ScrollTrigger` after `gsap.registerPlugin(ScrollTrigger)`. The existing `lib/reduced-motion.ts` exports `prefersReducedMotion()` (a boolean check).

- [ ] **Step 2:** Write to `src/components/providers/MotionProvider.tsx`:

```tsx
'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

interface LenisLike {
  raf(time: number): void;
  scrollTo(target: number | string, opts?: { immediate?: boolean }): void;
  destroy(): void;
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<LenisLike | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { prefersReducedMotion } = await import('@/lib/reduced-motion');
      if (prefersReducedMotion()) return;

      const Lenis = (await import('lenis')).default;
      const { gsap } = await import('gsap');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      gsap.registerPlugin(ScrollTrigger);

      if (cancelled) return;

      const lenis = new Lenis({ smoothWheel: true });
      lenisRef.current = lenis as unknown as LenisLike;

      const raf = (time: number) => {
        lenis.raf(time);
        ScrollTrigger.update();
        if (!cancelled) requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    })();

    return () => {
      cancelled = true;
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Reset scroll position on route change so Lenis doesn't keep momentum
  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return <>{children}</>;
}
```

If reading `src/lib/lenis.ts` reveals an `initLenis()` helper that's preferable to use, swap the inline `new Lenis({...})` for `await import('@/lib/lenis').then(m => m.initLenis())`. Keep the pathname-watching effect either way.

- [ ] **Step 3:** Wire `MotionProvider` into `[locale]/layout.tsx`:

Read `src/app/[locale]/layout.tsx`. Wrap the existing `NextIntlClientProvider` children with `<MotionProvider>`:

```tsx
<NextIntlClientProvider locale={locale} messages={messages}>
  <MotionProvider>
    {children}
  </MotionProvider>
</NextIntlClientProvider>
```

Add the import: `import { MotionProvider } from '@/components/providers/MotionProvider';`

- [ ] **Step 4:** Verify in dev server. Use the preview tool: `preview_start { name: "solusidapur-dev" }`. Visit `/`. Open the browser console (`preview_console_logs`). Expected: no errors related to GSAP, Lenis, or `window is not defined`. The page should still render the migration stub.

- [ ] **Step 5:** Commit:

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add src/components/providers/MotionProvider.tsx src/app/[locale]/layout.tsx && git commit -m "feat(motion): add MotionProvider wiring GSAP + Lenis with route-change scroll reset"
```

---

### Task 6.0.5: Create `src/components/{nav,sections,ui}/index.ts` barrel re-exports (optional, deferred)

This task is intentionally deferred — barrel exports add complexity without clear value at this stage. We'll add them only if Phase 7 page imports become repetitive.

Skip this task. Move directly to component porting.

---

## Phase 6.1: UI components (4 tasks — start with simplest)

These are pure-presentation components with no state, animation, or data fetching. Server Components.

For each task in this section:
- Read the source `.astro` file via Read tool
- Identify Pattern A (server) is the appropriate translation
- Apply the conversion (class→className, Astro.props→TS Props, etc.)
- For `<style>` blocks, prefer Tailwind utilities first; fallback to a co-located `.module.css` if utilities can't express the styling
- Verify by running `npm run typecheck` (must be clean)
- Commit

### Task 6.1.1: Port `Button.astro` → `Button.tsx`

**Files:**
- Read: `src/components/ui/Button.astro`
- Create: `src/components/ui/Button.tsx`

- [ ] **Step 1:** Read `src/components/ui/Button.astro`. Note the prop shape (likely `href`, `variant`, `size`) and any `<style>` block.

- [ ] **Step 2:** Write `src/components/ui/Button.tsx` as a Server Component following Pattern A. The Button must support both anchor (`<a href>`) and native `<button>` rendering — typical pattern: render `<a>` if `href` prop is present, else `<button>`. Preserve all existing class names so global CSS still applies.

If the source `<style>` was scoped CSS, prefer to keep the existing classes and rely on global CSS, OR inline simple styles, OR add a co-located `Button.module.css`.

- [ ] **Step 3:** Typecheck:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run typecheck 2>&1
```
Expected: exit 0.

- [ ] **Step 4:** Commit:
```bash
cd C:/@develop/parallax/solusidapurrestoran && git add src/components/ui/Button.tsx && git commit -m "feat(component): port Button to React Server Component"
```

---

### Task 6.1.2: Port `SectionLabel.astro` → `SectionLabel.tsx`

**Files:** read `src/components/ui/SectionLabel.astro`, create `src/components/ui/SectionLabel.tsx`.

- [ ] Steps follow the same template as Task 6.1.1 (read, port via Pattern A, typecheck, commit). Likely a small text element with `eyebrow` and `label` props. If `<style>` is present, port it the same way.

Commit message: `feat(component): port SectionLabel to React Server Component`.

---

### Task 6.1.3: Port `Blueprint.astro` → `Blueprint.tsx`

**Files:** read `src/components/ui/Blueprint.astro`, create `src/components/ui/Blueprint.tsx`.

- [ ] This component likely renders inline SVG (blueprint backgrounds). Server Component, Pattern A. SVG elements need React conventions: `viewBox` (camelCase) instead of `viewbox`, `strokeWidth` instead of `stroke-width`, etc. Run typecheck — it'll catch any HTML→JSX attribute mistakes.

Commit: `feat(component): port Blueprint to React Server Component`.

---

### Task 6.1.4: Port `MStripe.astro` → `MStripe.tsx`

**Files:** read `src/components/ui/MStripe.astro`, create `src/components/ui/MStripe.tsx`.

- [ ] Likely a decorative stripe/divider element. Server Component, Pattern A.

Commit: `feat(component): port MStripe to React Server Component`.

---

## Phase 6.2: Animated UI (2 tasks — first client components)

### Task 6.2.1: Port `MonoTicker.astro` → `MonoTicker.tsx`

**Files:** read `src/components/ui/MonoTicker.astro`, create `src/components/ui/MonoTicker.tsx`.

- [ ] **Step 1:** Read the source. Identify any animation logic (likely a CSS keyframe marquee, OR a JS-driven scroll loop).

- [ ] **Step 2:** If pure CSS keyframe (no JS), this can stay a Server Component (Pattern A) — keyframes work in `globals.css` regardless. If there's any JS for clone-and-translate, use Pattern B (client component) with the loop in `useEffect`.

- [ ] **Step 3:** Typecheck. Verify with preview server: marquee should animate.

- [ ] **Step 4:** Commit: `feat(component): port MonoTicker (marquee)`.

---

### Task 6.2.2: Port `LanguageSwitch.astro` → `LanguageSwitch.tsx`

**Files:** read `src/components/ui/LanguageSwitch.astro`, create `src/components/ui/LanguageSwitch.tsx`.

- [ ] **Step 1:** Read the source. This is the popover/dropdown that switches between locales. Definitely a client component (Pattern B): toggle state, click-outside-to-close, route navigation.

- [ ] **Step 2:** Use `useRouter`, `usePathname` from `@/i18n/routing` (NOT from `next/navigation` directly — the `routing.ts` file exports locale-aware navigation helpers). Switching locale: `router.replace(pathname, { locale: newLocale })`.

- [ ] **Step 3:** Use the `Link` from `@/i18n/routing` for the locale links inside the popover. Each link sets `locale` prop:
```tsx
import { Link } from '@/i18n/routing';
<Link href="/" locale="en">English</Link>
```

- [ ] **Step 4:** Typecheck. Verify in preview: clicking the language switcher and selecting a locale must navigate correctly with URL prefix preserved (`as-needed` — `id` has no prefix, others do).

- [ ] **Step 5:** Commit: `feat(component): port LanguageSwitch with next-intl locale-aware navigation`.

---

## Phase 6.3: Sections (8 tasks — the bulk of the animation work)

For each task in this section, follow this procedure:
- Read the source `.astro` file
- Identify whether it's purely server (Pattern A), purely client without GSAP (Pattern B), or client with GSAP (Pattern C)
- Identify whether it pulls data from `lib/page-copy.ts`/MDX (Pattern D applies)
- Write the `.tsx` accordingly
- For data-pulling components, accept the data as props (Server Component fetching happens in the parent page in Phase 7) — DO NOT fetch from inside these components
- Typecheck
- Commit

### Task 6.3.1: Port `CtaBlock.astro` → `CtaBlock.tsx`

- [ ] Read `src/components/sections/CtaBlock.astro`. Likely server-rendered call-to-action section. Pattern A. May accept `title`/`subtitle`/`href` props.

Commit: `feat(component): port CtaBlock`.

---

### Task 6.3.2: Port `StatsStrip.astro` → `StatsStrip.tsx`

- [ ] Read `src/components/sections/StatsStrip.astro`. Likely a numbers row (years experience, projects completed, etc.). If there's a counter-up animation on view, Pattern C (GSAP scrollTrigger). If just static numbers, Pattern A.

Stats values come from `site.json` → in our world, from Payload's `site` global. Accept stats as props from the parent page; DO NOT fetch inside.

Commit: `feat(component): port StatsStrip`.

---

### Task 6.3.3: Port `CategoryRail.astro` → `CategoryRail.tsx`

- [ ] Read `src/components/sections/CategoryRail.astro`. Likely a horizontal scroll list of service categories. May have CSS scroll-snap (no JS) OR JS-driven scroll. Pattern A or B accordingly.

Categories data comes from Payload services collection (filtered by `category != 'pillar'`); accept as props.

Commit: `feat(component): port CategoryRail`.

---

### Task 6.3.4: Port `ServicePillars.astro` → `ServicePillars.tsx`

- [ ] Read `src/components/sections/ServicePillars.astro`. The "three pillars" section (Fabrikasi, Ducting, Gas). Likely Pattern C (GSAP timeline triggered on scroll into view).

Pillars data: services where `category === 'pillar'`. Accept as props.

Commit: `feat(component): port ServicePillars`.

---

### Task 6.3.5: Port `MaterialGrades.astro` → `MaterialGrades.tsx`

- [ ] Read `src/components/sections/MaterialGrades.astro`. Stainless grade comparison (201/304/316). Likely a table or card grid with hover states. Pattern A (server) if no JS, B (client) if interactive tabs.

UI labels come from `useTranslations('common')` (look for `gradesXxx` keys in `id.json` to confirm).

Commit: `feat(component): port MaterialGrades`.

---

### Task 6.3.6: Port `ClientMarquee.astro` → `ClientMarquee.tsx`

- [ ] Read `src/components/sections/ClientMarquee.astro`. Marquee of client logos. Pattern A if pure CSS keyframe, B if JS driven.

Clients data comes from Payload `clients` collection. Accept as props.

Commit: `feat(component): port ClientMarquee`.

---

### Task 6.3.7: Port `ProcessTimeline.astro` → `ProcessTimeline.tsx`

- [ ] Read `src/components/sections/ProcessTimeline.astro`. The numbered process steps. Likely Pattern C — GSAP scrollTrigger that animates step reveals as user scrolls.

Step labels come from `useTranslations('common')` or are hardcoded — read the source to confirm.

Commit: `feat(component): port ProcessTimeline`.

---

### Task 6.3.8: Port `PinnedHero.astro` → `PinnedHero.tsx`

- [ ] Read `src/components/sections/PinnedHero.astro`. The big hero with pinned-scroll animation. **Most complex** component — Pattern C with `pin: true` ScrollTrigger.

Hero copy keys come from `useTranslations('hero')` (or wherever the existing hero strings live — check the i18n.ts source if `hero.*` was preserved as a UI namespace, OR pull from Payload services pillars).

Wait: per the earlier extraction (Task 3.4), `hero.*` keys were marked SKIPPED (treated as marketing copy). They're not in the JSON message files. The hero strings will need to live somewhere — either:
- (a) Move them into a Payload site global field
- (b) Re-add them to `next-intl` JSON messages
- (c) Hardcode them in the component for now and revisit

Choose (b): they're short fixed strings, not editor-managed. Add `hero` namespace to all 6 message JSON files with the strings from `lib/i18n.ts`. Document this decision in the commit message.

Commit: `feat(component): port PinnedHero with GSAP scroll-pinning; add hero.* keys to next-intl messages`.

---

## Phase 6.4: Nav components (4 tasks)

### Task 6.4.1: Port `Footer.astro` → `Footer.tsx`

- [ ] Read `src/components/nav/Footer.astro`. Server component. Translation keys come from `useTranslations('footer')`. Site config (address, WA number, socials) comes from Payload site global — accept as props from parent page.

Commit: `feat(component): port Footer`.

---

### Task 6.4.2: Port `Header.astro` → `Header.tsx`

- [ ] Read `src/components/nav/Header.astro`. Has mobile menu state, scroll-aware behavior (e.g., hide on scroll down, show on scroll up). Pattern B (client). 

Use `Link` from `@/i18n/routing` for navigation links so they preserve locale prefix automatically.

Mobile menu open/close state: `useState`. Scroll listener: `useEffect` with `window.addEventListener('scroll', ...)` and cleanup.

Commit: `feat(component): port Header with mobile menu and scroll behavior`.

---

### Task 6.4.3: Port `IntroLogo.astro` → `IntroLogo.tsx`

- [ ] Read `src/components/nav/IntroLogo.astro`. Animated logo intro on first load. Pattern C (GSAP timeline). May use `sessionStorage` to play only once per session (read source to confirm).

Commit: `feat(component): port IntroLogo with GSAP intro timeline`.

---

### Task 6.4.4: Port `StickyWA.astro` → `StickyWA.tsx`

- [ ] Read `src/components/nav/StickyWA.astro`. The persistent WhatsApp floating button. Pattern B (client) for scroll-aware show/hide.

WhatsApp number comes from Payload site global — accept as prop.

Commit: `feat(component): port StickyWA (sticky WhatsApp button)`.

---

## Phase 6.5: Layouts (3 tasks)

### Task 6.5.1: Inventory `BaseLayout.astro` and merge into `[locale]/layout.tsx`

**Files:**
- Read: `src/layouts/BaseLayout.astro`
- Modify: `src/app/[locale]/layout.tsx`

- [ ] **Step 1:** Read `src/layouts/BaseLayout.astro`. Identify what it adds beyond what `[locale]/layout.tsx` already does:
   - Probably: viewport meta tags, OG tags, JSON-LD, font preconnect, Header at top, Footer at bottom, language-specific Noto Sans font links
   - The font links: we already replaced these with `next/font/google` for Sora + JetBrains Mono. Locale-specific Noto fonts (SC/JP/KR/Arabic) need to be added per-locale.

- [ ] **Step 2:** Update `[locale]/layout.tsx` to:
   - Import `Noto_Sans_SC`, `Noto_Sans_JP`, `Noto_Sans_KR`, `Noto_Sans_Arabic` from `next/font/google`
   - Conditionally apply the right Noto variable to `<html className>` based on locale
   - Render `<Header />` at the top of `<body>` and `<Footer />` at the bottom (data prefetched in the layout via `getPayloadInstance` and passed as props)
   - Move any `<head>` meta/JSON-LD into a `generateMetadata()` function

The Header and Footer prop shape: pass the site config (`Site` from Payload) and any nav data needed.

- [ ] **Step 3:** Verify in preview server: every locale page should now render with Header + Footer present. Visit `/`, `/en/`, `/ar/` and confirm.

- [ ] **Step 4:** Commit: `feat(layout): merge BaseLayout into [locale]/layout.tsx with Header/Footer and per-locale Noto fonts`.

---

### Task 6.5.2: Inventory `PageLayout.astro` → component or inline into pages

**Files:**
- Read: `src/layouts/PageLayout.astro`

- [ ] **Step 1:** Read `src/layouts/PageLayout.astro`. It's likely a thin wrapper around BaseLayout that adds a `<main>` container with consistent padding/max-width.

- [ ] **Step 2:** Decide based on what's actually in there:
   - If it's a 5-line wrapper, INLINE it into each page in Phase 7 (don't create a redundant component).
   - If it has substantial logic (e.g., page-level loading skeleton, breadcrumbs, hero slot), create `src/components/layouts/PageShell.tsx`.

- [ ] **Step 3:** Document the decision in a brief commit if creating a component, OR skip this task entirely if inlining.

If creating `PageShell.tsx`: commit `feat(layout): add PageShell component for consistent page padding`.

---

### Task 6.5.3: Inventory `ArticleLayout.astro` → `ArticleLayout.tsx`

**Files:**
- Read: `src/layouts/ArticleLayout.astro`
- Create (probably): `src/components/layouts/ArticleLayout.tsx`

- [ ] **Step 1:** Read `src/layouts/ArticleLayout.astro`. Article-specific layout — likely renders title, hero image, author, published date, body, related articles section.

- [ ] **Step 2:** Create `src/components/layouts/ArticleLayout.tsx`. Server component. Accepts an `Article` prop (typed from Payload's generated types if available, else from a manual interface matching the article collection schema). Uses `<RichText data={article.body} />` from `@payloadcms/richtext-lexical/react` for body rendering (Pattern H).

- [ ] **Step 3:** Typecheck.

- [ ] **Step 4:** Commit: `feat(layout): port ArticleLayout to React component for article [slug] pages`.

---

## Phase 6 Verification Checklist

After all 21 component tasks land:

- [ ] `npm run typecheck` passes (no type errors).
- [ ] `npm run build` passes.
- [ ] Dev server (`/`) still renders the migration stub (now wrapped by MotionProvider; no console errors about GSAP/Lenis/window).
- [ ] All 6 locales still load (`/en/`, `/zh/`, `/ja/`, `/ko/`, `/ar/`).
- [ ] Each ported `.tsx` file has a matching `.astro` source still on disk for visual reference (deleted only in Phase 10).
- [ ] No Astro source files were deleted in this phase.
- [ ] `git log --oneline` shows ~25 commits since the start of Phase 6 (one per ported component plus pre-work and layouts).

---

## Files Created or Modified Across Phase 6

**Created (new `.tsx` files):**
- `src/components/providers/MotionProvider.tsx`
- `src/components/ui/{Button,SectionLabel,Blueprint,MStripe,MonoTicker,LanguageSwitch}.tsx`
- `src/components/sections/{CtaBlock,StatsStrip,CategoryRail,ServicePillars,MaterialGrades,ClientMarquee,ProcessTimeline,PinnedHero}.tsx`
- `src/components/nav/{Footer,Header,IntroLogo,StickyWA}.tsx`
- `src/components/layouts/ArticleLayout.tsx` (and possibly `PageShell.tsx`)
- `src/lib/payload.ts`

**Modified:**
- `package.json`, `package-lock.json` (add gsap, lenis)
- `tsconfig.json` (refine exclude list)
- `src/app/[locale]/layout.tsx` (add MotionProvider + Header + Footer + per-locale Noto fonts)
- Possibly `src/i18n/messages/{*.json}` (re-add `hero.*` keys for PinnedHero)

**Untouched but kept on disk for reference until Phase 10:**
- All `src/components/**/*.astro` source files (paired with their new `.tsx` equivalents)
- `src/layouts/*.astro`
- `src/pages/**/*.astro`
- `src/content/**`
- `src/lib/{boot,i18n,images,page-copy}.ts`

---

## What Comes After Phase 6

The next plan (Phase 7) will use these components to build the actual pages: home, about, contact, services index, services [slug], articles index, articles [slug], 404. Each page is a Server Component that:
1. Fetches data from Payload via `getPayloadInstance()`
2. Renders the appropriate sections/components
3. Sets metadata via `generateMetadata`

After Phase 7, the site will be visually equivalent to the Astro version but running on Next.js + Payload. Phases 8–11 then add server features (filter UI, Google Reviews API), SEO polish (sitemap, robots, hreflang), cleanup of Astro source files, and the final cutover PR.
