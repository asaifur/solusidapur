'use client';

/**
 * IntroLogo — FLIP entrance animation that runs once per session.
 *
 * The intro brand is rendered fixed at the exact pixel position the real
 * header brand occupies. JS measures both, computes the offset from viewport
 * center to that final position, applies it as the START transform. On the
 * next frame the transform is removed — the brand smoothly travels back to the
 * header and scales to 1×. At landing the element is hidden and the real
 * header brand becomes visible at the same pixel coordinates.
 *
 * `prefers-reduced-motion: reduce` skips the animation entirely.
 */

import { useEffect, useRef } from 'react';
import { usePathname } from '@/i18n/routing';
import { prefersReducedMotion } from '@/lib/reduced-motion';
import styles from './IntroLogo.module.css';

const POP_IN = 380;
const HOLD = 1000;
const FLY = 1100;
const FLY_START = POP_IN + HOLD; // 1380
/* Cascade fires 325 ms BEFORE the logo lands. The header's 250 ms fade-in
 * runs through the final stretch of flight and is fully on ~75 ms before
 * touchdown, giving a visible "header materialises as the brand
 * approaches" overlap. The hero (banner pill + title lines + …) animates
 * in turn after the header appears — see PinnedHero, which listens for
 * the `intro:done` event we dispatch when the lockdown lifts. Sections
 * below the hero cascade after the header with a 100 ms rhythm. */
const CASCADE_OFFSET_INTO_FLY = FLY - 325; // = 775 (325 ms before landing)
/* Header fade-in duration. Must match the `.site-header` CSS transition
 * `opacity` duration in globals.css. With cascade firing 325 ms before
 * landing and a 250 ms fade, the header is visibly materialising for the
 * final 250 ms of flight and is fully on by 75 ms before touchdown. */
const HEADER_FADE_MS = 250;

/* `usePathname` from `@/i18n/routing` returns the locale-stripped path
 * (`/`, `/about`, `/services/...`), so any homepage variant — `/`, `/en`,
 * `/zh`, etc. — collapses to `/` here. The earlier dependency on
 * `next/navigation`'s `usePathname` returned the locale-prefixed form on
 * production (`/id`, `/en/`, …), which broke the homepage check in
 * production-only and prevented SSR of the intro element. */
const HOME_PATH_RE = /^\/?$/;

