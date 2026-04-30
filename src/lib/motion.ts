import { gsap, ScrollTrigger, track } from './gsap';
import { prefersReducedMotion } from './reduced-motion';

/**
 * Generic fade-up reveal — driven by an IntersectionObserver via .reveal class
 * but here we expose a programmatic GSAP variant for stronger control.
 */
export function revealOnEnter(els: NodeListOf<HTMLElement> | HTMLElement[]) {
  const list = Array.from(els);
  if (!list.length || prefersReducedMotion()) {
    list.forEach((el) => el.classList.add('is-in'));
    return;
  }

  list.forEach((el) => {
    gsap.fromTo(
      el,
      { autoAlpha: 0, y: 36 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.9,
        ease: 'power2.out',
        scrollTrigger: track(
          ScrollTrigger.create({
            trigger: el,
            start: 'top 85%',
            once: true,
            animation: gsap.to(el, { autoAlpha: 1, y: 0, duration: 0.9 }),
          }),
        ),
      },
    );
  });
}

/**
 * Hero pin — pin a hero element while a parallax/scrim animation runs.
 */
export function pinHero(opts: {
  trigger: HTMLElement;
  background: HTMLElement | null;
  foreground: HTMLElement | null;
  ticker?: HTMLElement | null;
}) {
  if (prefersReducedMotion()) return;

  const { trigger, background, foreground, ticker } = opts;

  const tl = gsap.timeline({
    scrollTrigger: track(
      ScrollTrigger.create({
        trigger,
        start: 'top top',
        end: '+=110%',
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
      }),
    ),
  });

  if (background) {
    tl.fromTo(background, { scale: 1, y: 0 }, { scale: 1.12, y: -40, ease: 'none' }, 0);
  }
  if (foreground) {
    tl.fromTo(foreground, { y: 0, autoAlpha: 1 }, { y: -120, autoAlpha: 0.4, ease: 'none' }, 0);
  }
  if (ticker) {
    tl.fromTo(ticker, { autoAlpha: 1 }, { autoAlpha: 0, ease: 'none' }, 0.4);
  }
}

/**
 * Blueprint → Photo morph. SVG blueprint draws in then crossfades to photo.
 */
export function morphBlueprint(opts: {
  container: HTMLElement;
  svg: SVGElement;
  photo: HTMLElement | null;
}) {
  const { container, svg, photo } = opts;
  const strokes = svg.querySelectorAll<SVGGeometryElement>('path, line, polyline, circle');

  // Set up dasharray for line-draw effect
  strokes.forEach((s) => {
    try {
      const len = s.getTotalLength?.() ?? 0;
      if (len) {
        s.style.strokeDasharray = String(len);
        s.style.strokeDashoffset = String(len);
      }
    } catch { /* ignore non-geometric */ }
  });

  if (prefersReducedMotion()) {
    strokes.forEach((s) => { s.style.strokeDashoffset = '0'; });
    if (photo) photo.style.opacity = '1';
    return;
  }

  const tl = gsap.timeline({
    scrollTrigger: track(
      ScrollTrigger.create({
        trigger: container,
        start: 'top 75%',
        end: 'top 25%',
        scrub: 0.6,
      }),
    ),
  });

  tl.to(strokes, { strokeDashoffset: 0, duration: 1, stagger: 0.04, ease: 'power1.inOut' }, 0);
  if (photo) {
    tl.fromTo(photo, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.6);
    tl.to(svg, { autoAlpha: 0.25, duration: 0.4 }, 0.6);
  }
}

/**
 * Horizontal scroll-pinned rail. Track contains cards laid out horizontally;
 * vertical scroll moves the track.
 */
