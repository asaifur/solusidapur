# Language Combobox — Design

**Date:** 2026-04-30
**Component:** `src/components/ui/LanguageSwitch.astro`
**Status:** Approved (pending spec review)

## Problem

The current `LanguageSwitch.astro` renders a horizontal pill row of 6 language buttons (`id`, `en`, `zh`, `ja`, `ko`, `ar`). With 6 locales, the row is cramped — especially on mobile where it sits next to the hamburger in `.site-header__actions`. We want a compact combobox-style selector instead.

## Scope

In place refactor of a single component. Same export path, same call sites in [src/components/nav/Header.astro:118](../../../src/components/nav/Header.astro) (desktop) and [src/components/nav/Header.astro:132](../../../src/components/nav/Header.astro) (mobile drawer) — no caller changes.

## Design

### Trigger (always visible)

A `<button>` styled as a dark glass pill, matching the existing `.lang-switch` dimensions (height 32px, rounded, subtle border).

Contents (in this order):
1. Inline SVG globe icon — stroke style, ~14px, matches the brand badge SVG in [src/components/nav/Header.astro:77-80](../../../src/components/nav/Header.astro).
2. Short code: `LANG_LABEL[current]` from `src/lib/i18n.ts` — `ID` / `EN` / `中` / `日` / `한` / `ع`.
3. Chevron SVG — rotates 180° when the panel is open.

### Panel (open state)

A `<ul>` popover anchored below the trigger.

- Lists the 5 **non-active** locales by native name. The active locale is already shown in the trigger, so it's omitted from the panel to avoid redundancy.
- Native names: `Indonesia`, `English`, `中文`, `日本語`, `한국어`, `العربية`.
- Each row is an `<a href={localizeUrl(pathname, loc)}>` — clicks navigate, no JS needed for activation.
- Right-aligned to the trigger via `inset-inline-end: 0` (logical property, so RTL — when current locale is `ar` — flips correctly).
- Glass styling mirrored from the existing `.site-nav__menu` pattern: `rgba(20,20,20,0.85)` bg + `backdrop-filter: blur(10px)` + `1px solid var(--line-10)` + 8px radius.
- Closed-state animation reuses `--ease` token (opacity + small translateY, matching the nav submenus).

### i18n data addition

Add a sibling map to `LANG_LABEL` in `src/lib/i18n.ts`:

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

Static data — no `t()` lookup. Native names are self-translating.

### Accessibility

- Trigger: `<button type="button" aria-haspopup="true" aria-expanded="false|true" aria-controls="<id>">`. Each component instance generates its own unique `id` (header and mobile drawer must not collide).
- Trigger label: `aria-label={t('lang.switchTo', current)}` — same key the existing component already uses.
- Panel: `<ul role="menu">`, each `<li role="none">` wraps `<a role="menuitem" href hreflang lang={loc}>`.
- Active locale is excluded, so no `aria-current` styling needed inside the panel.

### Keyboard / interaction

- Open: click trigger, or `Enter` / `Space` on focused trigger.
- Close: click outside, `Escape`, or selecting an option (navigation closes the page anyway).
- `ArrowDown` / `ArrowUp` cycle focus through `menuitem`s. Wrap at top/bottom.
- `Escape` returns focus to the trigger.
- Click-outside listener attached at document level when panel is open; removed on close.

### Multiple instances

The component is rendered twice on the same page (header + mobile drawer). The inline `<script>` at the bottom of the `.astro` file uses `document.querySelectorAll('.lang-combo')` and wires each instance independently — separate `aria-controls` IDs, separate event handlers, separate state.

## Out of Scope

- No persistence cookie / localStorage. URL prefix remains the source of truth, same as today.
- No flag icons.
- No additional animation beyond the existing `--ease` transition.
- No changes to the existing locale set, routing, or the `t()` helper.

## File Changes

| File | Change |
|------|--------|
| `src/components/ui/LanguageSwitch.astro` | Full rewrite (trigger + panel + script + scoped styles). |
| `src/lib/i18n.ts` | Add `LANG_NATIVE` export. |

No changes to `Header.astro` or any pages.

## Risks

- **RTL panel positioning**: `inset-inline-end: 0` should handle this, but needs visual verification when `current === 'ar'`.
- **Mobile width**: in the mobile drawer (`.mobile-menu__lang`) the panel has more room; in the desktop header it must not push the WhatsApp CTA. Trigger width is bounded (`min-width: 32px`, ~70px with globe + code + chevron) so this is fine.
- **Focus trap on outside-click on mobile**: tapping the body to close should work; tapping the hamburger is also outside the combobox, which closes it correctly.
