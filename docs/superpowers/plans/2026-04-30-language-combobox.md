# Language Combobox Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current 6-button horizontal language pill row with a compact combobox-style selector (globe icon + short code trigger, dropdown panel of native names).

**Architecture:** In-place rewrite of one Astro component (`src/components/ui/LanguageSwitch.astro`) plus a small data addition to `src/lib/i18n.ts`. No caller changes — the component is consumed unchanged from `src/components/nav/Header.astro` (desktop header + mobile drawer).

**Tech Stack:** Astro 5 (static SSG), TypeScript, scoped CSS. No client framework. Inline `<script>` in the `.astro` file for the open/close + keyboard behavior.

**Verification model:** This project has no unit-test framework. We verify with (a) `astro check` for type safety, (b) `astro build` for template/CSS validity, and (c) visual smoke testing in `astro dev` against each of the 6 locales.

**Spec:** `docs/superpowers/specs/2026-04-30-language-combobox-design.md`

---

## File Map

| File | Action | Purpose |
|------|--------|---------|
| `src/lib/i18n.ts` | Modify (append export) | Add `LANG_NATIVE` map of native-name labels. |
| `src/components/ui/LanguageSwitch.astro` | Full rewrite | Combobox trigger + popover panel + scoped styles + behavior script. |

No other files change.

---

## Task 1: Add `LANG_NATIVE` to i18n

**Files:**
- Modify: `src/lib/i18n.ts` (insert after the `LANG_LABEL` block, around line 39)

- [ ] **Step 1.1: Add the `LANG_NATIVE` export**

Open `src/lib/i18n.ts`. Locate the `LANG_LABEL` constant (currently at lines 32–39). Immediately after the closing `};` of `LANG_LABEL`, insert:

```ts
/** Native-name labels for the language combobox panel. */
export const LANG_NATIVE: Record<Locale, string> = {
  id: 'Indonesia',
  en: 'English',
  zh: '中文',
  ja: '日本語',
  ko: '한국어',
  ar: 'العربية',
};
```

Leave a blank line above and below the new block to match the existing file's spacing.

- [ ] **Step 1.2: Run typecheck**

```bash
npm run typecheck
```

Expected: 0 errors, 0 warnings related to `i18n.ts`. (The repo may have pre-existing warnings in unrelated files — that is acceptable. Confirm no new errors mention `i18n.ts` or `LANG_NATIVE`.)

- [ ] **Step 1.3: Commit**

```bash
git add src/lib/i18n.ts
git commit -m "feat(i18n): add LANG_NATIVE labels for language combobox"
```

---

## Task 2: Rewrite the `LanguageSwitch` component

**Files:**
- Modify (full rewrite): `src/components/ui/LanguageSwitch.astro`

- [ ] **Step 2.1: Read the current component for reference**

```bash
cat src/components/ui/LanguageSwitch.astro
```

The current file is 57 lines: a `<div class="lang-switch">` wrapping 6 `<a>` buttons + a scoped `<style>` block. We will fully replace it. No callers need to change.

- [ ] **Step 2.2: Replace the component file**

Overwrite `src/components/ui/LanguageSwitch.astro` with **exactly** the following content (Astro frontmatter + template + scoped style + inline script):

