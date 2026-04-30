import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power2.out', duration: 0.8 });
  gsap.config({ nullTargetWarn: false });
}

export { gsap, ScrollTrigger };

/** Track every ScrollTrigger we create so we can kill them on nav. */
const triggers = new Set<ScrollTrigger>();

export function track(t: ScrollTrigger): ScrollTrigger {
  triggers.add(t);
  return t;
}

export function killAllTriggers(): void {
  triggers.forEach((t) => t.kill());
  triggers.clear();
}

if (typeof window !== 'undefined') {
  document.addEventListener('astro:before-swap', killAllTriggers);
}
