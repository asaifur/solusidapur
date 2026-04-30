'use client';
/**
 * CategoryRail — horizontal scrolling rail of service category cards.
 * Client Component: scroll/drag/wheel event handlers, GSAP SVG draw on scroll.
 */
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Blueprint } from '../ui/Blueprint';
import { gsap } from '../../lib/gsap';
import { prefersReducedMotion } from '../../lib/reduced-motion';
import styles from './CategoryRail.module.css';

/** Minimal shape — parent provides from Payload `services` collection. */
export interface CategoryItem {
  slug: string;
  title: string;
  blurb: string;
  /** Path relative to /public, e.g. "/images/source/cat-cooking-…jpg" */
  coverSrc?: string;
  /** Blueprint kind matching Blueprint component's `kind` prop */
  blueprintKey?: string;
}

export interface Props {
  categories: CategoryItem[];
}

const ACCENTS: Record<string, string> = {
  'cooking-equipment': 'cat-orange',
  'working-equipment': 'cat-cyan',
  'washing-equipment': 'cat-green',
  'baking-equipment':  'cat-yellow',
  'bar-display':       'cat-magenta',
  'instalasi-gas':     'cat-red',
  'fresh-air':         'cat-violet',
  'ducting':           'cat-purple',
};

const ACCENT_LABELS: Record<string, string> = {
  'cooking-equipment': 'Cook',
  'working-equipment': 'Work',
  'washing-equipment': 'Wash',
  'baking-equipment':  'Bake',
  'bar-display':       'Bar',
  'instalasi-gas':     'Gas',
  'fresh-air':         'Air',
  'ducting':           'Duct',
};

