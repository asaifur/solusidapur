# Next.js Migration — Foundation Plan (Phases 1–5)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Astro 5.1 build with a Next.js 15 App Router scaffold, set up Tailwind v4 + next-intl + Payload v3, and migrate all existing markdown/JSON content into a Postgres-backed Payload CMS. End state: Next.js dev server runs, locales switch correctly, admin UI at `/admin` shows all migrated content.

**Architecture:** Phased migration on the `feat/nextjs-migration` branch. Every phase ends with a buildable, runnable state. Each task lands as one focused commit. Follows the approved design at [docs/superpowers/specs/2026-04-30-nextjs-migration-design.md](../specs/2026-04-30-nextjs-migration-design.md).

**Tech stack:** Next.js 15.x (App Router) · React 19 · TypeScript 5.7 · Tailwind v4 · next-intl 3.x · Payload v3.x · Neon Postgres · Vercel Blob.

**Out of scope for this plan:** component porting (Phase 6), pages (Phase 7), server features (Phase 8), SEO metadata (Phase 9), cleanup (Phase 10), final verification (Phase 11). Those land in a follow-up plan once Phases 1–5 are verified working.

**Prerequisites the user must complete before execution:**

1. **Neon Postgres database**
   - Sign up at [https://neon.tech](https://neon.tech) (free tier).
   - Create a new project named `solusidapurrestoran`.
   - Copy the **Direct connection** Postgres connection string (looks like `postgres://user:pass@xx.neon.tech/db?sslmode=require`).
   - Save it as `DATABASE_URI` in `.env.local` (created in Task 4.1).

2. **Payload secret**
   - Generate a 32+ character random string: `openssl rand -base64 32` or any password generator.
   - Save as `PAYLOAD_SECRET` in `.env.local`.

3. **(Optional, only if using Vercel Blob in production)** Vercel Blob token
   - In Vercel dashboard → Storage → Create Blob store → copy the read/write token.
   - Save as `BLOB_READ_WRITE_TOKEN` in `.env.local`.
   - Local dev can skip this; Payload will store uploads on disk locally.

The agent **will not** attempt to create these accounts or generate secrets autonomously. If the user has not provided them when execution reaches the relevant task, the agent will pause and ask.

---

## Phase 1: Next.js Scaffold

Replaces Astro with a minimal Next.js 15 App Router project that renders a "Migration in progress" stub at `/`. After this phase, `npm run dev` starts the Next.js dev server.

### Task 1.1: Replace package.json dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Read current `package.json`**

Run: Read tool on `C:/@develop/parallax/solusidapurrestoran/package.json`.

Expected: see Astro 5.1 deps + scripts.

- [ ] **Step 2: Replace `package.json` content**

Write the following content to `package.json`:

```json
{
  "name": "solusidapurrestoran",
  "version": "0.2.0",
  "private": true,
  "description": "Sodara Stainless / Solusi Dapur Restoran — Next.js 15 + Payload v3",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "fetch-assets": "node scripts/fetch-assets.mjs"
  },
  "dependencies": {
    "next": "^15.1.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@types/node": "^22.10.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "typescript": "^5.7.2"
  },
  "engines": {
    "node": ">=20.11.0"
  }
}
```

Note: `type: "module"` is removed (Next.js does not require it; will be added back later if any ESM-only files need it). All Astro deps removed. GSAP/Lenis/Tailwind added in later phases.

- [ ] **Step 3: Delete the Astro lockfile and node_modules**

Run:
```bash
rm -rf C:/@develop/parallax/solusidapurrestoran/node_modules C:/@develop/parallax/solusidapurrestoran/package-lock.json
```

Expected: silent success.

- [ ] **Step 4: Install new dependencies**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm install
```

Expected: `package-lock.json` regenerated. `node_modules/next/` exists. No errors. May take ~30 seconds.

- [ ] **Step 5: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add package.json package-lock.json && git commit -m "feat(scaffold): swap Astro deps for Next.js 15 + React 19"
```

Expected: commit lands on `feat/nextjs-migration` branch.

---

### Task 1.2: Create `next.config.mjs` and update `tsconfig.json`

**Files:**
- Create: `next.config.mjs`
- Modify: `tsconfig.json`
- Delete: `astro.config.mjs` (kept on disk for reference until Phase 10 — DO NOT DELETE in this task)

- [ ] **Step 1: Create `next.config.mjs`**

Write to `C:/@develop/parallax/solusidapurrestoran/next.config.mjs`:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'www.solusidapurrestoran.com' }
    ],
    formats: ['image/avif', 'image/webp']
  }
};

export default nextConfig;
```

`trailingSlash: true` matches Astro's `trailingSlash: 'always'` so URLs stay byte-identical.

- [ ] **Step 2: Read current `tsconfig.json`**

Run: Read tool on `C:/@develop/parallax/solusidapurrestoran/tsconfig.json`.

- [ ] **Step 3: Replace `tsconfig.json` content**

Write to `C:/@develop/parallax/solusidapurrestoran/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules", "src/pages", "src/layouts", "src/components/**/*.astro"]
}
```

The `exclude` list keeps Astro source from being type-checked by Next.js while we still have it on disk.

- [ ] **Step 4: Verify the config is valid**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npx tsc --noEmit --project tsconfig.json
```

Expected: no output, exit code 0. (No `.tsx` files exist yet, so nothing to check.)

- [ ] **Step 5: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add next.config.mjs tsconfig.json && git commit -m "feat(scaffold): add next.config.mjs and Next.js-tuned tsconfig"
```

---

### Task 1.3: Create stub root layout and home page

**Files:**
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/globals.css`

Note: this task uses a flat (non-localized) structure. Phase 3 moves it to `[locale]/` once next-intl is wired.

