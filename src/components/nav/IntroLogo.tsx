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
import { prefersReducedMotion } from '@/lib/reduced-motion';
import styles from './IntroLogo.module.css';

const POP_IN = 380;
const HOLD = 1000;
const FLY = 1100;
const FLY_START = POP_IN + HOLD; // 1380
const CASCADE_OFFSET_INTO_FLY = 80;

export function IntroLogo() {
  const introRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const intro = introRef.current;
    const root = document.documentElement;

    const cascadePageContent = () => {
      const flagged = Array.from(
        document.querySelectorAll<HTMLElement>(
          '.site-main > section.is-in, .site-main > article.is-in',
        ),
      );
      flagged.forEach((el) => el.classList.remove('is-in'));

      root.removeAttribute('data-intro-active');

      const badge = document.querySelector<HTMLElement>('.site-header .brand__badge');
      if (badge) badge.classList.add('is-intro-revealed');

      requestAnimationFrame(() => {
        flagged.forEach((el, i) => {
          window.setTimeout(() => el.classList.add('is-in'), i * 90);
        });
      });
    };

    const finishBrandSwap = () => {
      if (real) real.style.visibility = '';
      if (intro) intro.classList.add(styles.isDone);
    };

    const skipIntro = () => {
      if (real) real.style.visibility = '';
      root.removeAttribute('data-intro-active');
      if (intro) intro.classList.add(styles.isDone);
    };

    const real = document.querySelector<HTMLElement>('.site-header .brand');
    const realWordmark = document.querySelector<HTMLElement>('.site-header .brand__wordmark');

    if (!intro) {
      root.removeAttribute('data-intro-active');
      return;
    }

    if (prefersReducedMotion() || !real) {
      skipIntro();
      return;
    }

    real.style.visibility = 'hidden';

    requestAnimationFrame(() => {
      const target: HTMLElement = realWordmark ?? real;
      const r = target.getBoundingClientRect();
      intro.style.top = `${r.top}px`;
      intro.style.left = `${r.left}px`;

      void intro.offsetHeight;
      const ir = intro.getBoundingClientRect();

      const targetYRatioStr = getComputedStyle(intro).getPropertyValue('--intro-target-y');
      const targetYRatio = parseFloat(targetYRatioStr) || 0.5;
      const dx = window.innerWidth / 2 - (ir.left + ir.width / 2);
      const dy = window.innerHeight * targetYRatio - (ir.top + ir.height / 2);

      intro.style.setProperty('--intro-dx', `${dx}px`);
      intro.style.setProperty('--intro-dy', `${dy}px`);

      intro.classList.add(styles.isArmed);

      const t1 = window.setTimeout(() => {
        intro.classList.add(styles.isFlying);
      }, FLY_START);

      const t2 = window.setTimeout(() => {
        cascadePageContent();
      }, FLY_START + CASCADE_OFFSET_INTO_FLY);

      let done = false;
      const onEnd = (e?: TransitionEvent) => {
        if (e && e.propertyName !== 'transform') return;
        if (done) return;
        done = true;
        intro.removeEventListener('transitionend', onEnd as EventListener);
        finishBrandSwap();
      };
      intro.addEventListener('transitionend', onEnd as EventListener);

      const t3 = window.setTimeout(() => onEnd(), FLY_START + FLY + 300);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        intro.removeEventListener('transitionend', onEnd as EventListener);
      };
    });
  }, []);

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
