'use client';
/**
 * ServicePillars — three service pillar cards (Fabrikasi / Ducting / Gas).
 * Client Component: GSAP stagger reveal on scroll + SVG blueprint draw animation.
 */
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Blueprint } from '../ui/Blueprint';
import { gsap } from '../../lib/gsap';
import { prefersReducedMotion } from '../../lib/reduced-motion';

export interface PillarItem {
  slug: string;
  title: string;
  blurb: string;
  /** Absolute URL or path for the pillar photo */
  photoSrc?: string;
  /** Blueprint kind string */
  blueprintKey?: string;
}

export interface Props {
  pillars: PillarItem[];
  /** Locale used to build /services/ links, e.g. "en" */
  locale?: string;
}

interface AccentConfig {
  tagKey: 'tagFabrik' | 'tagDuct' | 'tagGas';
  color: 'cat-cyan' | 'cat-purple' | 'cat-orange';
}

const ACCENTS: Record<string, AccentConfig> = {
  'pillar-fabrikasi': { tagKey: 'tagFabrik', color: 'cat-cyan' },
  'pillar-ducting':   { tagKey: 'tagDuct',   color: 'cat-purple' },
  'pillar-gas':       { tagKey: 'tagGas',    color: 'cat-orange' },
};

const TAG_COLOR_STYLES: Record<string, React.CSSProperties> = {
  'cat-cyan':   { background: 'rgba(34, 221, 221, 0.15)', color: 'var(--cat-cyan)' },
  'cat-purple': { background: 'rgba(102, 0, 255, 0.20)',  color: '#b78aff' },
  'cat-orange': { background: 'rgba(253, 119, 2, 0.15)',  color: 'var(--cat-orange)' },
};

