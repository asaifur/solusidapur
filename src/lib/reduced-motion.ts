/**
 * Returns true when the user has requested reduced motion.
 * Use this BEFORE setting up GSAP timelines, ScrollTrigger pins, or Lenis.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Calls onReduce when the media query becomes active, and onAllow when it's not.
 * Returns a cleanup function.
 */
export function onMotionPreferenceChange(
  onReduce: () => void,
  onAllow: () => void,
): () => void {
  if (typeof window === 'undefined') return () => {};
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const handler = () => (mq.matches ? onReduce() : onAllow());
  handler();
  mq.addEventListener('change', handler);
  return () => mq.removeEventListener('change', handler);
}
