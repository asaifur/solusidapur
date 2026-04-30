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

    /* Per-item delay (seconds) measured from when the intro lockdown lifts.
     * The order in the JSX is: banner-pill, title-line-1, title-line-2,
     * lead, ctas, figure, stats. Cadence:
     *   - banner pill ......... 200 ms after header reveals
     *   - title line 1 ........ 100 ms after pill          (300 ms total)
     *   - title line 2 ........ 150 ms after line 1        (450 ms total)
     *   - lead, ctas, figure, stats — extending the rhythm at 150 / 150 /
     *     200 / 150 ms so the rest of the hero settles in too. */
    const delays = [0.2, 0.3, 0.45, 0.6, 0.75, 0.95, 1.1];

    const startTimeline = () => {
      const ctx = gsap.context(() => {
        items.forEach((el, i) => {
          const isHeroFigure = el.dataset.heroFigure !== undefined;
          if (isHeroFigure) {
            /* Hero figure gets a richer entrance — bigger lift + a subtle
             * scale-up so the photo lands with more presence than the text
             * rows above it. Matches the original `heroFigureIn` keyframe. */
            gsap.set(el, { opacity: 0, y: 40, scale: 0.96, transformOrigin: '50% 0%' });
            gsap.to(el, {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.9,
              ease: 'cubic.out',
              delay: delays[i] ?? i * 0.1,
            });
          } else {
            gsap.set(el, { opacity: 0, y: 24 });
            gsap.to(el, {
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: 'cubic.out',
              delay: delays[i] ?? i * 0.1,
            });
          }
        });
      }, section);
      ctxRef = ctx;
    };

    /* Pre-hide every item synchronously so the hero never paints visible
     * before the intro lockdown lifts (otherwise we'd briefly see the
     * banner pill / title behind the flying logo). */
    items.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translate3d(0, 24px, 0)';
    });

    let ctxRef: ReturnType<typeof gsap.context> | null = null;
    const introIsActive = document.documentElement.hasAttribute('data-intro-active');

    if (!introIsActive) {
      // Inner pages or reduced-motion path — start the timeline immediately.
      startTimeline();
      return () => ctxRef?.revert();
    }

    // Homepage: wait for IntroLogo to fire `intro:done` before animating.
    const onIntroDone = () => startTimeline();
    window.addEventListener('intro:done', onIntroDone, { once: true });
    return () => {
      window.removeEventListener('intro:done', onIntroDone);
      ctxRef?.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      data-reveal-skip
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

        {/* Title — each line is its own animatable item so they cascade
            in separately (line 1 → 100 ms → line 2). */}
        <h1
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
          <span data-animate-load style={{ display: 'block' }}>
            {t('titleLine1')}
          </span>
          <span data-animate-load style={{ display: 'block', color: 'var(--action)' }}>
            {t('titleLine2')}
          </span>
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
          data-hero-figure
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
          {/* Bottom 28% black fade so the tag pills stay readable over any
           * photo. Sits above the image, below the tag row (z 2 < z 3). */}
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: '28%',
              zIndex: 2,
              background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.85) 100%)',
              pointerEvents: 'none',
            }}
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