- [ ] **Step 1: Create `src/app/globals.css`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/app/globals.css`:

```css
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; font-family: system-ui, sans-serif; }
body { background: #0b0c0e; color: #e8e8e8; min-height: 100vh; }
```

(Will be replaced in Phase 2 with the merged Tailwind + tokens content.)

- [ ] **Step 2: Create `src/app/layout.tsx`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/app/layout.tsx`:

```tsx
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Solusi Dapur Restoran',
  description: 'Sodara Stainless — fabrikasi stainless custom, ducting, instalasi gas komersil.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 3: Create `src/app/page.tsx`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/app/page.tsx`:

```tsx
export default function HomePage() {
  return (
    <main style={{ padding: '4rem', textAlign: 'center' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Migration in progress</h1>
      <p>Next.js 15 scaffold is up. Phase 1 complete.</p>
    </main>
  );
}
```

- [ ] **Step 4: Run the dev server and verify**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run dev
```

Expected: server starts on `http://localhost:3000`. Output includes `▲ Next.js 15.x.x` and `Ready in <time>`.

Open `http://localhost:3000` in a browser. Expected: see "Migration in progress" heading.

Stop the dev server (Ctrl+C).

- [ ] **Step 5: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add src/app && git commit -m "feat(scaffold): add stub root layout and home page"
```

---

### Task 1.4: Add `next-env.d.ts` to `.gitignore` follow-up + verify build

**Files:**
- Verify: `next-env.d.ts` is gitignored (already added in repo init)
- Modify: none if no issues

- [ ] **Step 1: Run a production build**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run build
```

Expected: Next.js compiles, output mentions `Route (app) /` as a static page. Exit code 0.

- [ ] **Step 2: Run typecheck**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run typecheck
```

Expected: no output, exit code 0.

- [ ] **Step 3: Verify `.gitignore` is excluding `next-env.d.ts` and `.next/`**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && git status --ignored 2>&1 | head -20
```

Expected: `.next/` and `next-env.d.ts` shown as ignored. If not, append to `.gitignore`:

```
.next/
next-env.d.ts
```

- [ ] **Step 4: Commit (if `.gitignore` changed; otherwise skip)**

If `.gitignore` was modified:
```bash
cd C:/@develop/parallax/solusidapurrestoran && git add .gitignore && git commit -m "chore: ensure Next.js artifacts are gitignored"
```

---

## Phase 2: Tailwind v4 + Styles

Adds Tailwind v4 via the PostCSS plugin (Next.js does not use Vite). Merges `src/styles/global.css` and `src/styles/tokens.css` into `src/app/globals.css`.

### Task 2.1: Install Tailwind v4 PostCSS

**Files:**
- Modify: `package.json`
- Create: `postcss.config.mjs`

- [ ] **Step 1: Install Tailwind**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm install -D tailwindcss@^4 @tailwindcss/postcss@^4
```

Expected: dependencies added under `devDependencies`. `package-lock.json` updated.

- [ ] **Step 2: Create `postcss.config.mjs`**

Write to `C:/@develop/parallax/solusidapurrestoran/postcss.config.mjs`:

```js
export default {
  plugins: {
    '@tailwindcss/postcss': {}
  }
};
```

- [ ] **Step 3: Verify build still works**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run build
```

Expected: build succeeds. PostCSS plugin is available but `globals.css` doesn't use Tailwind directives yet — no behavior change.

- [ ] **Step 4: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add package.json package-lock.json postcss.config.mjs && git commit -m "feat(styles): install Tailwind v4 + PostCSS plugin"
```

---

### Task 2.2: Merge tokens + global CSS into `src/app/globals.css`

**Files:**
- Modify: `src/app/globals.css`
- Reference: `src/styles/global.css` (read-only for this task)
- Reference: `src/styles/tokens.css` (read-only for this task)

- [ ] **Step 1: Read `src/styles/tokens.css`**

Run: Read tool on `C:/@develop/parallax/solusidapurrestoran/src/styles/tokens.css`.

Note the design tokens (CSS custom properties, `@theme` directives, color palette).

- [ ] **Step 2: Read `src/styles/global.css`**

Run: Read tool on `C:/@develop/parallax/solusidapurrestoran/src/styles/global.css`.

Note any `@layer`, `@import`, custom utilities, base resets, font-face declarations.

- [ ] **Step 3: Write merged `src/app/globals.css`**

Build the new content with this structure (in this order):

```css
@import "tailwindcss";

/* ===== Design tokens (from src/styles/tokens.css) ===== */
/* Paste the @theme {} block and any :root custom properties from tokens.css */

/* ===== Base styles (from src/styles/global.css) ===== */
/* Paste @layer base, html/body styles, font-face, and any reset rules */

/* ===== Utilities ===== */
/* Paste any @utility custom utilities */

/* ===== Components ===== */
/* Paste any @layer components content */
```

The exact content is the union of `tokens.css` + `global.css`. Preserve all rules verbatim except:
- Replace `@import './tokens.css';` with the inlined tokens content (since we merged).
- Keep `@import "tailwindcss";` as the first line.

Write the merged file to `C:/@develop/parallax/solusidapurrestoran/src/app/globals.css`.

- [ ] **Step 4: Run dev server and verify styling appears**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run dev
```

Open `http://localhost:3000`. Expected: page now has the project's brand background color and typography (whatever the tokens define), not the system defaults from Task 1.3. The "Migration in progress" heading inherits brand styling.

Stop the dev server.

- [ ] **Step 5: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add src/app/globals.css && git commit -m "feat(styles): merge tokens + global into app globals.css"
```

---

### Task 2.3: Configure fonts via `next/font`

**Files:**
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Determine which fonts the existing site uses**

Run: Grep for `font-family` and `@import` in `src/styles/`:

```
Grep tool, pattern: "font-family|@font-face|fonts.googleapis", path: src/styles
```

Identify the font(s) used. Common cases:
- Google Font via `<link>` in BaseLayout.astro — read `src/layouts/BaseLayout.astro` to confirm.
- Self-hosted woff2 in `public/fonts/` — check `public/` for a `fonts/` directory.

- [ ] **Step 2a (Google Font case): Wire `next/font/google`**

If a Google font is used (e.g., Inter, Manrope, Geist), modify `src/app/layout.tsx`:

```tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';  // <-- replace `Inter` with the actual font
import './globals.css';

const bodyFont = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body'
});

export const metadata: Metadata = {
  title: 'Solusi Dapur Restoran',
  description: 'Sodara Stainless — fabrikasi stainless custom, ducting, instalasi gas komersil.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={bodyFont.variable}>
      <body>{children}</body>
    </html>
  );
}
```

Then in `globals.css`, ensure `body` (or `@theme`) uses `var(--font-body)` for `font-family`.

- [ ] **Step 2b (Self-hosted case): Wire `next/font/local`**

If the fonts are local woff2 files in `public/fonts/`, instead use:

```tsx
import localFont from 'next/font/local';

const bodyFont = localFont({
  src: [
    { path: '../public/fonts/Brand-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../public/fonts/Brand-Bold.woff2', weight: '700', style: 'normal' }
  ],
  variable: '--font-body',
  display: 'swap'
});
```

Adjust the file paths and weights to match what's in `public/fonts/`.

- [ ] **Step 3: Remove any old `<link>` font tags**

If `src/app/layout.tsx` previously had `<link rel="preconnect" href="https://fonts.googleapis.com" ...>` or similar (it doesn't yet, but in case Phase 2.2 inadvertently introduced any), remove them.

- [ ] **Step 4: Verify in dev server**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run dev
```

Open `http://localhost:3000`. Inspect `<body>` typography: it should use the brand font, not system default. Check Network panel: no `fonts.googleapis.com` request — the font is self-hosted by Next.js.

Stop the dev server.

- [ ] **Step 5: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add src/app/layout.tsx && git commit -m "feat(styles): wire next/font for self-hosted brand typography"
```

---

## Phase 3: Internationalization (next-intl)

Sets up next-intl 3.x with the `as-needed` locale-prefix pattern. Restructures `src/app/page.tsx` into `src/app/[locale]/page.tsx`. Extracts UI strings from `src/lib/i18n.ts` into per-locale JSON message files.

### Task 3.1: Install `next-intl`

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm install next-intl@^3
```

Expected: `next-intl` added to `dependencies`.

- [ ] **Step 2: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add package.json package-lock.json && git commit -m "feat(i18n): install next-intl"
```

---

### Task 3.2: Create i18n routing config

**Files:**
- Create: `src/i18n/routing.ts`

- [ ] **Step 1: Write `src/i18n/routing.ts`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/i18n/routing.ts`:

```ts
import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
  locales: ['id', 'en', 'zh', 'ja', 'ko', 'ar'] as const,
  defaultLocale: 'id',
  localePrefix: 'as-needed'
});

export type Locale = (typeof routing.locales)[number];

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
```

- [ ] **Step 2: Verify typecheck**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run typecheck
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add src/i18n/routing.ts && git commit -m "feat(i18n): add next-intl routing config"
```

---

### Task 3.3: Create middleware

**Files:**
- Create: `src/middleware.ts`

- [ ] **Step 1: Write `src/middleware.ts`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/middleware.ts`:

