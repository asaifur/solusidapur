# Next.js Migration — Design

**Status:** Approved
**Author:** Hendra Yudha Pratama (with Claude)
**Date:** 2026-04-30
**Branch:** `feat/nextjs-migration` (to be created)
**Target:** PR into `main`

---

## 1. Goal

Convert the existing Astro 5.1 marketing site for Solusi Dapur Restoran into a Next.js 15 App Router application, preserving the visual design and URL structure exactly while enabling server-side features (CMS-driven content, API routes, ISR) that Astro could not provide cleanly.

**Success criteria**

- Every URL that exists today continues to render the same content with the same `<head>` metadata.
- All 6 locales (id, en, zh, ja, ko, ar) function with the same URL pattern (`as-needed` prefix; `id` has no prefix).
- All animations (GSAP timelines, Lenis smooth scroll, scroll-pinned sections, intro logo) match the current site visually.
- Content editors can update services, articles, clients, and site config through a `/admin` panel without touching code.
- Vercel deploys succeed on a preview branch before any cutover into production.
- A rollback to the Astro version is possible in under 60 seconds via Vercel deployment history.

**Non-goals**

- Visual redesign of any kind. Strict 1:1 fidelity.
- Adding tests where none exist today.
- Migrating to a different hosting provider.
- Adding form-submission flows (no contact form backend in scope).
- Switching to pnpm or another package manager.
- Building out every third-party integration (Google Reviews, weather, social, exchange rates) at conversion time. Only one example integration is built; infrastructure supports adding more later.

---

## 2. Stack & Deployment

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 15.x (App Router) | Server Components by default; client islands marked with `'use client'`. |
| Runtime | Node.js for routes touching Payload/DB; Edge for the next-intl middleware. | Edge runtime keeps locale detection fast at the redirect step. |
| Rendering | SSG with ISR (`revalidate: 3600`) for content pages; on-demand revalidation triggered by Payload hooks. Dynamic SSR for routes reading live third-party data. | |
| CMS | Payload v3, mounted at `/admin` in the same Next.js app. | Postgres adapter (`@payloadcms/db-postgres`). |
| Database | Neon Postgres (serverless). | Free tier sufficient for marketing-site scale. |
| i18n | `next-intl` 3.x. `localePrefix: 'as-needed'`. | Preserves current URL pattern: `/` for `id`, `/en/`, `/zh/`, `/ja/`, `/ko/`, `/ar/`. |
| Styling | Tailwind v4 (existing). PostCSS plugin instead of Vite plugin. | Tokens and globals merged into `src/app/globals.css`. |
| Animations | GSAP + Lenis (existing). Wrapped in a `'use client'` `MotionProvider`. | Lib code (`gsap.ts`, `lenis.ts`, `motion.ts`, `reduced-motion.ts`) preserved. |
| Content storage | Payload collections (services, articles, clients, site, media). | UI label strings live in next-intl JSON, not Payload. |
| Media storage | Vercel Blob via `@payloadcms/storage-vercel-blob`. | Vercel filesystem is ephemeral; cloud storage is required for production. |
| Email/forms | None at conversion time. | Stub for future. |
| Deployment | Vercel (existing project). | Build command and output directory updated in `vercel.json`. |
| Node | ≥ 20.11.0 (existing). | Payload v3 requires ≥ 20. |
| Package manager | npm (existing lockfile). | |

---

## 3. Routing & i18n

### 3.1 URL preservation (SEO-critical)

Every URL stays byte-identical to the current Astro output, including trailing slashes. `next.config.mjs` sets `trailingSlash: true` to match Astro's `trailingSlash: 'always'`.

| Existing URL | Behavior after migration |
|---|---|
| `/` (id home) | unchanged |
| `/about/`, `/contact/` | unchanged |
| `/services/`, `/services/<slug>/` | unchanged |
| `/artikel/`, `/artikel/<slug>/` | unchanged |
| `/en/`, `/en/about/`, etc. (mirror for `en`, `zh`, `ja`, `ko`, `ar`) | unchanged |
| `/404` | unchanged |

URL slugs (`services`, `artikel`) are **not** localized — same as today.

### 3.2 File layout (App Router)