export function horizontalRail(opts: {
  section: HTMLElement;
  track: HTMLElement;
}) {
  if (prefersReducedMotion()) return;
  // Disable on small screens — mobile gets a vertical stack instead
  const isSmall = window.matchMedia('(max-width: 900px)').matches;
  if (isSmall) return;

  const { section, track: rail } = opts;

  const update = () => {
    const distance = rail.scrollWidth - window.innerWidth;
    if (distance <= 0) return;

    gsap.to(rail, {
      x: -distance,
      ease: 'none',
      scrollTrigger: track(
        ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: () => `+=${distance + window.innerHeight * 0.4}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        }),
      ),
    });
  };

  // Wait a frame for layout
  requestAnimationFrame(update);
}

/**
 * Vertical line that grows as scroll progresses; nodes light up.
 */
export function growLine(opts: {
  section: HTMLElement;
  line: HTMLElement;
  nodes: NodeListOf<HTMLElement> | HTMLElement[];
}) {
  if (prefersReducedMotion()) {
    opts.line.style.transform = 'scaleY(1)';
    Array.from(opts.nodes).forEach((n) => n.classList.add('is-lit'));
    return;
  }

  const { section, line, nodes } = opts;
  const list = Array.from(nodes);

  gsap.set(line, { transformOrigin: 'top', scaleY: 0 });

  gsap.to(line, {
    scaleY: 1,
    ease: 'none',
    scrollTrigger: track(
      ScrollTrigger.create({
        trigger: section,
        start: 'top 70%',
        end: 'bottom 70%',
        scrub: 0.5,
      }),
    ),
  });

  list.forEach((node, i) => {
    track(
      ScrollTrigger.create({
        trigger: node,
        start: 'top 75%',
        once: true,
        onEnter: () => {
          node.classList.add('is-lit');
          gsap.fromTo(
            node,
            { autoAlpha: 0.4, x: -10 },
            { autoAlpha: 1, x: 0, duration: 0.6, ease: 'power2.out', delay: i * 0.04 },
          );
        },
      }),
    );
  });
}

/**
 * Number counter — animates from 0 to data-to.
 */
export function counter(els: NodeListOf<HTMLElement> | HTMLElement[]) {
  const list = Array.from(els);
  list.forEach((el) => {
    const to = parseFloat(el.dataset.to ?? '0');
    const decimals = parseInt(el.dataset.decimals ?? '0', 10);
    if (prefersReducedMotion()) {
      el.textContent = to.toFixed(decimals);
      return;
    }
    const obj = { v: 0 };
    track(
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          gsap.to(obj, {
            v: to,
            duration: 1.4,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = obj.v.toFixed(decimals);
            },
          });
        },
      }),
    );
  });
}

/**
 * Stagger reveal for a group of children.
 */
export function staggerReveal(parent: HTMLElement, selector = ':scope > *') {
  const items = parent.querySelectorAll<HTMLElement>(selector);
  if (!items.length || prefersReducedMotion()) {
    items.forEach((it) => it.classList.add('is-in'));
    return;
  }
  gsap.fromTo(
    items,
    { autoAlpha: 0, y: 24 },
    {
      autoAlpha: 1,
      y: 0,
      duration: 0.7,
      ease: 'power2.out',
      stagger: 0.06,
      scrollTrigger: track(
        ScrollTrigger.create({ trigger: parent, start: 'top 80%', once: true }),
      ),
    },
  );
}

/**
 * Generic init: kicks off the legacy `.reveal` observer plus the new
 * `[data-reveal]` / `[data-reveal-stagger]` Framer-style scroll fades.
 *
 * - `.reveal` and `[data-reveal]` : fade + lift on enter.
 * - `[data-reveal-stagger]`       : flag the container with `is-in`; its
 *   direct children animate with progressive delays driven by --reveal-i.
 *
 * All observers are one-shot (unobserve on first intersection) so re-enters
 * don't replay the animation. `prefers-reduced-motion` short-circuits to
 * the rest state.
 */
export function initBaseReveals() {
  if (typeof window === 'undefined') return;

  /* Stagger setup: assign a CSS index to every direct child of a
   * stagger container so the `transition-delay` rule walks in sequence.
   * Three patterns are indexed up-front:
   *   • explicit  `[data-reveal-stagger]` containers
   *   • every direct <section> in <main> (auto stagger of its children)
   *   • the inner `.shell` / `.shell--wide` of those sections (cascade
   *     one level deeper for the typical `<section><div class="shell">`
   *     wrapper pattern).
   * Skipped if `data-reveal-skip` is present on the section. */
  const indexChildren = (parent: HTMLElement) => {
    const children = Array.from(parent.children) as HTMLElement[];
    children.forEach((child, i) => {
      if (!child.style.getPropertyValue('--reveal-i')) {
        child.style.setProperty('--reveal-i', String(i));
      }
    });
  };

  document.querySelectorAll<HTMLElement>('[data-reveal-stagger]').forEach(indexChildren);

  document
    .querySelectorAll<HTMLElement>(
      '.site-main > section:not([data-reveal-skip]), .site-main > article:not([data-reveal-skip])',
    )
    .forEach((section) => {
      indexChildren(section);
      const shells = section.querySelectorAll<HTMLElement>(':scope > .shell, :scope > .shell--wide');
      shells.forEach((shell) => {
        indexChildren(shell);
        // One level deeper — children of each shell-level block, so
        // form fields / info blocks / article body paragraphs stagger.
        Array.from(shell.children).forEach((block) => {
          indexChildren(block as HTMLElement);
        });
      });
    });

  const reduced = prefersReducedMotion();
  /* All elements that should reveal on scroll:
   *   • explicit  : `.reveal`, `[data-reveal]`, `[data-reveal-stagger]`
   *   • auto      : every direct <section> inside `<main>` that isn't
   *                 explicitly opted out via `data-reveal-skip`. The CSS
   *                 also hides these by default so there's no flash. */
  const explicit = document.querySelectorAll<HTMLElement>(
    '.reveal, [data-reveal], [data-reveal-stagger]',
  );
  const autoSections = document.querySelectorAll<HTMLElement>(
    '.site-main > section:not([data-reveal-skip]), .site-main > article:not([data-reveal-skip])',
  );
  const allTargets: HTMLElement[] = Array.from(
    new Set<HTMLElement>([...Array.from(explicit), ...Array.from(autoSections)]),
  );

  if (reduced || !('IntersectionObserver' in window)) {
    allTargets.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          /* Defer the class flip by one tick so the initial hidden
           * state has a chance to paint — otherwise sections that are
           * already in viewport on first load can skip the transition
           * (the IO callback can fire on the same paint as observe). */
          const target = e.target as HTMLElement;
          window.setTimeout(() => target.classList.add('is-in'), 0);
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -8% 0px' },
  );

  /* Wait one tick before observing so first-paint of the hidden state
   * is committed before the IO can fire. Without this, sections in the
   * initial viewport occasionally pop in instead of fading. We use
   * setTimeout rather than rAF because hidden / inactive tabs throttle
   * the rAF queue, which would block the reveal cascade entirely. */
  window.setTimeout(() => {
    allTargets.forEach((el) => io.observe(el));
  }, 0);
}