```ts
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Match all paths except API routes, Next.js internals, Payload admin, and static files
  matcher: ['/((?!api|admin|_next|_vercel|.*\\..*).*)']
};
```

- [ ] **Step 2: Verify typecheck**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run typecheck
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add src/middleware.ts && git commit -m "feat(i18n): add next-intl middleware with as-needed locale prefix"
```

---

### Task 3.4: Extract UI strings from `src/lib/i18n.ts` into JSON message files

**Files:**
- Create: `src/i18n/messages/id.json`
- Create: `src/i18n/messages/en.json`
- Create: `src/i18n/messages/zh.json`
- Create: `src/i18n/messages/ja.json`
- Create: `src/i18n/messages/ko.json`
- Create: `src/i18n/messages/ar.json`
- Reference: `src/lib/i18n.ts` (read-only)

- [ ] **Step 1: Read `src/lib/i18n.ts`**

Run: Read tool on `C:/@develop/parallax/solusidapurrestoran/src/lib/i18n.ts`.

Identify the data structure. Likely a flat dictionary like `{ 'nav.home': { id: 'Beranda', en: 'Home', ... }, ... }` or a nested object per locale.

Inventory the keys: navigation labels, button text, footer copy, form labels, generic UI strings. **Do not include marketing copy** (service titles, blurbs, descriptions) — those go to Payload in Phase 5, not next-intl.

- [ ] **Step 2: Define the message shape**

For consistency, use a nested namespace structure:

```json
{
  "nav": { "home": "...", "about": "...", "services": "...", "articles": "...", "contact": "..." },
  "common": { "readMore": "...", "back": "...", "loading": "...", "errorGeneric": "..." },
  "footer": { "rights": "...", "address": "...", "tagline": "..." },
  "languageSwitch": { "label": "..." },
  "404": { "title": "...", "description": "...", "backHome": "..." },
  "filter": { "all": "...", "category": "..." }
}
```

Adjust namespaces as needed based on the actual content of `src/lib/i18n.ts`.

- [ ] **Step 3: Write `src/i18n/messages/id.json`**

Populate with the Indonesian values from `i18n.ts`. Example shape (replace with real values):

```json
{
  "nav": { "home": "Beranda", "about": "Tentang", "services": "Layanan", "articles": "Artikel", "contact": "Kontak" },
  "common": { "readMore": "Baca selengkapnya", "back": "Kembali" },
  "footer": { "rights": "Hak cipta dilindungi.", "address": "Depok, Indonesia" }
}
```

- [ ] **Step 4: Write the other 5 locale message files**

Repeat Step 3 for `en.json`, `zh.json`, `ja.json`, `ko.json`, `ar.json`. Use the same key structure with the corresponding translations from `src/lib/i18n.ts`.

- [ ] **Step 5: Validate JSON**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && node -e "['id','en','zh','ja','ko','ar'].forEach(l => JSON.parse(require('fs').readFileSync('src/i18n/messages/' + l + '.json', 'utf8')))"
```

Expected: no output, exit code 0. (Any malformed JSON will throw.)

- [ ] **Step 6: Verify same key set across all locales**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && node -e "
const fs = require('fs');
const flatten = (obj, prefix = '') => Object.entries(obj).flatMap(([k, v]) =>
  v && typeof v === 'object' ? flatten(v, prefix + k + '.') : [prefix + k]
);
const locales = ['id','en','zh','ja','ko','ar'];
const keys = locales.map(l => new Set(flatten(JSON.parse(fs.readFileSync('src/i18n/messages/' + l + '.json', 'utf8')))));
const base = keys[0];
locales.slice(1).forEach((l, i) => {
  const k = keys[i + 1];
  const missing = [...base].filter(x => !k.has(x));
  const extra = [...k].filter(x => !base.has(x));
  if (missing.length || extra.length) {
    console.log(l, 'missing:', missing, 'extra:', extra);
    process.exit(1);
  }
});
console.log('OK: all locales have identical key sets');
"
```

Expected: `OK: all locales have identical key sets`. If mismatches, fix by adding/removing keys to match the `id` set.

- [ ] **Step 7: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add src/i18n/messages && git commit -m "feat(i18n): extract UI strings into next-intl JSON messages for all 6 locales"
```

---

### Task 3.5: Create i18n request config

**Files:**
- Create: `src/i18n/request.ts`

- [ ] **Step 1: Write `src/i18n/request.ts`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/i18n/request.ts`:

```ts
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !routing.locales.includes(locale as (typeof routing.locales)[number])) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default
  };
});
```

- [ ] **Step 2: Reference the request config in `next.config.mjs`**

Modify `C:/@develop/parallax/solusidapurrestoran/next.config.mjs`:

```js
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'www.solusidapurrestoran.com' }
    ],
    formats: ['image/avif', 'image/webp']
  }
};

export default withNextIntl(nextConfig);
```

- [ ] **Step 3: Typecheck**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run typecheck
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add src/i18n/request.ts next.config.mjs && git commit -m "feat(i18n): wire next-intl request config and Next.js plugin"
```

---

### Task 3.6: Move root pages into `[locale]/` segment

**Files:**
- Delete: `src/app/page.tsx`
- Delete: `src/app/layout.tsx`
- Create: `src/app/[locale]/layout.tsx`
- Create: `src/app/[locale]/page.tsx`

- [ ] **Step 1: Delete the flat root pages**

Run:
```bash
rm C:/@develop/parallax/solusidapurrestoran/src/app/page.tsx C:/@develop/parallax/solusidapurrestoran/src/app/layout.tsx
```

`src/app/globals.css` stays.

- [ ] **Step 2: Create `src/app/[locale]/layout.tsx`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/app/[locale]/layout.tsx`:

```tsx
import type { Metadata } from 'next';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Inter } from 'next/font/google';
import { routing } from '@/i18n/routing';
import '../globals.css';