```
src/app/
├── [locale]/
│   ├── layout.tsx
│   ├── page.tsx                    home
│   ├── about/page.tsx
│   ├── contact/page.tsx
│   ├── services/
│   │   ├── page.tsx                listing + filter UI (client island)
│   │   └── [slug]/page.tsx
│   ├── artikel/
│   │   ├── page.tsx
│   │   └── [slug]/page.tsx
│   └── not-found.tsx
├── (payload)/
│   └── admin/[[...segments]]/page.tsx
├── api/
│   └── reviews/route.ts            example third-party integration
├── globals.css
├── sitemap.ts
└── robots.ts
src/middleware.ts                   next-intl middleware
src/i18n/
├── routing.ts                      locales, defaultLocale, localePrefix
├── request.ts                      getRequestConfig
└── messages/{id,en,zh,ja,ko,ar}.json
```

### 3.3 next-intl configuration

```ts
// src/i18n/routing.ts
import { defineRouting } from 'next-intl/routing';
export const routing = defineRouting({
  locales: ['id', 'en', 'zh', 'ja', 'ko', 'ar'],
  defaultLocale: 'id',
  localePrefix: 'as-needed',
});
```

- RTL is set in `[locale]/layout.tsx`: `<html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>`.
- Every page declares `generateStaticParams()` returning all 6 locales for SSG.
- For `[slug]` routes, `generateStaticParams()` queries Payload at build time for every published `(locale, slug)` pair.
- The middleware lives at `src/middleware.ts` and uses `next-intl/middleware`. It is the only Edge-runtime code in the app.

### 3.4 Sitemap & robots

- `app/sitemap.ts` reproduces the current `@astrojs/sitemap` output: every URL × every locale, with `<xhtml:link rel="alternate" hreflang="...">` cross-references and the same `changefreq: 'monthly'` / `priority: 0.7` defaults. Slugs come from Payload at build time.
- `app/robots.ts` allows everything except `/admin/*` and `/api/*`.

### 3.5 404

Each locale shows the localized 404 via `[locale]/not-found.tsx`. Replaces the per-locale `404.astro` files.

---

## 4. Components & Animation Porting

### 4.1 Server Component vs Client Component rule

A component is a Server Component (no `'use client'`) unless it uses:

- React state or refs (`useState`, `useReducer`, `useRef`)
- Lifecycle effects (`useEffect`, `useLayoutEffect`)
- Browser APIs (`window`, `document`, `IntersectionObserver`)
- GSAP, Lenis, ScrollTrigger
- Event handlers (`onClick`, `onChange`, etc.)

### 4.2 Per-component conversion table

| Component | Type | Reason |
|---|---|---|
| `Button.astro` | Server | Pure JSX with props |
| `SectionLabel.astro` | Server | Pure JSX |
| `Blueprint.astro` | Server | Pure JSX |
| `MStripe.astro` | Server | Pure JSX |
| `Footer.astro` | Server | Static content |
| `IntroLogo.astro` | Client | GSAP intro timeline |
| `Header.astro` | Client | Mobile menu state, scroll-aware |
| `LanguageSwitch.astro` | Client | Pathname routing, Popover state |
| `StickyWA.astro` | Client | Scroll listener |
| `MonoTicker.astro` | Client | Marquee animation |
| `ClientMarquee.astro` | Client | Marquee animation |
| `PinnedHero.astro` | Client | GSAP ScrollTrigger pinning |
| `ProcessTimeline.astro` | Client | GSAP scroll-driven timeline |
| `ServicePillars.astro` | Client | Hover/scroll animation |
| `MaterialGrades.astro` | Client | Hover/scroll animation |
| `StatsStrip.astro` | Client | Counter animation |
| `CategoryRail.astro` | Client | Scroll snap behavior |
| `CtaBlock.astro` | Server | Static CTA |
| Layouts (`BaseLayout`, `PageLayout`, `ArticleLayout`) | Mostly Server | Become `[locale]/layout.tsx` and route-group layouts; wrap children in `MotionProvider`. |

### 4.3 MotionProvider pattern

```tsx
// src/components/providers/MotionProvider.tsx
'use client';
import { useEffect } from 'react';
import { initLenis } from '@/lib/lenis';
import { initGsap } from '@/lib/gsap';
import { applyReducedMotion } from '@/lib/reduced-motion';

export function MotionProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (applyReducedMotion()) return;
    const lenis = initLenis();
    initGsap();
    return () => lenis?.destroy();
  }, []);
  return <>{children}</>;
}
```

Mounted in `[locale]/layout.tsx`. Section-level GSAP timelines (e.g., the pinned hero) live inside their own component's `useEffect`, not here.

