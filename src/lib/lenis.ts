import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';
import { prefersReducedMotion } from './reduced-motion';

let instance: Lenis | null = null;

/**
 * Initializes Lenis smooth scroll. Skipped under prefers-reduced-motion.
 * Wires Lenis into gsap.ticker so ScrollTrigger updates in lockstep.
 */
export function initLenis(): Lenis | null {
  if (typeof window === 'undefined') return null;
  if (instance) return instance;
  if (prefersReducedMotion()) return null;

  // Touch devices: skip — native scroll is better on mobile
  const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  if (isTouch) return null;

  // Headless / automation: skip — Lenis's rAF loop interferes with screenshot capture
  const isHeadless = /HeadlessChrome|Puppeteer|Playwright|jsdom/i.test(navigator.userAgent);
  if (isHeadless) return null;

  instance = new Lenis({
    duration: 1.1,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
    infinite: false,
  });

  instance.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    instance?.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  return instance;
}

export function destroyLenis(): void {
  instance?.destroy();
  instance = null;
}

if (typeof window !== 'undefined') {
  document.addEventListener('astro:before-swap', destroyLenis);
}