const bodyFont = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body'
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: 'Solusi Dapur Restoran',
  description: 'Sodara Stainless — fabrikasi stainless custom, ducting, instalasi gas komersil.'
};

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const isRtl = locale === 'ar';

  return (
    <html
      lang={locale}
      dir={isRtl ? 'rtl' : 'ltr'}
      className={bodyFont.variable}
      suppressHydrationWarning
    >
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
```

Note: `Inter` font is a placeholder — adjust to whatever was decided in Task 2.3.

- [ ] **Step 3: Create `src/app/[locale]/page.tsx`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/app/[locale]/page.tsx`:

```tsx
import { setRequestLocale } from 'next-intl/server';
import { useTranslations } from 'next-intl';

export default async function HomePage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <HomeContent />;
}

function HomeContent() {
  const t = useTranslations('nav');

  return (
    <main style={{ padding: '4rem', textAlign: 'center' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>
        Migration in progress
      </h1>
      <p>Phase 3 complete: locale switching active.</p>
      <nav style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <span>{t('home')}</span>
        <span>{t('about')}</span>
        <span>{t('services')}</span>
        <span>{t('articles')}</span>
        <span>{t('contact')}</span>
      </nav>
    </main>
  );
}
```

- [ ] **Step 4: Run dev server and verify locale switching**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run dev
```

Visit each URL in a browser:
- `http://localhost:3000/` → should show Indonesian nav labels (Beranda, Tentang, …)
- `http://localhost:3000/en/` → English (Home, About, …)
- `http://localhost:3000/zh/` → Chinese
- `http://localhost:3000/ja/` → Japanese
- `http://localhost:3000/ko/` → Korean
- `http://localhost:3000/ar/` → Arabic, with `<html dir="rtl">` (inspect element to verify)

Stop dev server.

- [ ] **Step 5: Run build to verify SSG works for all locales**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run build
```

Expected: build output lists 6 prerendered routes (one per locale).

- [ ] **Step 6: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add src/app && git commit -m "feat(i18n): restructure to [locale] segment with locale-aware layout and home stub"
```

---

## Phase 4: Payload v3 + Postgres

Installs Payload v3, configures Postgres adapter, defines all 5 collections (services, articles, clients, media, site), mounts the admin UI at `/admin`, and runs the first migration.

### Task 4.1: Create `.env.local` and `.env.example`

**Files:**
- Create: `.env.local` (gitignored)
- Create: `.env.example` (committed)

- [ ] **Step 1: Create `.env.example`**

Write to `C:/@develop/parallax/solusidapurrestoran/.env.example`:

```env
# Postgres connection string from Neon (https://neon.tech)
DATABASE_URI=postgres://user:password@host.neon.tech/dbname?sslmode=require

# 32+ character random string for Payload auth
# Generate: openssl rand -base64 32
PAYLOAD_SECRET=replace-with-random-32-char-or-longer-string

# Public URL for canonical links and sitemap
NEXT_PUBLIC_SITE_URL=https://www.solusidapurrestoran.com

# Vercel Blob storage (production only; local dev uses disk)
BLOB_READ_WRITE_TOKEN=

# Google Places API (only if implementing Reviews integration)
GOOGLE_PLACES_API_KEY=
GOOGLE_PLACE_ID=
```

- [ ] **Step 2: Create `.env.local`**

If the user has provided values (per Prerequisites), populate them. Otherwise, create with placeholders and pause for the user to fill in:

Write to `C:/@develop/parallax/solusidapurrestoran/.env.local`:

```env
DATABASE_URI=<PASTE NEON CONNECTION STRING HERE>
PAYLOAD_SECRET=<PASTE 32+ CHAR RANDOM STRING HERE>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

If executing this task as an agent and `.env.local` placeholders are not yet replaced with real values, **STOP and ask the user** to provide them before proceeding to Task 4.2.

- [ ] **Step 3: Verify `.env.local` is gitignored**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && git check-ignore .env.local && echo "OK: gitignored"
```

Expected: `.env.local` followed by `OK: gitignored`. If not gitignored, the file would leak secrets — investigate `.gitignore` immediately.

- [ ] **Step 4: Commit `.env.example` only**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add .env.example && git commit -m "chore: document required environment variables in .env.example"
```

`.env.local` is **never** committed.

---

### Task 4.2: Install Payload and Postgres adapter

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm install payload @payloadcms/db-postgres @payloadcms/richtext-lexical @payloadcms/next graphql sharp
```

Expected: Payload v3 installed. `sharp` is required for image processing.

- [ ] **Step 2: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add package.json package-lock.json && git commit -m "feat(cms): install Payload v3 + Postgres adapter + Lexical rich-text"
```

---

### Task 4.3: Create Payload collections

**Files:**
- Create: `src/collections/Media.ts`
- Create: `src/collections/Services.ts`
- Create: `src/collections/Articles.ts`
- Create: `src/collections/Clients.ts`
- Create: `src/globals/SiteConfig.ts`

- [ ] **Step 1: Create `src/collections/Media.ts`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/collections/Media.ts`:

```ts
import type { CollectionConfig } from 'payload';

export const Media: CollectionConfig = {
  slug: 'media',
  access: { read: () => true },
  fields: [
    { name: 'alt', type: 'text', localized: true, required: true },
    { name: 'caption', type: 'text', localized: true }
  ],
  upload: {
    staticDir: 'media',
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, position: 'centre' },
      { name: 'card', width: 768, height: 576, position: 'centre' },
      { name: 'feature', width: 1600, height: 900, position: 'centre' }
    ],
    adminThumbnail: 'thumbnail',
    mimeTypes: ['image/*']
  }
};
```

- [ ] **Step 2: Create `src/collections/Services.ts`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/collections/Services.ts`:

```ts
import type { CollectionConfig } from 'payload';
import { lexicalEditor } from '@payloadcms/richtext-lexical';

export const Services: CollectionConfig = {
  slug: 'services',
  access: { read: () => true },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', 'order', '_status'] },
  versions: { drafts: true },
  fields: [
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'Pillar', value: 'pillar' },
        { label: 'Cooking', value: 'cooking' },
        { label: 'Working', value: 'working' },
        { label: 'Washing', value: 'washing' },
        { label: 'Baking', value: 'baking' },
        { label: 'Bar / Display', value: 'bar-display' },
        { label: 'Gas Installation', value: 'instalasi-gas' },
        { label: 'Fresh Air', value: 'fresh-air' },
        { label: 'Ducting', value: 'ducting' }
      ]
    },
    { name: 'order', type: 'number', defaultValue: 0 },
    { name: 'title', type: 'text', localized: true, required: true },
    { name: 'eyebrow', type: 'text', localized: true },
    { name: 'blurb', type: 'textarea', localized: true },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    {
      name: 'gallery',
      type: 'array',
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', type: 'text', localized: true }
      ]
    },
    {
      name: 'specs',
      type: 'array',
      localized: true,
      fields: [
        { name: 'k', type: 'text', required: true },
        { name: 'v', type: 'text', required: true }
      ]
    },
    {
      name: 'items',
      type: 'array',
      localized: true,
      fields: [{ name: 'item', type: 'text', required: true }]
    },
    { name: 'body', type: 'richText', localized: true, editor: lexicalEditor() },
    { name: 'seoTitle', type: 'text', localized: true },
    { name: 'seoDescription', type: 'textarea', localized: true }
  ]
};
```

- [ ] **Step 3: Create `src/collections/Articles.ts`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/collections/Articles.ts`:

```ts
import type { CollectionConfig } from 'payload';
import { lexicalEditor } from '@payloadcms/richtext-lexical';

export const Articles: CollectionConfig = {
  slug: 'articles',
  access: { read: () => true },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'publishedAt', '_status'] },
  versions: { drafts: true },
  fields: [
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'title', type: 'text', localized: true, required: true },
    { name: 'excerpt', type: 'textarea', localized: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'author', type: 'text' },
    { name: 'publishedAt', type: 'date', required: true },
    {
      name: 'tags',
      type: 'array',
      fields: [{ name: 'tag', type: 'text', required: true }]
    },
    { name: 'body', type: 'richText', localized: true, editor: lexicalEditor() },
    { name: 'seoTitle', type: 'text', localized: true },
    { name: 'seoDescription', type: 'textarea', localized: true }
  ]
};
```

- [ ] **Step 4: Create `src/collections/Clients.ts`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/collections/Clients.ts`:

```ts
import type { CollectionConfig } from 'payload';

export const Clients: CollectionConfig = {
  slug: 'clients',
  access: { read: () => true },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'order'] },
  fields: [
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'name', type: 'text', required: true },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    { name: 'order', type: 'number', defaultValue: 0 },
    { name: 'blurb', type: 'textarea', localized: true },
    { name: 'caseStudyUrl', type: 'text' }
  ]
};
```

- [ ] **Step 5: Create `src/globals/SiteConfig.ts`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/globals/SiteConfig.ts`:

