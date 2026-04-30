/**
 * Boot file — imported once from PageLayout via a single hydrated island.
 * Wires base reveals + cleanup.
 *
 * Note: Lenis (smooth scroll) is intentionally NOT auto-initialized.
 * Native scroll is sharper, accessibility-friendly, and avoids interference
 * with GSAP pin/scrub on certain renderers. Lenis can be opted in via
 * `import { initLenis } from './lenis'` from a page that wants it.
 */
import { initBaseReveals } from './motion';

export function boot() {
  initBaseReveals();
}

if (typeof window !== 'undefined') {
  if (document.readyState !== 'loading') {
    boot();
  } else {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  }
}