```astro
---
import {
  localizeUrl,
  detectLocale,
  t,
  LOCALES,
  LANG_LABEL,
  LANG_NATIVE,
  type Locale,
} from '../../lib/i18n';

const pathname = Astro.url.pathname;
const current: Locale = detectLocale(pathname);
const others = LOCALES.filter((l) => l !== current);

/* Unique id per render so multiple instances on the same page (header
 * + mobile drawer) do not collide on aria-controls. */
const panelId = `lang-combo-${Math.random().toString(36).slice(2, 8)}`;
---
<div class="lang-combo" data-lang-combo data-open="false">
  <button
    type="button"
    class="lang-combo__trigger"
    aria-haspopup="true"
    aria-expanded="false"
    aria-controls={panelId}
    aria-label={t('lang.switchTo', current)}
  >
    <svg class="lang-combo__globe" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6" />
      <path d="M3 12h18" fill="none" stroke="currentColor" stroke-width="1.6" />
      <path d="M12 3c2.6 3 2.6 15 0 18" fill="none" stroke="currentColor" stroke-width="1.6" />
      <path d="M12 3c-2.6 3-2.6 15 0 18" fill="none" stroke="currentColor" stroke-width="1.6" />
    </svg>
    <span class="lang-combo__code">{LANG_LABEL[current]}</span>
    <svg class="lang-combo__caret" width="10" height="10" viewBox="0 0 12 12" aria-hidden="true">
      <path
        d="M2 4l4 4 4-4"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </button>

  <ul class="lang-combo__panel" id={panelId} role="menu" aria-hidden="true">
    {others.map((loc) => (
      <li role="none">
        <a
          href={localizeUrl(pathname, loc)}
          class="lang-combo__item"
          role="menuitem"
          hreflang={loc}
          lang={loc}
          rel="alternate"
          tabindex="-1"
        >
          {LANG_NATIVE[loc]}
        </a>
      </li>
    ))}
  </ul>
</div>

<style>
  .lang-combo {
    position: relative;
    display: inline-block;
  }

  .lang-combo__trigger {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 10px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--line-10);
    border-radius: 100px;
    color: var(--text-soft);
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.5px;
    cursor: pointer;
    transition:
      color 0.2s var(--ease),
      background-color 0.2s var(--ease),
      border-color 0.2s var(--ease);
  }
  .lang-combo__trigger:hover {
    color: var(--text);
  }
  .lang-combo__trigger[aria-expanded="true"] {
    color: var(--text);
    background: var(--surface-3);
    box-shadow: inset 0 0 0 1px var(--line-15);
  }
  .lang-combo__trigger:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px var(--action-soft);
  }

  .lang-combo__globe {
    color: currentColor;
    flex: none;
  }
  .lang-combo__code {
    line-height: 1;
  }
  .lang-combo__caret {
    color: currentColor;
    flex: none;
    transition: transform 0.2s var(--ease);
  }
  .lang-combo__trigger[aria-expanded="true"] .lang-combo__caret {
    transform: rotate(180deg);
  }

  .lang-combo__panel {
    position: absolute;
    top: calc(100% + 6px);
    inset-inline-end: 0;
    list-style: none;
    margin: 0;
    padding: 6px;
    min-width: 140px;
    background: rgba(20, 20, 20, 0.85);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border: 1px solid var(--line-10);
    border-radius: 8px;
    opacity: 0;
    pointer-events: none;
    transform: translateY(-4px);
    transition:
      opacity 0.2s var(--ease),
      transform 0.2s var(--ease);
    z-index: 70;
  }
  .lang-combo[data-open="true"] .lang-combo__panel {
    opacity: 1;
    pointer-events: auto;
    transform: translateY(0);
  }

  .lang-combo__item {
    display: block;
    padding: 8px 12px;
    border-radius: 6px;
    color: var(--text-muted);
    font-size: 13px;
    font-weight: 490;
    line-height: 1.2;
    white-space: nowrap;
    transition:
      color 0.15s var(--ease),
      background-color 0.15s var(--ease);
  }
  .lang-combo__item:hover,
  .lang-combo__item:focus-visible {
    color: var(--text);
    background: var(--line-5);
    outline: none;
  }
</style>

<script>
  document.querySelectorAll<HTMLElement>('[data-lang-combo]').forEach((root) => {
    const trigger = root.querySelector<HTMLButtonElement>('.lang-combo__trigger');
    const panel = root.querySelector<HTMLUListElement>('.lang-combo__panel');
    const items = Array.from(
      root.querySelectorAll<HTMLAnchorElement>('.lang-combo__item'),
    );
    if (!trigger || !panel) return;

    const setOpen = (open: boolean) => {
      root.dataset.open = open ? 'true' : 'false';
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      panel.setAttribute('aria-hidden', open ? 'false' : 'true');
      items.forEach((it) => {
        it.tabIndex = open ? 0 : -1;
      });
    };

    const focusItem = (idx: number) => {
      if (items.length === 0) return;
      const i = ((idx % items.length) + items.length) % items.length;
      items[i]?.focus();
    };

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = root.dataset.open !== 'true';
      setOpen(willOpen);
      if (willOpen) requestAnimationFrame(() => focusItem(0));
    });

    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        setOpen(true);
        requestAnimationFrame(() =>
          focusItem(e.key === 'ArrowDown' ? 0 : items.length - 1),
        );
      } else if (e.key === 'Escape' && root.dataset.open === 'true') {
        e.preventDefault();
        setOpen(false);
      }
    });

    panel.addEventListener('keydown', (e) => {
      const active = document.activeElement as HTMLAnchorElement | null;
      const idx = active ? items.indexOf(active) : -1;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        focusItem(idx + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        focusItem(idx - 1);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        trigger.focus();
      } else if (e.key === 'Tab') {
        setOpen(false);
      }
    });

    document.addEventListener('click', (e) => {
      if (root.dataset.open !== 'true') return;
      if (!root.contains(e.target as Node)) setOpen(false);
    });
  });
</script>
```

- [ ] **Step 2.3: Run typecheck**

```bash
npm run typecheck
```

Expected: 0 new errors. Note: Astro inline `<script>` blocks are TypeScript-aware in Astro 5 — `astro check` will type-check the script. The `document.querySelectorAll<HTMLElement>` and `<HTMLButtonElement>` generic syntax must compile cleanly.