```ts
import type { GlobalConfig } from 'payload';

export const SiteConfig: GlobalConfig = {
  slug: 'site',
  access: { read: () => true },
  fields: [
    { name: 'whatsappNumber', type: 'text', label: 'WhatsApp number (international format)' },
    { name: 'address', type: 'textarea', localized: true },
    { name: 'tagline', type: 'text', localized: true },
    {
      name: 'socials',
      type: 'array',
      fields: [
        {
          name: 'platform',
          type: 'select',
          options: [
            { label: 'Instagram', value: 'instagram' },
            { label: 'Facebook', value: 'facebook' },
            { label: 'TikTok', value: 'tiktok' },
            { label: 'YouTube', value: 'youtube' },
            { label: 'LinkedIn', value: 'linkedin' }
          ]
        },
        { name: 'url', type: 'text', required: true }
      ]
    },
    { name: 'seoTitleSuffix', type: 'text', localized: true },
    { name: 'seoDefaultDescription', type: 'textarea', localized: true }
  ]
};
```

- [ ] **Step 6: Verify typecheck**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run typecheck
```

Expected: no errors.

- [ ] **Step 7: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add src/collections src/globals && git commit -m "feat(cms): add Payload collections (services, articles, clients, media) and site global"
```

---

### Task 4.4: Create `payload.config.ts`

**Files:**
- Create: `src/payload.config.ts`

- [ ] **Step 1: Write `src/payload.config.ts`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/payload.config.ts`:

```ts
import { buildConfig } from 'payload';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import path from 'path';
import { fileURLToPath } from 'url';

import { Services } from './collections/Services';
import { Articles } from './collections/Articles';
import { Clients } from './collections/Clients';
import { Media } from './collections/Media';
import { SiteConfig } from './globals/SiteConfig';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: 'users',
    importMap: { baseDir: path.resolve(dirname) }
  },
  collections: [Services, Articles, Clients, Media],
  globals: [SiteConfig],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, '../payload-types.ts') },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || ''
    }
  }),
  localization: {
    locales: ['id', 'en', 'zh', 'ja', 'ko', 'ar'],
    defaultLocale: 'id',
    fallback: true
  }
});
```

Note: Payload auto-creates a `users` collection for admin auth. We don't need to define it manually.

- [ ] **Step 2: Typecheck**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run typecheck
```

Expected: no errors. (`payload-types.ts` is gitignored and not yet generated; types come from package's own declarations.)

- [ ] **Step 3: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add src/payload.config.ts && git commit -m "feat(cms): add payload.config.ts with Postgres adapter and 6-locale localization"
```

---

### Task 4.5: Wire Payload into `next.config.mjs`

**Files:**
- Modify: `next.config.mjs`

- [ ] **Step 1: Update `next.config.mjs` to include `withPayload`**

Replace `C:/@develop/parallax/solusidapurrestoran/next.config.mjs` content:

```js
import { withPayload } from '@payloadcms/next/withPayload';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'www.solusidapurrestoran.com' }
    ],
    formats: ['image/avif', 'image/webp']
  },
  experimental: {
    reactCompiler: false
  }
};

export default withPayload(withNextIntl(nextConfig));
```

- [ ] **Step 2: Verify build still works**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run build
```

Expected: compile succeeds. Payload may attempt to connect to the database during build to generate types — if `DATABASE_URI` is not set, this step will fail with a connection error. If so, ensure `.env.local` from Task 4.1 has the real Neon connection string.

- [ ] **Step 3: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add next.config.mjs && git commit -m "feat(cms): wire Payload into Next.js config via withPayload plugin"
```

---

### Task 4.6: Mount Payload admin and API routes

**Files:**
- Create: `src/app/(payload)/admin/[[...segments]]/page.tsx`
- Create: `src/app/(payload)/admin/[[...segments]]/not-found.tsx`
- Create: `src/app/(payload)/api/[...slug]/route.ts`
- Create: `src/app/(payload)/api/graphql/route.ts`
- Create: `src/app/(payload)/api/graphql-playground/route.ts`
- Create: `src/app/(payload)/layout.tsx`

These follow the standard Payload v3 + Next.js App Router setup.

- [ ] **Step 1: Create `src/app/(payload)/layout.tsx`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/app/(payload)/layout.tsx`:

```tsx
import config from '@/payload.config';
import { RootLayout } from '@payloadcms/next/layouts';
import type { ServerFunctionClient } from 'payload';
import { handleServerFunctions } from '@payloadcms/next/utilities';
import '@payloadcms/next/css';
import './custom.scss';

import { importMap } from './admin/importMap.js';

const serverFunction: ServerFunctionClient = async function (args) {
  'use server';
  return handleServerFunctions({
    ...args,
    config,
    importMap
  });
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>
      {children}
    </RootLayout>
  );
}
```

- [ ] **Step 2: Create empty `src/app/(payload)/custom.scss`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/app/(payload)/custom.scss`:

```scss
/* Payload admin custom styles (intentionally empty for now) */
```

- [ ] **Step 3: Create `src/app/(payload)/admin/[[...segments]]/page.tsx`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/app/(payload)/admin/[[...segments]]/page.tsx`:

```tsx
import config from '@/payload.config';
import { generatePageMetadata, RootPage } from '@payloadcms/next/views';
import type { Metadata } from 'next';
import { importMap } from '../importMap.js';

type Args = {
  params: Promise<{ segments: string[] }>;
  searchParams: Promise<Record<string, string | string[]>>;
};

export const generateMetadata = ({ params, searchParams }: Args): Promise<Metadata> =>
  generatePageMetadata({ config, params, searchParams });

const Page = ({ params, searchParams }: Args) =>
  RootPage({ config, params, searchParams, importMap });

export default Page;
```

- [ ] **Step 4: Create `src/app/(payload)/admin/[[...segments]]/not-found.tsx`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/app/(payload)/admin/[[...segments]]/not-found.tsx`:

```tsx
import config from '@/payload.config';
import { generatePageMetadata, NotFoundPage } from '@payloadcms/next/views';
import type { Metadata } from 'next';
import { importMap } from '../importMap.js';

type Args = {
  params: Promise<{ segments: string[] }>;
  searchParams: Promise<Record<string, string | string[]>>;
};

export const generateMetadata = ({ params, searchParams }: Args): Promise<Metadata> =>
  generatePageMetadata({ config, params, searchParams });

const NotFound = ({ params, searchParams }: Args) =>
  NotFoundPage({ config, params, searchParams, importMap });

export default NotFound;
```

- [ ] **Step 5: Create `src/app/(payload)/api/[...slug]/route.ts`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/app/(payload)/api/[...slug]/route.ts`:

```ts
import config from '@/payload.config';
import {
  REST_DELETE,
  REST_GET,
  REST_OPTIONS,
  REST_PATCH,
  REST_POST
} from '@payloadcms/next/routes';

export const GET = REST_GET(config);
export const POST = REST_POST(config);
export const DELETE = REST_DELETE(config);
export const PATCH = REST_PATCH(config);
export const OPTIONS = REST_OPTIONS(config);
```

- [ ] **Step 6: Create `src/app/(payload)/api/graphql/route.ts`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/app/(payload)/api/graphql/route.ts`:

```ts
import config from '@/payload.config';
import { GRAPHQL_POST, REST_OPTIONS } from '@payloadcms/next/routes';

export const POST = GRAPHQL_POST(config);
export const OPTIONS = REST_OPTIONS(config);
```

- [ ] **Step 7: Create `src/app/(payload)/api/graphql-playground/route.ts`**

Write to `C:/@develop/parallax/solusidapurrestoran/src/app/(payload)/api/graphql-playground/route.ts`:

```ts
import config from '@/payload.config';
import { GRAPHQL_PLAYGROUND_GET } from '@payloadcms/next/routes';