export function CategoryRail({ categories }: Props) {
  const t = useTranslations('rail');
  const tc = useTranslations('cta');

  const viewportRef  = useRef<HTMLDivElement>(null);
  const barRef       = useRef<HTMLSpanElement>(null);
  const prevBtnRef   = useRef<HTMLButtonElement>(null);
  const nextBtnRef   = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    const bar      = barRef.current;
    const prevBtn  = prevBtnRef.current;
    const nextBtn  = nextBtnRef.current;
    if (!viewport) return;

    const updateBar = () => {
      const max   = viewport.scrollWidth - viewport.clientWidth;
      const ratio = max > 0 ? viewport.scrollLeft / max : 0;
      if (bar) bar.style.transform = `scaleX(${0.12 + ratio * 0.88})`;
      if (prevBtn) prevBtn.disabled = viewport.scrollLeft <= 1;
      if (nextBtn) nextBtn.disabled = viewport.scrollLeft >= max - 1;
    };
    updateBar();
    viewport.addEventListener('scroll', updateBar, { passive: true });
    window.addEventListener('resize', updateBar);

    const onWheel = (e: WheelEvent) => {
      const max = viewport.scrollWidth - viewport.clientWidth;
      if (max <= 0) return;
      const dy = e.deltaY;
      if (Math.abs(e.deltaX) > Math.abs(dy)) return;
      const atStart = viewport.scrollLeft <= 0 && dy < 0;
      const atEnd   = viewport.scrollLeft >= max && dy > 0;
      if (atStart || atEnd) return;
      e.preventDefault();
      viewport.scrollBy({ left: dy, behavior: 'auto' });
    };
    viewport.addEventListener('wheel', onWheel, { passive: false });

    const DRAG_THRESHOLD = 6;
    let pointerDownX = 0, pointerDownId = 0;
    let primed = false, dragging = false, didDrag = false, startScroll = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      primed = true; dragging = false;
      pointerDownX = e.clientX; pointerDownId = e.pointerId;
      startScroll  = viewport.scrollLeft;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!primed) return;
      const dx = e.clientX - pointerDownX;
      if (!dragging && Math.abs(dx) > DRAG_THRESHOLD) {
        dragging = true; didDrag = true;
        try { viewport.setPointerCapture(pointerDownId); } catch {}
        viewport.style.cursor = 'grabbing';
      }
      if (dragging) { e.preventDefault(); viewport.scrollLeft = startScroll - dx; }
    };
    const onPointerEnd = (e: PointerEvent) => {
      if (!primed) return;
      if (dragging) {
        try { viewport.releasePointerCapture(pointerDownId); } catch {}
        viewport.style.cursor = '';
      }
      primed = false; dragging = false;
    };
    const onClickCapture = (e: MouseEvent) => {
      if (didDrag) { e.preventDefault(); e.stopPropagation(); didDrag = false; }
    };
    viewport.addEventListener('pointerdown', onPointerDown);
    viewport.addEventListener('pointermove', onPointerMove);
    viewport.addEventListener('pointerup', onPointerEnd);
    viewport.addEventListener('pointercancel', onPointerEnd);
    viewport.addEventListener('click', onClickCapture, true);

    const step = () => {
      const card = viewport.querySelector<HTMLElement>(`.${styles.catCardLink}`);
      if (!card) return viewport.clientWidth * 0.6;
      const track = viewport.querySelector<HTMLElement>(`.${styles.railTrack}`);
      const gap   = track ? parseFloat(getComputedStyle(track).gap || '16') : 16;
      return card.offsetWidth + gap;
    };
    prevBtn?.addEventListener('click', () => viewport.scrollBy({ left: -step(), behavior: 'smooth' }));
    nextBtn?.addEventListener('click', () => viewport.scrollBy({ left: step(), behavior: 'smooth' }));

    // Blueprint draw animation — IntersectionObserver fires reliably under any
    // scroll engine and tab visibility state.
    const plateObservers: IntersectionObserver[] = [];
    if (!prefersReducedMotion()) {
      viewport.querySelectorAll<HTMLElement>(`.${styles.catCardPlate}`).forEach((plate) => {
        const strokes = plate.querySelectorAll<SVGGeometryElement>(
          '.bp-subject :is(path, line, polyline, circle, rect)',
        );
        if (!strokes.length) return;
        strokes.forEach((s) => {
          try {
            const len = s.getTotalLength?.() ?? 0;
            if (len) { s.style.strokeDasharray = String(len); s.style.strokeDashoffset = String(len); }
          } catch {}
        });

        const drawIn = () => {
          gsap.to(strokes, { strokeDashoffset: 0, duration: 1.0, stagger: 0.01, ease: 'power1.inOut' });
        };

        if (!('IntersectionObserver' in window)) {
          drawIn();
          return;
        }

        const io = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              if (e.isIntersecting) {
                drawIn();
                io.disconnect();
                break;
              }
            }
          },
          { threshold: 0.1, rootMargin: '0px 0px -5% 0px' },
        );
        io.observe(plate);
        plateObservers.push(io);
      });
    }

    return () => {
      viewport.removeEventListener('scroll', updateBar);
      window.removeEventListener('resize', updateBar);
      viewport.removeEventListener('wheel', onWheel);
      viewport.removeEventListener('pointerdown', onPointerDown);
      viewport.removeEventListener('pointermove', onPointerMove);
      viewport.removeEventListener('pointerup', onPointerEnd);
      viewport.removeEventListener('pointercancel', onPointerEnd);
      viewport.removeEventListener('click', onClickCapture, true);
      plateObservers.forEach((io) => io.disconnect());
    };
  }, []);

  return (
    <section className={styles.rail} id="kategori" data-reveal>
      <div className="shell shell--wide">
        <header className={styles.railIntro}>
          <span className="type-label type-label--soft">{t('eyebrow')}</span>
          <h2 className={styles.railTitle}>{t('title')}</h2>
          <p className={styles.railLead}>{t('lead')}</p>
        </header>
      </div>

      <div
        className={styles.railViewport}
        ref={viewportRef}
        tabIndex={0}
        aria-label={t('title')}
      >
        <div className={styles.railTrack}>
          {categories.map((c, idx) => {
            const accClass  = ACCENTS[c.slug]       ?? 'cat-cyan';
            const accLabel  = ACCENT_LABELS[c.slug] ?? 'Cat';
            const bpKind    = (c.blueprintKey ?? 'workTable') as Parameters<typeof Blueprint>[0]['kind'];

            return (
              <a
                key={c.slug}
                className={styles.catCardLink}
                href={`/services/${c.slug}/`}
              >
                <article className={styles.catCard}>
                  <div className={styles.catCardPlate}>
                    <div className={styles.catCardBp}>
                      <Blueprint kind={bpKind} ariaLabel={c.title} showFrame={false} />
                    </div>
                    {c.coverSrc && (
                      <Image
                        className={styles.catCardPhoto}
                        src={c.coverSrc}
                        alt={c.title}
                        fill
                        sizes="(max-width: 900px) 80vw, 28vw"
                        loading="lazy"
                        /* Inline rest state guarantees the photo is hidden on
                           the very first paint even before the CSS Module
                           class hashes load — prevents the dev-mode FOUC where
                           the real photo flashes before the blueprint settles. */
                        style={{ opacity: 0, transform: 'scale(1.04)' }}
                      />
                    )}
                    <span className={`${styles.catCardTag} ${styles[`tag--${accClass}`]}`}>
                      {accLabel}
                    </span>
                  </div>
                  <div className={styles.catCardBody}>
                    <span className={styles.catCardNum}>0{idx + 1}</span>
                    <h3 className={styles.catCardH}>{c.title}</h3>
                    <p className={styles.catCardBlurb}>{c.blurb}</p>
                    <span className={styles.catCardCta}>
                      {tc('learnMore')} <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </article>
              </a>
            );
          })}
        </div>
      </div>

      <div className={`shell shell--wide ${styles.railControls}`} aria-hidden="true">
        <span className={styles.railHint}>{t('hint')}</span>
        <div className={styles.railProgress}>
          <span className={styles.railProgressBar} ref={barRef} />
        </div>
        <div className={styles.railNav}>
          <button
            className={styles.railBtn}
            type="button"
            ref={prevBtnRef}
            aria-label={t('prev')}
          >‹</button>
          <button
            className={styles.railBtn}
            type="button"
            ref={nextBtnRef}
            aria-label={t('next')}
          >›</button>
        </div>
      </div>
    </section>
  );
}