- [ ] **Step 2.4: Run a full build**

```bash
npm run build
```

Expected: build succeeds and emits a `dist/` directory. This catches any template parse error, missing CSS token reference, or invalid attribute that `astro check` alone might miss.

- [ ] **Step 2.5: Commit**

```bash
git add src/components/ui/LanguageSwitch.astro
git commit -m "feat(ui): replace LanguageSwitch with combobox selector"
```

---

## Task 3: Visual verification

This is manual smoke testing. Perform every check in this task before marking implementation complete.

**Files:** none modified. (If a defect is found, return to Task 2 and fix.)

- [ ] **Step 3.1: Start the dev server**

```bash
npm run dev
```

Expected: Astro reports `Local: http://localhost:4321/`. Leave this running for the rest of Task 3.

- [ ] **Step 3.2: Verify the default (id) locale**

Open `http://localhost:4321/` in a browser.

Check:
- A pill in the top-right header shows `🌐 ID ▾` (globe SVG + `ID` + chevron).
- It is the same height (32px) as the existing header CTA.
- Click the pill: a dark-glass dropdown opens below it, anchored to its right edge, listing **5** native names: `English`, `中文`, `日本語`, `한국어`, `العربية`. (`Indonesia` — the active locale — is **not** in the panel.)
- The chevron rotates 180° while the panel is open.
- Click `English`: page navigates to `http://localhost:4321/en/`.

- [ ] **Step 3.3: Verify each non-default locale**

Visit each URL and confirm: (a) trigger shows the correct short code, (b) panel lists the 5 other locales, (c) selecting another locale navigates correctly.

| URL | Trigger should show | Panel should list (5 items, active locale absent) |
|-----|---------------------|---------------------------------------------------|
| `http://localhost:4321/en/` | `🌐 EN ▾` | `Indonesia, 中文, 日本語, 한국어, العربية` |
| `http://localhost:4321/zh/` | `🌐 中 ▾` | `Indonesia, English, 日本語, 한국어, العربية` |
| `http://localhost:4321/ja/` | `🌐 日 ▾` | `Indonesia, English, 中文, 한국어, العربية` |
| `http://localhost:4321/ko/` | `🌐 한 ▾` | `Indonesia, English, 中文, 日本語, العربية` |
| `http://localhost:4321/ar/` | `🌐 ع ▾` | `Indonesia, English, 中文, 日本語, 한국어` |

For `/ar/` specifically, the page renders RTL. Confirm the panel still appears below the trigger and aligned to its **right** visual edge in RTL (which means anchored to `inset-inline-end: 0` working correctly).

- [ ] **Step 3.4: Verify keyboard interaction**

On any page, click somewhere neutral, then `Tab` until the language combobox trigger is focused (visible focus ring).

Check:
- `Enter` or `Space` opens the panel; first option receives focus.
- `ArrowDown` cycles focus down the list; wraps to top after the last item.
- `ArrowUp` cycles focus up the list; wraps to bottom from the first item.
- `Escape` closes the panel and returns focus to the trigger (focus ring back on the pill).
- With trigger focused (panel closed), `ArrowDown` opens panel and focuses the first item.
- With trigger focused (panel closed), `ArrowUp` opens panel and focuses the last item.

- [ ] **Step 3.5: Verify click-outside dismissal**

Open the panel, then click on any neutral area of the page (e.g. the hero text). Expected: panel closes, chevron rotates back, no navigation occurs.

- [ ] **Step 3.6: Verify the mobile drawer instance**

Resize the browser to a width of 1023px or less (the `@media (max-width: 1024px)` breakpoint in `Header.astro`). The desktop nav and header CTA hide; the hamburger appears.

Check:
- The combobox is still visible in the header next to the hamburger (the desktop instance).
- Click the hamburger: the mobile drawer opens. The drawer also contains a combobox at the top (`.mobile-menu__lang`).
- Both combobox instances open/close independently. Opening the header one does not open the drawer one and vice versa. (This is what unique `panelId`s guarantee.)
- Selecting a language from either instance navigates correctly.

- [ ] **Step 3.7: Stop the dev server**

In the terminal running `npm run dev`, press `Ctrl+C`. (No commit — this task only verified existing changes.)

---

## Self-Review Notes (for the executor)

When all three tasks are complete, before declaring done:

1. **Spec coverage:** every section of the spec at `docs/superpowers/specs/2026-04-30-language-combobox-design.md` is covered by a task above. The trigger contents, panel contents, i18n addition, ARIA, keyboard, multi-instance support, and out-of-scope exclusions are all addressed.
2. **Two commits expected:** one for the i18n addition, one for the component rewrite. Task 3 produces no commit (verification only).
3. **No unrelated changes:** `Header.astro`, all page files, and styles outside the component must remain untouched.