export const GET = GRAPHQL_PLAYGROUND_GET(config);
```

- [ ] **Step 8: Create empty `importMap.js` placeholder**

Write to `C:/@develop/parallax/solusidapurrestoran/src/app/(payload)/admin/importMap.js`:

```js
export const importMap = {};
```

This is auto-regenerated by Payload on dev startup.

- [ ] **Step 9: Update middleware to skip the `(payload)` route group**

Read `src/middleware.ts`. The matcher already excludes `/admin` and `/api`, so payload routes are correctly skipped. Verify by reading the file again — no changes needed if matcher matches Task 3.3.

- [ ] **Step 10: Run dev server and access admin**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run dev
```

Open `http://localhost:3000/admin/`. Expected:
- Payload tries to connect to Postgres on first request.
- Migration UI appears asking to run the initial schema migration. Click "Run migrations" or accept the prompt.
- After migration, you see a "Create your first user" form.
- Fill in: email, password (use something memorable; this is your admin login).
- Submit. You're redirected to the admin dashboard with sidebar showing: Services, Articles, Clients, Media, Site (under Globals).

If errors:
- Connection refused: check `DATABASE_URI` in `.env.local` is correct.
- "Secret missing": `PAYLOAD_SECRET` not set in `.env.local`.

Stop dev server.

- [ ] **Step 11: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add "src/app/(payload)" && git commit -m "feat(cms): mount Payload admin UI and REST/GraphQL API routes"
```

---

### Task 4.7: Generate Payload TypeScript types

**Files:**
- Generate: `payload-types.ts` (gitignored, regenerated on demand)

- [ ] **Step 1: Generate types**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npx payload generate:types
```

Expected: outputs `payload-types.ts` at the project root with types like `Service`, `Article`, `Client`, `Media`, `Site`, `Config`.

- [ ] **Step 2: Add a script to regenerate types**

Modify `package.json` `scripts`:

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "typecheck": "tsc --noEmit",
  "fetch-assets": "node scripts/fetch-assets.mjs",
  "payload": "payload",
  "generate:types": "payload generate:types"
}
```

- [ ] **Step 3: Verify types are valid**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run typecheck
```

Expected: no errors. Even though `payload-types.ts` is gitignored, it exists locally and tsconfig includes it via `**/*.ts`.

- [ ] **Step 4: Commit `package.json` change**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add package.json && git commit -m "chore(cms): add payload type generation script"
```

---

## Phase 5: Content Migration

Writes a one-shot Node.js script that reads the existing markdown/JSON content and writes it to Payload via the Local API. After running, all 11 services, 3 articles, 3 clients, and the site config exist in Postgres with all 6 locales populated.

### Task 5.1: Install gray-matter for frontmatter parsing

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm install -D gray-matter
```

Expected: `gray-matter` added to `devDependencies`.

- [ ] **Step 2: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add package.json package-lock.json && git commit -m "chore(migrate): install gray-matter for markdown frontmatter parsing"
```

---

### Task 5.2: Inventory existing content shapes

**Files:**
- Read-only inventory step. No file changes.

- [ ] **Step 1: Inventory services markdown frontmatter**

Run: Read tool on one service file to understand its frontmatter shape, e.g., `C:/@develop/parallax/solusidapurrestoran/src/content/services/cooking-equipment.md`.

Note the frontmatter keys (likely: `title`, `category`, `description`, `image`, `gallery`, `specs`, `items`, `order`).

- [ ] **Step 2: Inventory `lib/page-copy.ts` structure**

Run: Read tool on `C:/@develop/parallax/solusidapurrestoran/src/lib/page-copy.ts`.

Confirm structure: per-locale exports `services_id`, `services_en`, `services_zh`, `services_ja`, `services_ko`, `services_ar`, each a `Record<slug, ServiceCopy>`. Note any locale-specific fields beyond the markdown frontmatter (eyebrow, blurb, description, specs, items).

- [ ] **Step 3: Inventory articles**

Run: Read tool on one ID article and one EN article, e.g., `src/content/articles/ducting-untuk-pemula.md` and `src/content/articles/en/ducting-untuk-pemula.md`. Note the frontmatter (likely: `title`, `excerpt`, `publishedAt`, `author`, `tags`, `image`).

- [ ] **Step 4: Inventory clients JSON**

Run: Read tool on `src/content/clients/don.json`, `src/content/clients/pagi-sore.json`, `src/content/clients/puput.json`. Note the keys (likely: `name`, `logo`, `blurb`, `caseStudyUrl`).

- [ ] **Step 5: Inventory site config**

Run: Read tool on `src/content/site.json`. Note the structure.

- [ ] **Step 6: Save inventory notes (no file output, just hold in agent context for next task)**

This step has no committable artifact. The agent uses the inventory to write Task 5.3.

---

### Task 5.3: Write `scripts/migrate-content.mjs`

**Files:**
- Create: `scripts/migrate-content.mjs`

- [ ] **Step 1: Write the migration script**

Write to `C:/@develop/parallax/solusidapurrestoran/scripts/migrate-content.mjs`:

```js
/**
 * One-shot content migration: markdown + JSON + page-copy.ts → Payload (Postgres).
 *
 * Idempotent: re-running upserts by slug. Safe to run multiple times.
 *
 * Run: npm run migrate:content
 *
 * Prerequisites:
 *  - .env.local set (DATABASE_URI, PAYLOAD_SECRET)
 *  - First admin user already created via /admin/ (Task 4.6)
 */

import { getPayload } from 'payload';
import config from '../src/payload.config.ts';
import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { fileURLToPath } from 'node:url';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(dirname, '..');
const LOCALES = ['id', 'en', 'zh', 'ja', 'ko', 'ar'];

async function main() {
  const payload = await getPayload({ config });
  console.log('Payload Local API ready.');

  await migrateMedia(payload);
  await migrateClients(payload);
  await migrateArticles(payload);
  await migrateServices(payload);
  await migrateSite(payload);

  console.log('Migration complete.');
  process.exit(0);
}

/** Upload a public/ image to Payload media. Idempotent by alt + filename. */
async function uploadImage(payload, relPath, alt) {
  if (!relPath) return null;
  const absPath = path.join(ROOT, 'public', relPath.replace(/^\//, ''));
  try {
    await fs.access(absPath);
  } catch {
    console.warn('  (image missing on disk, skipping):', relPath);
    return null;
  }
  const buffer = await fs.readFile(absPath);
  const filename = path.basename(absPath);

  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: filename } },
    limit: 1
  });
  if (existing.docs[0]) return existing.docs[0].id;

  const created = await payload.create({
    collection: 'media',
    data: { alt: alt || filename },
    file: { data: buffer, mimetype: guessMime(filename), name: filename, size: buffer.length }
  });
  return created.id;
}

function guessMime(name) {
  const ext = path.extname(name).toLowerCase();
  return { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
           '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif' }[ext] || 'application/octet-stream';
}

async function migrateMedia(payload) {
  console.log('\n--- Media (skipped: uploaded on demand by other migrators) ---');
}

