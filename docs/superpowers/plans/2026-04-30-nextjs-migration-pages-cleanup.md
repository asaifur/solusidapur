# Next.js Migration — Pages, Server Features, SEO, Cleanup, PR (Phases 7–11)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build all the page templates that use the Phase 6 components, add the planned server features (services filter UI + Google Reviews scaffolding), wire SEO (sitemap, robots, metadata, hreflang), delete the Astro source files, and open the cutover PR. End state: the Next.js site looks visually identical to the Astro version, deploys cleanly, and the PR is ready for review against `main`.

**Architecture:** All public pages are Server Components rendering inside `[locale]/`. Each page fetches Payload data via `getPayloadInstance()` and passes typed data into the already-ported components. URLs are byte-identical to Astro's: `/`, `/about/`, `/contact/`, `/services/`, `/services/[slug]/`, `/artikel/`, `/artikel/[slug]/` (with locale prefixes for non-default locales).

**Tech stack:** Next.js 15.4 App Router, React 19, TypeScript 5, next-intl 3.26, Payload v3.84, Postgres (Neon).

**Branch:** continue on `feat/nextjs-migration` (already ~70 commits ahead of `main` after Phase 6).

**Foundation state:**
- All 21 components ported (`src/components/{ui,sections,nav}/*.tsx` + `MotionProvider`)
- ArticleLayout component ready at `src/components/layouts/ArticleLayout.tsx`
- `[locale]/layout.tsx` renders Header + Footer + StickyWA + MotionProvider, fetches site data + service slugs from Payload
- 11 services + 3 articles + 3 clients + site config in Payload (Neon Postgres)
- `getPayloadInstance()` helper at `src/lib/payload.ts` — server-side memoized
- `RichText` component from `@payloadcms/richtext-lexical/react` available for body rendering

---

## Conventions for all page tasks

Each page is a Server Component with this skeleton:

```tsx
import { setRequestLocale } from 'next-intl/server';
import { getPayloadInstance } from '@/lib/payload';

export async function generateStaticParams() {
  return [{ locale: 'id' }, { locale: 'en' }, { locale: 'zh' }, { locale: 'ja' }, { locale: 'ko' }, { locale: 'ar' }];
}

type Params = Promise<{ locale: string }>;

export default async function SomePage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const payload = await getPayloadInstance();
  const data = await payload.find({ collection: '...', locale: locale as any, ... });

  return (
    <>
      <SomeSection data={data.docs} />
      ...
    </>
  );
}
```

For pages with dynamic `[slug]`, also export `generateStaticParams` returning `(locale, slug)` tuples queried from Payload.

For metadata, export `generateMetadata`:

```tsx
import type { Metadata } from 'next';

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  // fetch site config + maybe page-specific data, return Metadata
}
```

Components from Phase 6 are imported from `@/components/...` and accept the data they need as props (already documented per component in Phase 6 plan).

---

# Phase 7: Page Templates (8 tasks)

## Task 7.1: Home page

**Files:**
- Modify: `src/app/[locale]/page.tsx` (currently the migration stub)

- [ ] **Step 1:** Read `src/pages/index.astro` to understand the home page composition and order of sections.

- [ ] **Step 2:** Replace `[locale]/page.tsx` with a Server Component that fetches:
   - Pillar services (`category === 'pillar'`, sorted by order, 3 items expected)
   - Category services (`category != 'pillar'`, sorted by order)
   - Clients (Payload `clients` collection)
   - Site global (already fetched in layout, but re-fetch here for stats)

   Render the section sequence matching the Astro source (likely): `<PinnedHero>` → `<ServicePillars>` → `<MaterialGrades>` → `<CategoryRail>` → `<StatsStrip>` → `<ProcessTimeline>` → `<ClientMarquee>` → `<CtaBlock>`. Adjust to match the actual `index.astro` order.

- [ ] **Step 3:** Run `npm run typecheck` — must exit 0. Fix any prop-shape mismatches.

