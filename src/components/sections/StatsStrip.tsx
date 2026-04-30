'use client';
/**
 * StatsStrip — statistics row with counter-up animation on scroll.
 *
 * Reveal + counter-start are driven by IntersectionObserver rather than GSAP
 * ScrollTrigger so the row appears reliably under Lenis smooth scroll and in
 * any tab visibility state. The numeric tween itself still uses GSAP.
 */
import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { gsap } from '../../lib/gsap';
import { prefersReducedMotion } from '../../lib/reduced-motion';
import styles from './StatsStrip.module.css';

export interface StatItem {
  n: number;
  suffix: string;
  label: string;
  sub: string;
}

export interface Props {
  /**
   * Override the default stat values — parent page passes from Payload site global.
   * If omitted, falls back to the static defaults matching site.json.
   */
  stats?: StatItem[];
}

export function StatsStrip({ stats: statsProp }: Props) {
  const t = useTranslations('stats');
  const gridRef = useRef<HTMLDivElement>(null);

  const stats: StatItem[] = statsProp ?? [
    { n: 10,  suffix: '+', label: t('years'),    sub: t('yearsSub') },
    { n: 240, suffix: '+', label: t('projects'), sub: t('projectsSub') },
    { n: 180, suffix: '+', label: t('kitchens'), sub: t('kitchensSub') },
    { n: 8,   suffix: '',  label: t('cats'),     sub: t('catsSub') },
  ];

  useEffect(() => {
    const group = gridRef.current;
    if (!group) return;

    const reduced = prefersReducedMotion();

    /** Run the entrance + counter-up exactly once when the strip enters view. */
    const fire = () => {
      group.classList.add(styles.isVisible);

      const counters = group.querySelectorAll<HTMLElement>('[data-counter]');
      if (reduced) {
        counters.forEach((el) => {
          el.textContent = String(Math.round(parseFloat(el.dataset.to ?? '0')));
        });
        return;
      }

      counters.forEach((el) => {
        const to = parseFloat(el.dataset.to ?? '0');
        const obj = { v: 0 };
        gsap.to(obj, {
          v: to,
          duration: 1.4,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = String(Math.round(obj.v));
          },
        });
      });
    };

    if (!('IntersectionObserver' in window)) {
      fire();
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            fire();
            io.disconnect();
            break;
          }
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(group);
    return () => io.disconnect();
  }, []);

  return (
    <section className={styles.stats} data-reveal>
      <div className="shell shell--wide">
        <header className={styles.statsHead}>
          <div>
            <span className="type-label type-label--soft">{t('eyebrow')}</span>
            <h2 className={styles.statsTitle}>{t('title')}</h2>
          </div>
          <aside className={styles.statsHeadR}>
            <p className={styles.statsLead}>{t('lead')}</p>
            <dl className={styles.statsSince}>
              <div><dt>{t('sinceLabel')}</dt><dd>2016</dd></div>
              <div><dt>{t('locationLabel')}</dt><dd>Depok · ID</dd></div>
              <div><dt>{t('standardLabel')}</dt><dd>SS 304 / 316</dd></div>
            </dl>
          </aside>
        </header>

        <div className={styles.statsGrid} ref={gridRef} data-animate="stagger">
          {stats.map((s, idx) => (
            <div key={idx} className={styles.specCell} data-animate="stagger-item">
              <span className={styles.specCellNum}>
                <span data-counter data-to={String(s.n)}>0</span>
                {s.suffix && <em>{s.suffix}</em>}
              </span>
              <span className={styles.specCellLabel}>{s.label}</span>
              <span className={styles.specCellSub}>{s.sub}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