async function migrateClients(payload) {
  console.log('\n--- Clients ---');
  const dir = path.join(ROOT, 'src/content/clients');
  const files = (await fs.readdir(dir)).filter(f => f.endsWith('.json'));
  for (const f of files) {
    const slug = path.basename(f, '.json');
    const raw = JSON.parse(await fs.readFile(path.join(dir, f), 'utf8'));
    const logoId = await uploadImage(payload, raw.logo, raw.name);
    const data = {
      slug,
      name: raw.name || slug,
      logo: logoId,
      order: raw.order ?? 0,
      caseStudyUrl: raw.caseStudyUrl || raw.url || ''
    };
    const existing = await payload.find({ collection: 'clients', where: { slug: { equals: slug } }, limit: 1 });
    let docId;
    if (existing.docs[0]) {
      docId = existing.docs[0].id;
      await payload.update({ collection: 'clients', id: docId, data, locale: 'id' });
    } else {
      const created = await payload.create({ collection: 'clients', data, locale: 'id' });
      docId = created.id;
    }
    if (raw.blurb) {
      for (const locale of LOCALES) {
        const blurb = (raw.blurbs && raw.blurbs[locale]) || raw.blurb;
        await payload.update({ collection: 'clients', id: docId, data: { blurb }, locale });
      }
    }
    console.log(`  client: ${slug} (${docId})`);
  }
}

async function migrateArticles(payload) {
  console.log('\n--- Articles ---');
  const baseDir = path.join(ROOT, 'src/content/articles');

  // Articles in id (default) live at src/content/articles/*.md
  // Per-locale variants at src/content/articles/<locale>/*.md
  const idFiles = (await fs.readdir(baseDir)).filter(f => f.endsWith('.md'));

  for (const f of idFiles) {
    const slug = path.basename(f, '.md');
    const idDoc = matter(await fs.readFile(path.join(baseDir, f), 'utf8'));
    const heroId = await uploadImage(payload, idDoc.data.image || idDoc.data.heroImage, idDoc.data.title);

    const baseData = {
      slug,
      title: idDoc.data.title,
      excerpt: idDoc.data.excerpt || idDoc.data.description || '',
      heroImage: heroId,
      author: idDoc.data.author || '',
      publishedAt: idDoc.data.publishedAt || idDoc.data.date || new Date().toISOString(),
      tags: (idDoc.data.tags || []).map(tag => ({ tag })),
      body: markdownToLexical(idDoc.content),
      seoTitle: idDoc.data.seoTitle || idDoc.data.title,
      seoDescription: idDoc.data.seoDescription || idDoc.data.excerpt || '',
      _status: 'published'
    };

    const existing = await payload.find({ collection: 'articles', where: { slug: { equals: slug } }, limit: 1 });
    let docId;
    if (existing.docs[0]) {
      docId = existing.docs[0].id;
      await payload.update({ collection: 'articles', id: docId, data: baseData, locale: 'id' });
    } else {
      const created = await payload.create({ collection: 'articles', data: baseData, locale: 'id' });
      docId = created.id;
    }

    for (const locale of LOCALES.filter(l => l !== 'id')) {
      const localePath = path.join(baseDir, locale, f);
      try {
        const localeDoc = matter(await fs.readFile(localePath, 'utf8'));
        await payload.update({
          collection: 'articles',
          id: docId,
          locale,
          data: {
            title: localeDoc.data.title,
            excerpt: localeDoc.data.excerpt || localeDoc.data.description || '',
            body: markdownToLexical(localeDoc.content),
            seoTitle: localeDoc.data.seoTitle || localeDoc.data.title,
            seoDescription: localeDoc.data.seoDescription || localeDoc.data.excerpt || ''
          }
        });
      } catch (err) {
        console.warn(`  (no ${locale} variant for ${slug}, fallback to id)`);
      }
    }
    console.log(`  article: ${slug} (${docId})`);
  }
}

async function migrateServices(payload) {
  console.log('\n--- Services ---');
  const dir = path.join(ROOT, 'src/content/services');
  const pageCopy = await import('../src/lib/page-copy.ts');

  const files = (await fs.readdir(dir)).filter(f => f.endsWith('.md'));
  for (const f of files) {
    const slug = path.basename(f, '.md');
    const md = matter(await fs.readFile(path.join(dir, f), 'utf8'));
    const heroId = await uploadImage(payload, md.data.image || md.data.heroImage, md.data.title || slug);

    const galleryIds = await Promise.all(
      (md.data.gallery || []).map(async (g) => {
        const id = await uploadImage(payload, typeof g === 'string' ? g : g.src, slug);
        return id ? { image: id, caption: typeof g === 'object' ? g.caption : undefined } : null;
      })
    );

    const idCopy = pageCopy.services_id?.[slug] || {};
    const baseData = {
      slug,
      category: md.data.category || guessCategoryFromSlug(slug),
      order: md.data.order ?? 0,
      title: idCopy.title || md.data.title || slug,
      eyebrow: idCopy.eyebrow || md.data.eyebrow || '',
      blurb: idCopy.blurb || md.data.blurb || '',
      description: idCopy.description || md.data.description || '',
      heroImage: heroId,
      gallery: galleryIds.filter(Boolean),
      specs: (idCopy.specs || md.data.specs || []),
      items: (idCopy.items || md.data.items || []).map(item => ({ item })),
      body: markdownToLexical(md.content),
      seoTitle: md.data.seoTitle || idCopy.title || md.data.title,
      seoDescription: md.data.seoDescription || idCopy.blurb || md.data.blurb || '',
      _status: 'published'
    };

    const existing = await payload.find({ collection: 'services', where: { slug: { equals: slug } }, limit: 1 });
    let docId;
    if (existing.docs[0]) {
      docId = existing.docs[0].id;
      await payload.update({ collection: 'services', id: docId, data: baseData, locale: 'id' });
    } else {
      const created = await payload.create({ collection: 'services', data: baseData, locale: 'id' });
      docId = created.id;
    }

    for (const locale of LOCALES.filter(l => l !== 'id')) {
      const localeCopy = pageCopy[`services_${locale}`]?.[slug];
      if (!localeCopy) continue;
      await payload.update({
        collection: 'services',
        id: docId,
        locale,
        data: {
          title: localeCopy.title,
          eyebrow: localeCopy.eyebrow || '',
          blurb: localeCopy.blurb || '',
          description: localeCopy.description || '',
          specs: (localeCopy.specs || []),
          items: (localeCopy.items || []).map(item => ({ item }))
        }
      });
    }
    console.log(`  service: ${slug} (${docId})`);
  }
}

function guessCategoryFromSlug(slug) {
  if (slug.startsWith('pillar-')) return 'pillar';
  const map = {
    'cooking-equipment': 'cooking',
    'working-equipment': 'working',
    'washing-equipment': 'washing',
    'baking-equipment': 'baking',
    'bar-display': 'bar-display',
    'instalasi-gas': 'instalasi-gas',
    'fresh-air': 'fresh-air',
    'ducting': 'ducting'
  };
  return map[slug] || 'pillar';
}

async function migrateSite(payload) {
  console.log('\n--- Site config ---');
  const raw = JSON.parse(await fs.readFile(path.join(ROOT, 'src/content/site.json'), 'utf8'));
  for (const locale of LOCALES) {
    const data = {
      whatsappNumber: raw.whatsappNumber || raw.wa || '',
      address: (raw.address && raw.address[locale]) || raw.address?.id || raw.address || '',
      tagline: (raw.tagline && raw.tagline[locale]) || raw.tagline?.id || raw.tagline || '',
      socials: raw.socials || [],
      seoTitleSuffix: (raw.seoTitleSuffix && raw.seoTitleSuffix[locale]) || raw.seoTitleSuffix?.id || '',
      seoDefaultDescription: (raw.seoDefaultDescription && raw.seoDefaultDescription[locale]) || raw.seoDefaultDescription?.id || ''
    };
    await payload.updateGlobal({ slug: 'site', data, locale });
  }
  console.log('  site config updated for all locales');
}