- [ ] **Step 4:** Verify in dev server. Visit `/` (Indonesian), `/en/`. Take a `preview_screenshot`. Compare to your memory of the Astro version. Don't try to fix visual regressions in this task — log them.

- [ ] **Step 5:** Commit: `feat(page): build home page using ported sections from Payload data`

---

## Task 7.2: About page

**Files:**
- Create: `src/app/[locale]/about/page.tsx`

- [ ] **Step 1:** Read `src/pages/about.astro` for content and section composition.

- [ ] **Step 2:** Write the about page. Likely contains: hero, story/timeline, values/principles, team or credentials, CTA. Most copy is from `i18n.ts` → check `src/i18n/messages/id.json` for relevant keys. If `about.*` keys are missing, add them to all 6 locale JSON files sourcing from `src/lib/i18n.ts` (similar pattern to component porting).

- [ ] **Step 3:** Run `npm run typecheck`. Verify in dev server at `/about/`.

- [ ] **Step 4:** Commit: `feat(page): build about page`

---

## Task 7.3: Contact page

**Files:**
- Create: `src/app/[locale]/contact/page.tsx`

- [ ] **Step 1:** Read `src/pages/contact.astro`.

- [ ] **Step 2:** Write the contact page. Pulls site config (phone, address, hours, socials) from Payload. Each contact method is a deeplink (WhatsApp, email, maps). The original Astro had no form submission — this is just static contact info. **Don't add a form.**

- [ ] **Step 3:** Run typecheck. Verify in dev server at `/contact/`.

- [ ] **Step 4:** Commit: `feat(page): build contact page with site contact methods`

---

## Task 7.4: Services index

**Files:**
- Create: `src/app/[locale]/services/page.tsx`

- [ ] **Step 1:** Read `src/pages/services/index.astro`.

- [ ] **Step 2:** Write the services index. Fetches all services (or all non-pillar services), groups them by category if the original did. Includes the pillars as a hero section.

   This is also the page where the **services filter UI** (Phase 8) lands later. For now, just render all services in their natural order.

- [ ] **Step 3:** Run typecheck. Verify at `/services/`.

- [ ] **Step 4:** Commit: `feat(page): build services index`

---

## Task 7.5: Service detail

**Files:**
- Create: `src/app/[locale]/services/[slug]/page.tsx`

- [ ] **Step 1:** Read `src/pages/services/[slug].astro`.

- [ ] **Step 2:** Write the service detail page. `generateStaticParams` fetches `(locale, slug)` for every published service from Payload. Page fetches the specific service by slug+locale and renders: hero, blurb, description, specs table, items list, body (via `<RichText>`), gallery (if any), related services, CTA.

   Use `notFound()` from `next/navigation` if the service isn't found.

- [ ] **Step 3:** Run typecheck. Verify at e.g. `/services/cooking-equipment/` and `/en/services/cooking-equipment/`.

- [ ] **Step 4:** Commit: `feat(page): build service detail page`

---

## Task 7.6: Articles index

**Files:**
- Create: `src/app/[locale]/artikel/page.tsx`

- [ ] **Step 1:** Read `src/pages/artikel/index.astro`.

- [ ] **Step 2:** Write the articles index. Fetches all published articles from Payload sorted by `publishedAt` desc. Renders article cards with hero image (next/image), title, excerpt, date, author, tags.

- [ ] **Step 3:** Run typecheck. Verify at `/artikel/`.

- [ ] **Step 4:** Commit: `feat(page): build articles index`

---

## Task 7.7: Article detail

**Files:**
- Create: `src/app/[locale]/artikel/[slug]/page.tsx`

- [ ] **Step 1:** Read `src/pages/artikel/[slug].astro`.

- [ ] **Step 2:** Write the article detail page. `generateStaticParams` fetches `(locale, slug)` per article. Page fetches the article and renders via the already-ported `<ArticleLayout>` component (from Phase 6).

   Below the body, optionally include a "related articles" rail (3 most recent articles other than the current one).