### 4.4 Lenis ↔ App Router navigation integration

The App Router emits `pathname` changes through `usePathname()`. We add an effect inside `MotionProvider`:

```ts
useEffect(() => {
  lenisRef.current?.scrollTo(0, { immediate: true });
}, [pathname]);
```

This prevents the desync that happens when Lenis holds an interpolated scroll position across a client-side navigation.

### 4.5 GSAP server-import safety

GSAP touches `window`. Two approaches both work; we use the second:

1. `next/dynamic` with `ssr: false` for the entire animated component.
2. Dynamic `import('gsap')` inside `useEffect` so it runs only on the client.

We use option 2 because it keeps the component tree statically importable and only the GSAP module itself is deferred.

### 4.6 MDX article rendering

Astro's MDX renderer is removed. Article bodies become Lexical rich-text JSON in Payload, rendered with `@payloadcms/richtext-lexical/react`'s `<RichText>` component.

---

## 5. Data Layer: Payload Collections + Migration

### 5.1 Collections

| Collection | Source | Notes |
|---|---|---|
| `services` | `src/content/services/*.md` + per-locale copy from `lib/page-copy.ts` | Includes specs, equipment items, gallery, hero image, body. |
| `articles` | `src/content/articles/*.md` (3 ID + locale variants) | Body migrated from MDX to Lexical rich text. |
| `clients` | `src/content/clients/*.json` (3 files) | Logo, name, blurb, optional case-study link. |
| `media` | New (replaces `image-manifest.json`) | Payload built-in upload collection. |
| `site` (global) | `src/content/site.json` | Singleton: WhatsApp number, address, socials, SEO defaults. |

### 5.2 Localization config

```ts
// payload.config.ts
localization: {
  locales: ['id', 'en', 'zh', 'ja', 'ko', 'ar'],
  defaultLocale: 'id',
  fallback: true,
}
```

Fields with locale-specific values declare `localized: true`. Fallback ensures partial translations never break a render — missing values fall through to `id`.

### 5.3 Service collection schema (representative)

```ts
{
  slug: 'services',
  fields: [
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'category', type: 'select', options: [
        { label: 'Pillar', value: 'pillar' },
        { label: 'Cooking', value: 'cooking' },
        { label: 'Working', value: 'working' },
        { label: 'Washing', value: 'washing' },
        { label: 'Baking', value: 'baking' },
        { label: 'Bar / Display', value: 'bar-display' },
        { label: 'Gas Installation', value: 'instalasi-gas' },
        { label: 'Fresh Air', value: 'fresh-air' },
        { label: 'Ducting', value: 'ducting' },
      ] },
    { name: 'order', type: 'number' },
    { name: 'title', type: 'text', localized: true, required: true },
    { name: 'eyebrow', type: 'text', localized: true },
    { name: 'blurb', type: 'textarea', localized: true },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'gallery', type: 'array', fields: [
        { name: 'image', type: 'upload', relationTo: 'media' },
        { name: 'caption', type: 'text', localized: true },
      ] },
    { name: 'specs', type: 'array', localized: true, fields: [
        { name: 'k', type: 'text' },
        { name: 'v', type: 'text' },
      ] },
    { name: 'items', type: 'array', localized: true, fields: [
        { name: 'item', type: 'text' },
      ] },
    { name: 'body', type: 'richText', localized: true },
    { name: 'seoTitle', type: 'text', localized: true },
    { name: 'seoDescription', type: 'textarea', localized: true },
  ],
  versions: { drafts: true },
  admin: { useAsTitle: 'title' },
}
```

`articles`, `clients`, `site` follow the same shape with smaller field sets.

### 5.4 Type generation

`payload generate:types` produces `payload-types.ts`. React components import named types (`Service`, `Article`, `Media`, `Site`) directly. The build script runs `generate:types` automatically before `next build`.

### 5.5 Drafts

`versions: { drafts: true }` enables a draft workflow per document. Public-site queries filter `_status: 'published'`.

### 5.6 Content migration script

`scripts/migrate-content.mjs`:

