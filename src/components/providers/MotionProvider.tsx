'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { initLenis, destroyLenis } from '@/lib/lenis';
import { killAllTriggers } from '@/lib/gsap';

/**
 * Boots Lenis smooth scroll + GSAP ScrollTrigger once per app load and
 * resets scroll position on App Router navigation. Replaces the Astro
 * project's astro:before-swap teardown wiring.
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
  }, [pathname]);

  return <>{children}</>;
}