export function IntroLogo() {
  const introRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const isHomepage = HOME_PATH_RE.test(pathname || '/');

  useEffect(() => {
    if (!isHomepage) return;

    const intro = introRef.current;
    const root = document.documentElement;

    /* Only play the intro on real page loads (F5 / first navigation in).
     *
     * The boot script in the locale layout's <head> sets `data-intro-active`
     * synchronously before first paint, but ONLY when the URL is a homepage
     * AND the user hasn't requested reduced motion. It runs once per HTML
     * document, so client-side App Router navigations never set it. If the
     * flag isn't here when this effect fires, the page came from elsewhere
     * (e.g. clicking the brand link from /about/) — skip the FLIP, leave the
     * already-visible chrome alone, and let the section cascade run via its
     * normal IntersectionObserver path. */
    if (!root.hasAttribute('data-intro-active')) {
      return;
    }

    const cascadePageContent = () => {
      /* Flag every direct child section/article. We don't filter to those
       * already marked `is-in` because the IO observer that would have
       * tagged them runs after the intro lockdown lifts; instead we just
       * cascade everything in viewport, which matches the original feel. */
      const flagged = Array.from(
        document.querySelectorAll<HTMLElement>(
          '.site-main > section:not([data-reveal-skip]), .site-main > article:not([data-reveal-skip])',
        ),
      );
      flagged.forEach((el) => el.classList.remove('is-in'));

      /* Reveal the real header brand UNDER the still-on-top intro brand.
       * Header is currently opacity 0 (data-intro-active), so the real brand
       * isn't actually visible yet — but it's now in the layer cake at the
       * same pixel coordinates as the intro brand, ready for cross-fade. */
      if (real) real.style.visibility = '';

      /* Lift the lockdown — header transitions opacity 0 → 1 over 100 ms. */
      root.removeAttribute('data-intro-active');

      /* Notify components that opt out of the section cascade (hero, etc.)
       * that the intro is complete and they can start their own load
       * animations. PinnedHero listens for this. */
      window.dispatchEvent(new Event('intro:done'));

      const badge = document.querySelector<HTMLElement>('[data-brand-badge]');
      if (badge) badge.classList.add('is-intro-revealed');

      /* Keep the intro element on-stage UNTIL it actually lands on the
       * header. Cascade fires before landing (CASCADE_OFFSET_INTO_FLY <
       * FLY), so the time-to-landing from this moment is `FLY -
       * CASCADE_OFFSET_INTO_FLY`. The real header brand is already visible
       * during that final stretch, so the flying intro and the real brand
       * coexist — that's the overlap. We hide the intro right at landing
       * (and never earlier than the header's fade-in completes, in case
       * someone tunes the cascade to fire AFTER landing again). */
      const landingDelay = Math.max(
        HEADER_FADE_MS,
        FLY - CASCADE_OFFSET_INTO_FLY,
      );
      window.setTimeout(() => {
        if (intro) intro.classList.add(styles.isDone);
      }, landingDelay);

      /* Sections wait until the header's 100 ms fade-in completes, then
       * cascade one-by-one with a 100 ms gap. So the page reveals in tight
       * steps: header (100 ms) → section 1 → section 2 → … */
      flagged.forEach((el, i) => {
        window.setTimeout(
          () => el.classList.add('is-in'),
          HEADER_FADE_MS + i * 100,
        );
      });
    };

    const skipIntro = () => {
      if (real) real.style.visibility = '';
      root.removeAttribute('data-intro-active');
      if (intro) intro.classList.add(styles.isDone);
    };

    const real = document.querySelector<HTMLElement>('[data-brand]');
    const realWordmark = document.querySelector<HTMLElement>('[data-brand-wordmark]');

    if (!intro) {
      root.removeAttribute('data-intro-active');
      return;
    }

    if (prefersReducedMotion() || !real) {
      skipIntro();
      return;
    }

    real.style.visibility = 'hidden';

    const timers: {
      setup?: number;
      t1?: number;
      t2?: number;
      t3?: number;
    } = {};

    /* Run the FLIP setup on the next macrotask. We avoid rAF here because
     * some renderers (notably hidden / inactive tabs) throttle rAF, which
     * would leave the page stuck behind `data-intro-active`. setTimeout(0)
     * gives the browser the same "wait one tick before measuring" guarantee
     * without depending on the paint loop. */
    timers.setup = window.setTimeout(() => {
      const target: HTMLElement = realWordmark ?? real;
      const r = target.getBoundingClientRect();
      intro.style.top = `${r.top}px`;
      intro.style.left = `${r.left}px`;
      /* Pin the intro's width to the real wordmark's width so any text
       * wrapping (e.g. on narrow mobile viewports where the real wordmark
       * runs onto a second line) is mirrored by the intro. Without this,
       * the intro stays single-line and its bounding box is wider than
       * the real wordmark, which throws off both the centred start
       * position and the landing alignment. */
      intro.style.width = `${r.width}px`;

      void intro.offsetHeight;
      const ir = intro.getBoundingClientRect();

      const targetYRatioStr = getComputedStyle(intro).getPropertyValue('--intro-target-y');
      const targetYRatio = parseFloat(targetYRatioStr) || 0.5;
      const dx = window.innerWidth / 2 - (ir.left + ir.width / 2);
      const dy = window.innerHeight * targetYRatio - (ir.top + ir.height / 2);

      intro.style.setProperty('--intro-dx', `${dx}px`);
      intro.style.setProperty('--intro-dy', `${dy}px`);

      intro.classList.add(styles.isArmed);

      timers.t1 = window.setTimeout(() => {
        intro.classList.add(styles.isFlying);
      }, FLY_START);

      timers.t2 = window.setTimeout(() => {
        cascadePageContent();
      }, FLY_START + CASCADE_OFFSET_INTO_FLY);

      /* Failsafe: if `cascadePageContent` somehow hasn't run by the time
       * the fly + a generous buffer have elapsed, force the lockdown to
       * lift so the page isn't permanently stuck behind a hidden header. */
      timers.t3 = window.setTimeout(() => {
        if (root.hasAttribute('data-intro-active')) cascadePageContent();
      }, FLY_START + FLY + 500);
    }, 0);

    return () => {
      if (timers.setup !== undefined) clearTimeout(timers.setup);
      if (timers.t1 !== undefined) clearTimeout(timers.t1);
      if (timers.t2 !== undefined) clearTimeout(timers.t2);
      if (timers.t3 !== undefined) clearTimeout(timers.t3);
    };
  }, [isHomepage]);

  if (!isHomepage) return null;

  return (
    <>
      <div
        ref={introRef}
        className={styles.introBrand}
        data-intro-brand
        aria-hidden="true"
      >
        <span className={styles.introBrandBadge} aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 32 32">
            <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <text
              x="16"
              y="20"
              textAnchor="middle"
              fontFamily="Sora, Inter, sans-serif"
              fontSize="10"
              fontWeight="600"
              fill="currentColor"
            >
              SDR
            </text>
          </svg>
        </span>
        <span className={styles.introBrandWordmark}>
          <span className={styles.introBrandName}>Solusi Dapur Restoran</span>
        </span>
      </div>
      <noscript>
        <style>{`.intro-brand { display: none !important; }`}</style>
      </noscript>
    </>
  );
}