- [ ] **Step 3:** Run typecheck. Verify at e.g. `/artikel/ducting-untuk-pemula/`.

- [ ] **Step 4:** Commit: `feat(page): build article detail page`

---

## Task 7.8: 404 page

**Files:**
- Create: `src/app/[locale]/not-found.tsx`

- [ ] **Step 1:** Read `src/pages/404.astro` (or any localized variant like `src/pages/en/404.astro`).

- [ ] **Step 2:** Write the localized 404. Server Component using `useTranslations('notFound')` for title/description/back-home text. Should match the Astro design: minimal page with a back-to-home link.

- [ ] **Step 3:** Verify by visiting an invalid URL like `/this-does-not-exist/`. Should render the 404 not the layout-less default.

- [ ] **Step 4:** Commit: `feat(page): localized 404 page`

---

## Phase 7 Verification

- [ ] `npm run build` passes with all locale routes prerendered.
- [ ] Manual smoke test in browser: every page × at least 2 locales (id and en).
- [ ] `git status` clean.

---

# Phase 8: Server-Side Features (3 tasks)

## Task 8.1: Services filter UI

**Files:**
- Create: `src/components/sections/ServicesFilterClient.tsx`
- Modify: `src/app/[locale]/services/page.tsx`

- [ ] **Step 1:** Write `ServicesFilterClient.tsx` as a client component. Accepts `services: Service[]` and renders:
   - Filter chips/tabs at the top (All / Pillar / Cooking / Working / Washing / Baking / Bar-Display / Gas / Fresh-Air / Ducting). Use `useTranslations('rail')` or similar for chip labels.
   - State: `selectedCategory: string | 'all'` via `useState`.
   - Filter the services array client-side based on selected chip.
   - Render filtered services as cards.

- [ ] **Step 2:** Modify `src/app/[locale]/services/page.tsx` to render `<ServicesFilterClient services={services.docs} />` for the filterable section.

- [ ] **Step 3:** Verify in browser. Click each filter chip and confirm the cards filter without a server roundtrip.

- [ ] **Step 4:** Commit: `feat(filter): add client-side services filter UI`

---

## Task 8.2: `fetchWithCache` helper + Google Reviews route

**Files:**
- Create: `src/lib/fetchWithCache.ts`
- Create: `src/app/api/reviews/route.ts`

- [ ] **Step 1:** Write `fetchWithCache.ts`:

```ts
type CacheOpts = { revalidate?: number };

export async function fetchWithCache<T>(url: string, opts: CacheOpts = {}): Promise<T | null> {
  const revalidate = opts.revalidate ?? 3600;
  try {
    const res = await fetch(url, { next: { revalidate } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
```

- [ ] **Step 2:** Write `src/app/api/reviews/route.ts`:

```ts
import { NextResponse } from 'next/server';
import { fetchWithCache } from '@/lib/fetchWithCache';

export const revalidate = 3600;

export async function GET() {
  const placeId = process.env.GOOGLE_PLACE_ID;
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!placeId || !apiKey) {
    return NextResponse.json({ reviews: [], rating: null, total: 0, configured: false });
  }
  const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=reviews,rating,user_ratings_total&key=${apiKey}`;
  const data = await fetchWithCache<any>(url, { revalidate: 3600 });
  if (!data) {
    return NextResponse.json({ reviews: [], rating: null, total: 0, error: true });
  }
  return NextResponse.json({
    reviews: data.result?.reviews ?? [],
    rating: data.result?.rating ?? null,
    total: data.result?.user_ratings_total ?? 0,
    configured: true,
  });
}
```

- [ ] **Step 3:** Test by visiting `/api/reviews/` in the browser. Without env vars set, expect `{ reviews: [], rating: null, total: 0, configured: false }`.

- [ ] **Step 4:** Commit: `feat(api): add fetchWithCache helper and Google Reviews route (with graceful fallback)`

---

## Task 8.3: Optional Google Reviews widget (deferred)

Skip this task at execution time. The infrastructure (route + helper) is in place; we'll add a UI widget when the user actually wants reviews displayed somewhere on the site. No commit.

---

# Phase 9: SEO + Metadata (3 tasks)

## Task 9.1: `sitemap.ts`

**Files:**
- Create: `src/app/sitemap.ts`

- [ ] **Step 1:** Write a sitemap that emits one URL per `(locale, route)` pair. Routes: `/`, `/about/`, `/contact/`, `/services/`, `/services/[slug]/`, `/artikel/`, `/artikel/[slug]/`. Locales: 6 of them with `as-needed` prefix (id has no prefix).

```ts
import type { MetadataRoute } from 'next';
import { getPayloadInstance } from '@/lib/payload';
import { routing } from '@/i18n/routing';

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.solusidapurrestoran.com';