export function ServicePillars({ pillars, locale }: Props) {
  const t  = useTranslations('pillars');
  const tc = useTranslations('cta');

  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observers: IntersectionObserver[] = [];

    const ctx = gsap.context(() => {
      // 1. Stagger reveal: fade-in + slide-up each card when the grid enters viewport
      const grid = section.querySelector<HTMLElement>('[data-stagger-group]');
      if (grid) {
        const items = grid.querySelectorAll<HTMLElement>('[data-stagger-item]');

        // Set initial state
        gsap.set(items, { opacity: 0, y: 16 });

        const reveal = () => {
          if (prefersReducedMotion()) {
            gsap.set(items, { opacity: 1, y: 0 });
          } else {
            gsap.to(items, {
              opacity: 1,
              y: 0,
              duration: 0.6,
              stagger: 0.1,
              ease: 'power2.out',
            });
          }
        };

        if (!('IntersectionObserver' in window)) {
          reveal();
        } else {
          const io = new IntersectionObserver(
            (entries) => {
              for (const e of entries) {
                if (e.isIntersecting) {
                  reveal();
                  io.disconnect();
                  break;
                }
              }
            },
            { threshold: 0.2, rootMargin: '0px 0px -10% 0px' },
          );
          io.observe(grid);
          observers.push(io);
        }
      }

      // 2. SVG blueprint draw-on animation for each card plate
      if (!prefersReducedMotion()) {
        section.querySelectorAll<HTMLElement>('[data-bp-plate]').forEach((plate) => {
          const strokes = plate.querySelectorAll<SVGGeometryElement>(
            '.bp-subject :is(path, line, polyline, circle, rect)',
          );
          if (!strokes.length) return;

          strokes.forEach((s) => {
            try {
              const len = s.getTotalLength?.() ?? 0;
              if (len) {
                s.style.strokeDasharray = String(len);
                s.style.strokeDashoffset = String(len);
              }
            } catch {}
          });

          const drawIn = () => {
            gsap.to(strokes, {
              strokeDashoffset: 0,
              duration: 1.0,
              stagger: 0.012,
              ease: 'power1.inOut',
            });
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
            { threshold: 0.15, rootMargin: '0px 0px -5% 0px' },
          );
          io.observe(plate);
          observers.push(io);
        });
      }
    }, section);

    return () => {
      observers.forEach((io) => io.disconnect());
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="layanan"
      style={{
        background: 'var(--canvas)',
        paddingBlock: 'var(--space-section)',
      }}
    >
      <div className="shell shell--wide">
        {/* Intro */}
        <div
          style={{
            maxWidth: '720px',
            margin: '0 auto var(--space-xxl)',
            textAlign: 'center',
            display: 'grid',
            gap: '16px',
          }}
        >
          <span className="type-label type-label--soft">{t('eyebrow')}</span>
          <h2
            style={{
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--fs-display-lg-resp)',
              fontVariationSettings: '"opsz" 24, "wght" 600',
              fontWeight: 600,
              lineHeight: 1.05,
              letterSpacing: 0,
              color: 'var(--text)',
            }}
          >
            {t('title')}
          </h2>
          <p
            style={{
              color: 'var(--text-muted)',
              fontWeight: 400,
              lineHeight: 1.55,
              margin: 0,
            }}
            /* The source used set:html which allows inline strong tags.
               next-intl would try to parse <strong> as a rich-text component;
               use t.raw() to get the literal string for dangerouslySetInnerHTML. */
            dangerouslySetInnerHTML={{ __html: t.raw('copyHtml') }}
          />
        </div>

        {/* Grid */}
        <div
          data-stagger-group
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '16px',
          }}
        >
          {pillars.map((pillar) => {
            const acc = ACCENTS[pillar.slug] ?? { tagKey: 'tagFabrik' as const, color: 'cat-cyan' as const };
            const tagStyle = TAG_COLOR_STYLES[acc.color];
            const bpKind = (pillar.blueprintKey ?? 'workTable') as Parameters<typeof Blueprint>[0]['kind'];
            const href = locale && locale !== 'id'
              ? `/${locale}/services/${pillar.slug}/`
              : `/services/${pillar.slug}/`;

            return (
              <Link
                key={pillar.slug}
                href={href}
                data-stagger-item
                data-pillar-card
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  background: 'var(--surface-2)',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  color: 'var(--text)',
                  boxShadow: 'var(--shadow-card)',
                  textDecoration: 'none',
                  transition: 'transform 0.3s var(--ease), box-shadow 0.3s var(--ease)',
                }}
                className="card-hover"
              >
                {/* Plate */}
                <div
                  data-bp-plate
                  style={{
                    position: 'relative',
                    aspectRatio: '16 / 10',
                    background: 'var(--surface-3)',
                    overflow: 'hidden',
                    isolation: 'isolate',
                  }}
                >
                  {/* Blueprint drawing */}
                  <div
                    data-pillar-bp
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'grid',
                      placeItems: 'center',
                      padding: '16px',
                      zIndex: 1,
                      color: 'rgba(255,255,255,0.65)',
                    }}
                  >
                    <Blueprint kind={bpKind} ariaLabel={pillar.title} />
                  </div>

                  {/* Photo overlay — hidden until card is hovered. opacity/scale
                      are set inline so the first paint is already hidden, even
                      before CSS Modules load (otherwise dev mode flashes the
                      photo for a frame). The hover rule in globals.css uses
                      !important to override these inline values. */}
                  {pillar.photoSrc && (
                    <Image
                      data-pillar-photo
                      src={pillar.photoSrc}
                      alt={pillar.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      style={{
                        objectFit: 'cover',
                        zIndex: 2,
                        opacity: 0,
                        transform: 'scale(1.04)',
                        transition:
                          'opacity 0.4s var(--ease), transform 0.4s var(--ease)',
                      }}
                    />
                  )}

                  {/* Category tag */}
                  <span
                    style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      zIndex: 3,
                      display: 'inline-flex',
                      padding: '4px 10px',
                      borderRadius: '100px',
                      fontSize: '11px',
                      fontWeight: 490,
                      backdropFilter: 'blur(8px)',
                      ...tagStyle,
                    }}
                  >
                    {t(acc.tagKey)}
                  </span>
                </div>

                {/* Body */}
                <div
                  style={{
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <h3
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '20px',
                      fontVariationSettings: '"opsz" 24, "wght" 600',
                      fontWeight: 600,
                      lineHeight: 1.3,
                      color: 'var(--text)',
                      margin: 0,
                    }}
                  >
                    {pillar.title}
                  </h3>
                  <p
                    style={{
                      color: 'var(--text-muted)',
                      fontWeight: 400,
                      lineHeight: 1.5,
                      fontSize: '14px',
                      margin: 0,
                    }}
                  >
                    {pillar.blurb}
                  </p>
                  <span
                    style={{
                      marginTop: '4px',
                      fontSize: '13px',
                      fontWeight: 530,
                      color: 'var(--action)',
                      display: 'inline-flex',
                      gap: '4px',
                    }}
                  >
                    {tc('learnMore')} <span aria-hidden="true">→</span>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