/**
 * Convert markdown body to a minimal Lexical document.
 * For full fidelity (headings, lists, links, images), expand this function.
 * For Phase 5 we wrap the markdown in a single paragraph; richer parsing can land later.
 */
function markdownToLexical(md) {
  if (!md || !md.trim()) return null;
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      children: [
        {
          type: 'paragraph',
          format: '',
          indent: 0,
          version: 1,
          children: [{ type: 'text', text: md.trim(), version: 1, detail: 0, format: 0, mode: 'normal', style: '' }]
        }
      ]
    }
  };
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
```

- [ ] **Step 2: Install `tsx` for the script**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm install -D tsx
```

Expected: `tsx` added to `devDependencies`. `tsx` lets us run scripts that import TypeScript files (like `src/payload.config.ts` and `src/lib/page-copy.ts`) without a compilation step.

- [ ] **Step 3: Add a script entry to `package.json` (uses Node's `--env-file` flag)**

Modify `package.json` `scripts`:

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "typecheck": "tsc --noEmit",
  "fetch-assets": "node scripts/fetch-assets.mjs",
  "payload": "payload",
  "generate:types": "payload generate:types",
  "migrate:content": "tsx --env-file=.env.local scripts/migrate-content.mjs"
}
```

`--env-file=.env.local` loads the env vars from `.env.local` before the script runs, so `process.env.DATABASE_URI` and `process.env.PAYLOAD_SECRET` are available without an explicit `dotenv` import.

- [ ] **Step 4: Commit**

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add scripts/migrate-content.mjs package.json package-lock.json && git commit -m "feat(migrate): write content migration script for markdown/JSON/page-copy → Payload"
```

---

### Task 5.4: Run the migration and verify in admin UI

**Files:**
- No file changes; runs the script and inspects results.

- [ ] **Step 1: Verify the dev server is NOT running**

The migration uses Payload's Local API and does not need the dev server. If the dev server is running, stop it (Ctrl+C in its terminal) so there's no port/DB contention.

- [ ] **Step 2: Run the migration**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run migrate:content
```

Expected output (truncated):
```
Payload Local API ready.

--- Media (skipped: uploaded on demand by other migrators) ---

--- Clients ---
  client: don (<id>)
  client: pagi-sore (<id>)
  client: puput (<id>)

--- Articles ---
  article: ducting-untuk-pemula (<id>)
  article: gas-komersil-keselamatan (<id>)
  article: panduan-memilih-grade-stainless (<id>)

--- Services ---
  service: pillar-fabrikasi (<id>)
  service: pillar-ducting (<id>)
  service: pillar-gas (<id>)
  service: cooking-equipment (<id>)
  ... (11 total)

--- Site config ---
  site config updated for all locales

Migration complete.
```

If errors:
- `Cannot find module '../src/payload.config.ts'` or similar import error: verify `tsx` was installed in Task 5.3 Step 2. Re-run `npm install -D tsx` if needed.
- Connection refused: `DATABASE_URI` is wrong in `.env.local`.
- `relation "<table>" does not exist`: schema migration didn't run. Open `/admin/` in browser; Payload should run migrations automatically on first visit.
- `PAYLOAD_SECRET is undefined` or `DATABASE_URI is undefined`: confirm `.env.local` exists and contains both variables. The npm script uses `--env-file=.env.local` which must succeed before the script body runs.

- [ ] **Step 3: Spot-check via admin UI**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run dev
```

Open `http://localhost:3000/admin/` and log in.

- Click **Services**: 11 documents present, with all category values populated.
- Click into one service (e.g., `pillar-fabrikasi`): verify `title`, `eyebrow`, `blurb`, `description` fields are populated. Switch the locale dropdown (top of admin page) to `en` — verify English values appear. Repeat for `zh`, `ja`, `ko`, `ar`.
- Click **Articles**: 3 documents present. Open one, verify body text and that locale switch reveals translated body.
- Click **Clients**: 3 documents present.
- Click **Globals → Site**: verify WhatsApp number, address, tagline populated for all locales.
- Click **Media**: hero/gallery images uploaded.

If any documents are missing or have empty fields where they shouldn't, re-read `migrate-content.mjs` against the inventory from Task 5.2 and adjust the field mappings.

Stop the dev server.

- [ ] **Step 4: Run a final build to confirm everything still compiles**

Run:
```bash
cd C:/@develop/parallax/solusidapurrestoran && npm run build
```

Expected: build succeeds.

- [ ] **Step 5: Commit if any script tweaks were made**

If Step 3 revealed bugs and the script was edited, commit:

```bash
cd C:/@develop/parallax/solusidapurrestoran && git add scripts/migrate-content.mjs && git commit -m "fix(migrate): correct field mappings revealed by admin spot-check"
```

If no changes, no commit needed.

---

## Phase 5 Verification Checklist

Before declaring Phases 1–5 complete and writing the next plan:

- [ ] `npm run dev` starts the Next.js server with no errors.
- [ ] `http://localhost:3000/` shows the migration stub in Indonesian.
- [ ] `http://localhost:3000/en/` shows the stub in English.
- [ ] `http://localhost:3000/ar/` shows the stub with `<html dir="rtl">`.
- [ ] `http://localhost:3000/admin/` is reachable and shows the Payload login.
- [ ] Logged-in admin sees Services (11), Articles (3), Clients (3), Media (uploads), Site (global).
- [ ] Switching locale in admin reveals translated content.
- [ ] `npm run build` succeeds with no errors.
- [ ] `npm run typecheck` is clean.
- [ ] Working tree is clean: `git status` shows nothing pending.

When all boxes checked, this plan is complete. Proceed to draft Phase 6 (component porting) as a follow-up plan.

---

## Files Created or Modified Across Phases 1–5

**Created:**
- `next.config.mjs`
- `postcss.config.mjs`
- `.env.example`
- `.env.local` (gitignored)
- `src/app/globals.css`
- `src/app/[locale]/layout.tsx`
- `src/app/[locale]/page.tsx`
- `src/app/(payload)/layout.tsx`
- `src/app/(payload)/custom.scss`
- `src/app/(payload)/admin/[[...segments]]/page.tsx`
- `src/app/(payload)/admin/[[...segments]]/not-found.tsx`
- `src/app/(payload)/admin/importMap.js`
- `src/app/(payload)/api/[...slug]/route.ts`
- `src/app/(payload)/api/graphql/route.ts`
- `src/app/(payload)/api/graphql-playground/route.ts`
- `src/middleware.ts`
- `src/i18n/routing.ts`
- `src/i18n/request.ts`
- `src/i18n/messages/{id,en,zh,ja,ko,ar}.json`
- `src/collections/{Services,Articles,Clients,Media}.ts`
- `src/globals/SiteConfig.ts`
- `src/payload.config.ts`
- `scripts/migrate-content.mjs`
- `payload-types.ts` (gitignored, generated)

**Modified:**
- `package.json`
- `package-lock.json`
- `tsconfig.json`
- `.gitignore` (verified)

**Untouched but kept on disk for reference until Phase 10:**
- `astro.config.mjs`
- `src/pages/**/*.astro`
- `src/layouts/*.astro`
- `src/components/**/*.astro`
- `src/content/**`
- `src/lib/{boot,gsap,i18n,images,lenis,motion,page-copy,reduced-motion,wa}.ts`
- `STYLE_GUIDE.md`, `STYLE_GUIDE_FRAMER.md`
- `vercel.json`