function localePath(locale: string, path: string) {
  if (locale === routing.defaultLocale) return `${BASE}${path}`;
  return `${BASE}/${locale}${path}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayloadInstance();
  const [services, articles] = await Promise.all([
    payload.find({ collection: 'services', locale: 'id' as any, limit: 100 }),
    payload.find({ collection: 'articles', locale: 'id' as any, limit: 100 }),
  ]);

  const staticPaths = ['/', '/about/', '/contact/', '/services/', '/artikel/'];
  const dynamicPaths = [
    ...services.docs.map((s: any) => `/services/${s.slug}/`),
    ...articles.docs.map((a: any) => `/artikel/${a.slug}/`),
  ];
  const allPaths = [...staticPaths, ...dynamicPaths];

  return allPaths.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: localePath(locale, path),
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((l) => [l, localePath(l, path)])
        ),
      },
    }))
  );
}
```

- [ ] **Step 2:** Verify `/sitemap.xml` returns valid XML with all expected URLs.

- [ ] **Step 3:** Commit: `feat(seo): emit multi-locale sitemap with hreflang alternates from Payload data`

---

## Task 9.2: `robots.ts`

**Files:**
- Create: `src/app/robots.ts`

- [ ] **Step 1:** Write:

```ts
import type { MetadataRoute } from 'next';

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.solusidapurrestoran.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin/', '/api/'] },
    ],
    sitemap: `${BASE}/sitemap.xml`,
  };
}
```

- [ ] **Step 2:** Verify `/robots.txt`.

- [ ] **Step 3:** Commit: `feat(seo): add robots.txt allowing public, blocking /admin and /api`

---

## Task 9.3: `generateMetadata` per route

**Files:**
- Modify: every page file in `src/app/[locale]/**/*.tsx` to add `generateMetadata`.

- [ ] **Step 1:** For each page, add a `generateMetadata` function that:
   - Returns title (page-specific + site title suffix from `site.seoTitleSuffix`)
   - Returns description (page-specific or fallback to `site.seoDefaultDescription`)
   - Returns `alternates.languages` map for hreflang
   - Returns OpenGraph metadata (title, description, locale, type, url)

   Use a shared helper to reduce repetition. Add helper at `src/lib/metadata.ts`:

```ts
import type { Metadata } from 'next';
import { getPayloadInstance } from '@/lib/payload';
import { routing } from '@/i18n/routing';

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.solusidapurrestoran.com';

export async function buildMetadata({
  locale, path, title, description,
}: {
  locale: string; path: string; title?: string; description?: string;
}): Promise<Metadata> {
  const payload = await getPayloadInstance();
  const site: any = await payload.findGlobal({ slug: 'site', locale: locale as any });

  const fullTitle = title ? `${title}${site.seoTitleSuffix ?? ''}` : (site.seoTitleSuffix ?? 'Solusi Dapur Restoran');
  const fullDesc = description ?? site.seoDefaultDescription ?? '';
  const url = locale === routing.defaultLocale ? `${BASE}${path}` : `${BASE}/${locale}${path}`;
  const alternates = Object.fromEntries(
    routing.locales.map((l) => [l, l === routing.defaultLocale ? `${BASE}${path}` : `${BASE}/${l}${path}`])
  );

  return {
    title: fullTitle,
    description: fullDesc,
    alternates: { canonical: url, languages: alternates },
    openGraph: { title: fullTitle, description: fullDesc, locale, url, type: 'website' },
  };
}
```

- [ ] **Step 2:** Wire `generateMetadata` into each page using the helper. For `[slug]` pages, pull title/description from the document's `seoTitle`/`seoDescription` fields.

- [ ] **Step 3:** Verify by viewing page source on a few routes. Should see correct `<title>`, `<meta description>`, `<link rel="canonical">`, hreflang `<link>` tags.

- [ ] **Step 4:** Commit: `feat(seo): add generateMetadata with hreflang alternates and OG to all routes`

---

# Phase 10: Cleanup (5 tasks)

**Important:** All these tasks are deletions. Each task ends with a commit so we can roll back individually if needed. Run `npm run build` between tasks 10.1 and 10.5 — it should pass after each.

## Task 10.1: Delete Astro pages

**Files:**
- Delete: `src/pages/**/*` (entire `src/pages/` directory)

- [ ] **Step 1:** Confirm with the user before deleting (this is destructive). Once confirmed:

```bash
rm -rf C:/@develop/parallax/solusidapurrestoran/src/pages
```

- [ ] **Step 2:** Update `tsconfig.json` to remove `"src/pages"` from the exclude list (it's a no-op now that the directory is gone).

- [ ] **Step 3:** Run `npm run build`. Must pass.

- [ ] **Step 4:** Commit: `chore(cleanup): delete Astro src/pages — all pages now in src/app/[locale]`

---

## Task 10.2: Delete Astro layouts

```bash
rm -rf C:/@develop/parallax/solusidapurrestoran/src/layouts
```

Update `tsconfig.json` exclude. Run build. Commit: `chore(cleanup): delete Astro src/layouts`

---

## Task 10.3: Delete Astro components (.astro files only)

Iterate `src/components/**/*.astro`:

```bash
find C:/@develop/parallax/solusidapurrestoran/src/components -name "*.astro" -delete
```

Update `tsconfig.json` exclude. The `.tsx` files in the same dirs stay. Run build. Commit: `chore(cleanup): delete Astro component sources — .tsx replacements active`

---

## Task 10.4: Delete Astro content + dead lib files

- [ ] **Step 1:** Confirm with the user that the migration imported all content correctly. Spot-check the admin UI.

- [ ] **Step 2:** Delete:

```bash
rm -rf C:/@develop/parallax/solusidapurrestoran/src/content
rm C:/@develop/parallax/solusidapurrestoran/src/lib/boot.ts
rm C:/@develop/parallax/solusidapurrestoran/src/lib/i18n.ts
rm C:/@develop/parallax/solusidapurrestoran/src/lib/images.ts
rm C:/@develop/parallax/solusidapurrestoran/src/lib/page-copy.ts
```

If `wa.ts` imports from `src/content/site.json` and is now dead, delete it too. Otherwise leave it.

- [ ] **Step 3:** Update `tsconfig.json` — remove `"src/content"` and the `src/lib/{boot,i18n,images,page-copy}.ts` entries from `exclude`.

- [ ] **Step 4:** Run `npm run build`. If it fails because some `.tsx` file still imports from a deleted path, fix the import.

- [ ] **Step 5:** Commit: `chore(cleanup): delete src/content and dead lib files (boot/i18n/images/page-copy)`

---

## Task 10.5: Delete Astro config + build artifacts + style guide

- [ ] **Step 1:**

```bash
rm C:/@develop/parallax/solusidapurrestoran/astro.config.mjs
rm -rf C:/@develop/parallax/solusidapurrestoran/.astro
rm -rf C:/@develop/parallax/solusidapurrestoran/dist
rm C:/@develop/parallax/solusidapurrestoran/STYLE_GUIDE_FRAMER.md
```

(Keep `STYLE_GUIDE.md` — it's general design reference, not Astro-specific. Or delete if you'd prefer.)

- [ ] **Step 2:** Update `vercel.json` if it had Astro-specific commands. New build target is just `next build`.

- [ ] **Step 3:** Final `npm run build`. Final `npm run typecheck`. Both must pass.

- [ ] **Step 4:** Commit: `chore(cleanup): delete astro.config.mjs and Astro build artifacts; update vercel.json for Next.js`

---

# Phase 11: Verification + PR (3 tasks)

## Task 11.1: Final smoke test

- [ ] **Step 1:** Start dev server. Visit every route in every locale (or at least id + en):
  - `/`, `/about/`, `/contact/`, `/services/`, `/services/cooking-equipment/`, `/artikel/`, `/artikel/ducting-untuk-pemula/`, `/this-does-not-exist/` (should 404)
  - Repeat for `/en/...`
  - Spot-check `/zh/`, `/ja/`, `/ko/`, `/ar/` for at least the home page

- [ ] **Step 2:** Verify Payload admin still works at `/admin/`. Log in, verify content is editable.

- [ ] **Step 3:** Verify `sitemap.xml` and `robots.txt`.

- [ ] **Step 4:** Note any visual regressions in a follow-up issue file (don't fix now — track for a polish pass).

## Task 11.2: Push and verify on GitHub

- [ ] **Step 1:** `git push origin feat/nextjs-migration` (already tracked).

- [ ] **Step 2:** Verify the branch on GitHub: `gh repo view sandalkuilang/solusidapurrestoran --branch feat/nextjs-migration`.

## Task 11.3: Open the cutover PR

- [ ] **Step 1:** Open PR with detailed body:

```bash
gh pr create --base main --head feat/nextjs-migration --title "Migrate from Astro 5.1 to Next.js 15 + Payload v3" --body "$(cat <<'EOF'
## Summary
Full migration of the Solusi Dapur Restoran marketing site from Astro 5.1 to Next.js 15 App Router + Payload v3 + Postgres (Neon).

## What changed
- Replaced Astro with Next.js 15.4 (App Router, RSC, ISR-ready)
- Added Payload v3 CMS at /admin/ for editing services, articles, clients, site config (all 6 locales)
- Migrated all content (11 services + 3 articles + 3 clients + site config) from markdown/JSON into Postgres
- Ported all 21 components and 3 layouts from .astro to .tsx
- Set up next-intl for i18n (replaces Astro's built-in i18n; same as-needed URL prefix pattern preserved)
- Wired sitemap, robots, hreflang, OpenGraph metadata
- Kept all URLs byte-identical to the Astro version (trailing slash, no path changes)
- Animations preserved: GSAP + Lenis wrapped in MotionProvider client component

## What stayed the same
- All public URLs (zero SEO disruption expected)
- Visual design (1:1 fidelity goal — strict 1:1 was the user requirement)
- Animation timing
- Vercel deployment target

## Test plan
- [x] `npm run typecheck` clean
- [x] `npm run build` passes (all locales prerendered)
- [x] Manual smoke test of every route × every locale
- [x] Payload admin reachable, content editable
- [x] sitemap.xml and robots.txt valid
- [ ] Vercel preview deploy (CI)
- [ ] Visual diff against Astro production (manual)

## Rollback
Vercel deployment history allows one-click rollback. Astro source files are preserved in git history (deleted in Phase 10 of this branch).

## Follow-ups (separate PRs)
- Patch-package for the Payload loadEnv.js fix so it survives node_modules wipes
- Verify all GSAP animations match Astro version (some sections may have small timing drift)
- Add Google Reviews widget when desired (infra is in place)
- Bump Next.js to 15.5+ once Payload's peer dep range allows
EOF
)"
```

- [ ] **Step 2:** Reply to user with the PR URL.

---

## Final state after all phases

The Next.js migration is complete on `feat/nextjs-migration`. Production still runs Astro from `main` until the user merges the PR. Vercel preview deploys validate the new branch before cutover.
