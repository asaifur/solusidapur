'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { initLenis, destroyLenis } from '@/lib/lenis';
import { killAllTriggers } from '@/lib/gsap';
import { initBaseReveals } from '@/lib/motion';

/**
 * Boots Lenis smooth scroll + GSAP ScrollTrigger once per app load,
 * wires the IntersectionObserver-driven reveal cascade for direct
 * children of `.site-main`, and resets scroll position on App Router
 * navigation. Replaces the Astro project's astro:before-swap teardown
 * wiring.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<ReturnType<typeof initLenis> | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    lenisRef.current = initLenis();
    return () => {
      killAllTriggers();
      destroyLenis();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true });
    // Re-bind reveal observers after each route change. Defer one tick
    // so the new page's DOM is committed before we query it. setTimeout
    // is preferred over rAF because hidden tabs throttle the rAF queue.
    const id = window.setTimeout(() => {
      initBaseReveals();
    }, 0);
    return () => clearTimeout(id);
  }, [pathname]);

  return <>{children}</>;
}