1. Boots Payload's Local API (no HTTP, runs in-process).
2. Reads each `src/content/services/*.md`, `src/content/articles/**/*.md`, `src/content/clients/*.json`, `src/content/site.json` via `gray-matter`.
3. Imports `lib/page-copy.ts` and zips per-locale fields (`title`, `eyebrow`, `blurb`, `description`, `specs`, `items`) into the right service document keyed by slug.
4. Converts MDX article bodies to Lexical rich-text JSON via `@payloadcms/richtext-lexical`'s import helper.
5. Reads referenced images from `public/`, uploads them to the `media` collection, and rewrites references.
6. Writes the document with the `id` locale first, then iterates over the other 5 locales calling `payload.update({ id, locale, data })` per locale.
7. Logs a summary: documents created per collection × locale.

The script is **idempotent** — re-running it upserts by slug. The original markdown/JSON files stay in git history through Phase 9 and are deleted only in Phase 10 after admin-UI verification.

---

## 6. Server-Side Features

### 6.1 Services filter UI

Implemented as a client island, not an API route. Reasoning: ~11 services is small enough to ship to the client; client-side filter is instant and works without round-trips.

```
[locale]/services/page.tsx (Server Component)
  ├ fetches all published services from Payload (ISR-cached)
  └ renders <ServiceFilterClient services={...} />

ServiceFilterClient (Client Component)
  ├ holds filter state (category, material)
  ├ filters in memory
  └ renders filtered card grid
```

The Server Component renders the full grid as the initial HTML, so the page is SEO-correct and JS-disabled-friendly. The client component takes over once hydrated.

### 6.2 Third-party integrations: API route convention

Every third-party integration is a Route Handler in `src/app/api/<name>/route.ts` and follows the same three rules:

1. **Cache aggressively.** `export const revalidate = <seconds>` plus `fetch(..., { next: { revalidate } })`.
2. **Fail open.** On upstream error, return `{ data: <empty>, error: true }` with HTTP 200, never propagate the upstream failure to the page.
3. **Server-only secrets.** API keys live in `.env.local` / Vercel env vars. `process.env.*` is read server-side only.

### 6.3 Reference implementation: Google Reviews

