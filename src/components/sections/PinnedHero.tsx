'use client';
/**
 * PinnedHero — above-the-fold hero section with staggered load-sequence animation.
 *
 * Despite the "Pinned" name, the Astro source does NOT use pin:true ScrollTrigger.
 * It uses CSS @keyframes fadeInUp with per-element animation-delay on page load.
 * We replicate this with a GSAP stagger timeline (smoother, respects reduced-motion)
 * fired once on mount — no ScrollTrigger needed.
 *
 * Translation namespace: hero
 */
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Button } from '../ui/Button';
import { gsap } from '../../lib/gsap';
import { prefersReducedMotion } from '../../lib/reduced-motion';
import { buildWA, waMessages } from '../../lib/wa';

export interface Props {
  /** Locale for internal links, e.g. "en". Defaults to "id" (no prefix). */
  locale?: string;
  /** Override hero photo URL. Falls back to the default kitchen photo. */
  heroImageSrc?: string;
}

export function PinnedHero({ locale, heroImageSrc }: Props) {
  const t = useTranslations('hero');

  const sectionRef = useRef<HTMLElement>(null);

  const servicesHref = locale && locale !== 'id'
    ? `/${locale}/services/`
    : '/services/';
  const aboutHref = locale && locale !== 'id'
    ? `/${locale}/about/`
    : '/about/';

  const photoSrc = heroImageSrc ?? '/images/source/hero-kitchen-7-Kitchen_area_7.jpg';
  const waHref = buildWA(waMessages.hero());

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (prefersReducedMotion()) {
      // Immediately make everything visible, no animation
      section.querySelectorAll<HTMLElement>('[data-animate-load]').forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    const items = Array.from(
      section.querySelectorAll<HTMLElement>('[data-animate-load]'),
    );

    // Set initial state
    gsap.set(items, { opacity: 0, y: 24 });

    const ctx = gsap.context(() => {
      // Staggered entrance — same delay cadence as the original CSS
      const delays = [0.05, 0.15, 0.25, 0.35, 0.5, 0.55];
      items.forEach((el, i) => {
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'cubic.out',
          delay: delays[i] ?? i * 0.1,
        });
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      style={{
        position: 'relative',
        background: 'var(--canvas)',
        paddingBlock: 'clamp(40px, 6vw, 72px) clamp(var(--space-section), 8vw, 120px)',
        overflow: 'hidden',
      }}
    >
      <div
        className="shell shell--wide"
        style={{
          display: 'grid',
          gap: 'var(--space-xxl)',
          textAlign: 'center',
        }}
      >
        {/* Banner pill */}
        <Link
          href={aboutHref}
          data-animate-load
          style={{
            justifySelf: 'center',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            padding: '6px 14px',
            background: 'var(--line-5)',
            border: '1px solid var(--line-10)',
            borderRadius: '100px',
            color: 'var(--text-muted)',
            fontSize: '14px',
            fontWeight: 490,
            textDecoration: 'none',
            transition: 'background-color 0.2s var(--ease), color 0.2s var(--ease)',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: 'var(--action)',
              boxShadow: '0 0 0 4px rgba(0, 153, 255, 0.20)',
              flexShrink: 0,
            }}
          />
          <span>{t('banner')}</span>
          <span style={{ color: 'var(--action)' }}>{t('bannerCta')}</span>
        </Link>

        {/* Title */}
        <h1
          data-animate-load
          style={{
            margin: '0 auto',
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--fs-hero)',
            fontVariationSettings: '"opsz" 24, "wght" 700',
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: '-0.025em',
            color: 'var(--text)',
            maxWidth: '18ch',
          }}
        >
          <span style={{ display: 'block' }}>{t('titleLine1')}</span>
          <span style={{ display: 'block', color: 'var(--action)' }}>{t('titleLine2')}</span>
        </h1>

        {/* Lead */}
        <p
          data-animate-load
          style={{
            margin: '0 auto',
            color: 'var(--text-muted)',
            fontWeight: 400,
            fontSize: '18px',
            lineHeight: 1.5,
            maxWidth: '60ch',
          }}
        >
          {t('lead')}
        </p>

        {/* CTAs */}
        <div
          data-animate-load
          style={{
            display: 'inline-flex',
            flexWrap: 'wrap',
            gap: '12px',
            justifyContent: 'center',
            alignSelf: 'center',
          }}
        >
          <Button href={waHref} variant="primary" size="lg" external>
            {t('ctaPrimary')}
          </Button>
          <Button href={servicesHref} variant="ghost" size="lg">
            {t('ctaSecondary')}
          </Button>
        </div>

        {/* Hero figure */}
        <div
          data-animate-load
          style={{
            position: 'relative',
            aspectRatio: '16 / 10',
            borderRadius: '20px',
            overflow: 'hidden',
            background: 'var(--surface-2)',
            boxShadow: 'var(--shadow-card)',
            marginTop: 'var(--space-md)',
          }}
        >
          <Image
            src={photoSrc}
            alt={t('photoAlt')}
            fill
            sizes="(max-width: 900px) 100vw, 1200px"
            priority
            style={{ objectFit: 'cover' }}
          />
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              bottom: '16px',
              left: '16px',
              zIndex: 3,
              display: 'inline-flex',
              gap: '8px',
              flexWrap: 'wrap',
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '4px 10px',
                borderRadius: '100px',
                fontSize: '12px',
                fontWeight: 490,
                backdropFilter: 'blur(8px)',
                background: 'rgba(34, 221, 221, 0.15)',
                color: 'var(--cat-cyan)',
              }}
            >
              {t('tagMaterial')}
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '4px 10px',
                borderRadius: '100px',
                fontSize: '12px',
                fontWeight: 490,
                backdropFilter: 'blur(8px)',
                background: 'rgba(102, 0, 255, 0.20)',
                color: '#b78aff',
              }}
            >
              {t('tagFabrik')}
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '4px 10px',
                borderRadius: '100px',
                fontSize: '12px',
                fontWeight: 490,
                backdropFilter: 'blur(8px)',
                background: 'rgba(76, 217, 99, 0.15)',
                color: 'var(--cat-green)',
              }}
            >
              {t('tagLive')}
            </span>
          </span>
        </div>

        {/* Stats */}
        <div
          data-animate-load
          aria-label={t('specsAria')}
          style={{
            display: 'inline-grid',
            gridTemplateColumns: 'repeat(3, auto)',
            gap: '48px',
            alignSelf: 'center',
            marginTop: '16px',
            paddingTop: '24px',
            borderTop: '1px solid var(--line-10)',
            width: 'fit-content',
            justifySelf: 'center',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'center' }}>
            <span
              style={{
                fontSize: '36px',
                fontWeight: 600,
                lineHeight: 1,
                color: 'var(--text)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              10+
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-soft)', lineHeight: 1.4 }}>
              {t('specYears')}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'center' }}>
            <span
              style={{
                fontSize: '36px',
                fontWeight: 600,
                lineHeight: 1,
                color: 'var(--text)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              240+
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-soft)', lineHeight: 1.4 }}>
              {t('specProjects')}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'center' }}>
            <span
              style={{
                fontSize: '36px',
                fontWeight: 600,
                lineHeight: 1,
                color: 'var(--text)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              3
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-soft)', lineHeight: 1.4 }}>
              {t('specGrades')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