```ts
// src/app/api/reviews/route.ts
import { NextResponse } from 'next/server';

export const revalidate = 3600;

export async function GET() {
  const url = `https://maps.googleapis.com/maps/api/place/details/json` +
    `?place_id=${process.env.GOOGLE_PLACE_ID}` +
    `&fields=reviews,rating,user_ratings_total` +
    `&key=${process.env.GOOGLE_PLACES_API_KEY}`;

  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) {
    return NextResponse.json({ reviews: [], rating: null, error: true });
  }
  const data = await res.json();
  return NextResponse.json({
    reviews: data.result?.reviews ?? [],
    rating: data.result?.rating ?? null,
    total: data.result?.user_ratings_total ?? 0,
  });
}
```

A small Server Component (`<GoogleReviews />`) fetches this route at render time and renders the rating + first 3 reviews. Placement on the site is decided during implementation.

### 6.4 Other integrations (deferred)

Weather, exchange rates, social embeds, etc. are intentionally not built at conversion time. The `src/app/api/` folder, env-variable convention, and `fetchWithCache` helper are in place so adding a new one is a single-file change.

### 6.5 Environment variables

```
DATABASE_URI=postgres://...neon...
PAYLOAD_SECRET=<32+ char random string>
NEXT_PUBLIC_SITE_URL=https://www.solusidapurrestoran.com
GOOGLE_PLACES_API_KEY=<optional, only if using reviews>
GOOGLE_PLACE_ID=<optional, only if using reviews>
BLOB_READ_WRITE_TOKEN=<from Vercel Blob>
```

All documented in `.env.example`.

---

## 7. Styles & Assets

### 7.1 Tailwind v4 plugin swap

Replace `@tailwindcss/vite` with `@tailwindcss/postcss`. New `postcss.config.mjs`:

```js
export default { plugins: { '@tailwindcss/postcss': {} } };
```

Existing Tailwind directives (`@import "tailwindcss";`, `@theme {...}`) and design tokens move into a single `src/app/globals.css` (merged from `src/styles/global.css` + `src/styles/tokens.css`).

### 7.2 Fonts

Move whatever fonts the site loads today to `next/font` — `next/font/google` for Google fonts (auto self-hosted, zero layout shift) or `next/font/local` for self-hosted woff2 files in `public/fonts/`. Applied via the `className` on the `<html>` tag in `[locale]/layout.tsx`.

### 7.3 Images

| Source | Component |
|---|---|
| Static assets in `public/` | `next/image` `<Image>` |
| Payload media | `next/image` `<Image>` reading `media.url` / `media.width` / `media.height` |

`next.config.mjs` `images` block:

```js
images: {
  remotePatterns: [
    { protocol: 'https', hostname: 'www.solusidapurrestoran.com' },
    // Vercel Blob hostname pattern added once first upload happens
  ],
  formats: ['image/avif', 'image/webp'],
}
```

`lib/images.ts` and `image-manifest.json` are deleted in Phase 10.

### 7.4 Static assets

`public/` is preserved as-is. Same URLs (favicons, OG fallback, etc.).

### 7.5 Media storage

Vercel Blob via `@payloadcms/storage-vercel-blob`. Configured in `payload.config.ts`:

```ts
plugins: [
  vercelBlobStorage({
    collections: { media: true },
    token: process.env.BLOB_READ_WRITE_TOKEN!,
  }),
]
```

### 7.6 Metadata

`generateMetadata()` in each route segment produces `<title>`, description, OG, hreflang alternates. SEO data sources from Payload (per-document `seoTitle`/`seoDescription`) with `site` global as fallback.

---

## 8. Repository Structure & Migration Sequence

### 8.1 Final folder structure

```
solusidapurrestoran/
├── src/
│   ├── app/
│   │   ├── [locale]/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── about/page.tsx
│   │   │   ├── contact/page.tsx
│   │   │   ├── services/{page.tsx,[slug]/page.tsx}
│   │   │   ├── artikel/{page.tsx,[slug]/page.tsx}
│   │   │   └── not-found.tsx
│   │   ├── (payload)/admin/[[...segments]]/page.tsx
│   │   ├── api/reviews/route.ts
│   │   ├── globals.css
│   │   ├── sitemap.ts
│   │   └── robots.ts
│   ├── components/
│   │   ├── nav/{Footer,Header,IntroLogo,StickyWA}.tsx
│   │   ├── sections/{PinnedHero,ProcessTimeline,...}.tsx
│   │   ├── ui/{Button,Blueprint,LanguageSwitch,...}.tsx
│   │   └── providers/MotionProvider.tsx
│   ├── lib/
│   │   ├── gsap.ts            kept
│   │   ├── lenis.ts           kept
│   │   ├── motion.ts          kept (small adjustments)
│   │   ├── reduced-motion.ts  kept
│   │   └── wa.ts              kept
│   ├── i18n/
│   │   ├── routing.ts
│   │   ├── request.ts
│   │   └── messages/{id,en,zh,ja,ko,ar}.json
│   ├── collections/
│   │   ├── Services.ts
│   │   ├── Articles.ts
│   │   ├── Clients.ts
│   │   ├── SiteConfig.ts
│   │   └── Media.ts
│   ├── payload.config.ts
│   └── middleware.ts
├── public/
├── scripts/
│   ├── fetch-assets.mjs       kept
│   └── migrate-content.mjs    new
├── docs/superpowers/{specs,plans}/
├── .env.example               new
├── next.config.mjs            new
├── postcss.config.mjs         new
├── tsconfig.json              updated
├── package.json               updated
└── vercel.json                updated
```

**Removed in Phase 10:** `astro.config.mjs`, `src/pages/*` (all `.astro`), `src/layouts/*`, `src/content/*` (after migration verified), `src/lib/{boot,i18n,page-copy,images}.ts`, `src/content/image-manifest.json`, `dist/`, `.astro/`, `STYLE_GUIDE_FRAMER.md`.

### 8.2 Phased migration (one commit per phase)

| Phase | Deliverable | Build target |
|---|---|---|
| 0 | `feat/nextjs-migration` branch; this design doc committed | Astro (unchanged) |
| 1 | Next.js scaffold: `package.json` deps, `next.config.mjs`, `tsconfig.json`, empty `[locale]/page.tsx` rendering "hello" | Next.js (stub) |
| 2 | Tailwind + PostCSS + globals.css + fonts | Next.js |
| 3 | next-intl middleware, routing, JSON messages extracted from `lib/i18n.ts` | Next.js |
| 4 | Payload v3 installed, all 5 collections, `(payload)/admin` mounted, Postgres connected, types generated | Next.js |
| 5 | `migrate-content.mjs` written and run; all docs × all locales in DB; spot-check via admin UI | Next.js |
| 6 | All 18 components (4 nav + 8 sections + 6 ui) and 3 layouts ported `.astro` → `.tsx`; `MotionProvider` wired | Next.js |
| 7 | All page templates implemented, fetching from Payload, animations live | Next.js |
| 8 | Services filter client island; Google Reviews API route + sample widget | Next.js |
| 9 | `sitemap.ts`, `robots.ts`, `generateMetadata` per route, hreflang alternates | Next.js |
| 10 | Cleanup deletions; `vercel.json` build command; `package.json` scripts | Next.js (cutover) |
| 11 | `npm run build` passes; manual smoke test of every route × locale; PR opened against `main` | Next.js (verified) |

Starting at Phase 1, the Astro build commands stop working (Astro deps removed from `package.json`). Astro **source files** remain in the repo as reference until Phase 10, which intentionally never get compiled by Next.js. Production is unaffected throughout because all work happens on the `feat/nextjs-migration` branch — `master` and `main` are untouched until the cutover PR is merged.

### 8.3 Branch and PR

- All work on `feat/nextjs-migration`. `master` and `main` untouched until PR.
- PR target: `main` (the repo's default branch per git status).
- Merging the PR is the only action that touches production. Vercel preview URL on every push to the branch.

---

## 9. Risks & Rollback

### 9.1 Risks

| # | Risk | Mitigation |
|---|---|---|
| 1 | Visual regression vs. current Astro site | Strict 1:1 commits; side-by-side preview with the live Astro site at every page-porting step; Vercel preview URL on every commit. |
| 2 | Lenis ↔ App Router navigation desync | `lenis.scrollTo(0, { immediate: true })` in `usePathname`-watching effect. |
| 3 | Content migration loss / corruption | Idempotent migration script; markdown source kept in git history through Phase 9; admin-UI spot-check before Phase 10 deletions. |
| 4 | React hydration mismatch (especially with locale `dir`/`lang`, GSAP timing) | All GSAP init inside `useEffect`; `suppressHydrationWarning` on `<html>` for `dir`/`lang` dynamic switches; React strict-mode tested. |
| 5 | SEO disruption | URLs byte-identical (verified slug pattern); `trailingSlash: true`; sitemap structure preserved with hreflang alternates; resubmit sitemap to Search Console post-cutover. |
| 6 | `/admin` exposed publicly | Payload requires login by default; first-user creation documented; Vercel password protection optional during initial deploy. |
| 7 | Vercel build failure (env vars, build timeout, Payload generation) | Full env-var documentation in `.env.example`; preview deploy validated before merge. |
| 8 | Database cost surprise (Neon free-tier limits) | Marketing-site traffic stays inside free tier; Payload caching enabled; query monitoring after launch. |

### 9.2 Rollback

- **Phases 1–9:** production runs from `master`/`main` (untouched). Abandoning the branch is the rollback.
- **Phase 10 cutover (PR merged):** Vercel deployment history allows one-click rollback to the previous Astro deploy. Effective rollback time: under 60 seconds.
- **Content rollback:** every markdown file is preserved in git history. Even with a wiped DB, re-running `migrate-content.mjs` recovers full state.
- **Domain / DNS:** unchanged. No third-party DNS rollback needed.

### 9.3 User-confirmed checkpoints (claude will not proceed without consent)

- Pushing to `master` or `main`.
- Deletion commit in Phase 10 — staged, then user confirms before commit.
- Merging the PR.
- Any change to Vercel project settings.

---

## 10. Out of Scope (explicit)

- Visual redesign of any kind.
- Adding tests / test infrastructure.
- Switching deploy host or domain.
- Form submission backend (contact form, lead capture).
- Switching package manager.
- Building all third-party integrations (only Google Reviews reference implementation is built).
- Migrating to a monorepo or workspace structure.
- Custom Payload admin UI theming / branding.
- Replacing GSAP or Lenis with another animation library.
- Adding auth-protected user accounts.

---

## 11. References

- Astro project source: `src/` (current state, retained as reference until Phase 10).
- Existing style guide: `STYLE_GUIDE.md` (visual reference, retained).
- Existing animation library: `src/lib/{gsap,lenis,motion,reduced-motion}.ts` (retained).
- Next.js 15 App Router docs.
- Payload v3 docs.
- next-intl docs.

---

## 12. Approvals

- Design discussed and approved by user via brainstorming session 2026-04-30.
- Implementation plan: to be written next via `superpowers:writing-plans`.
