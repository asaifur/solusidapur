'use client';
/**
 * ProcessTimeline — five numbered process steps with a scroll-driven progress line.
 * Client Component: GSAP ScrollTrigger scrubs the vertical line and lights up nodes.
 */
import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { ScrollTrigger, track } from '../../lib/gsap';
import { prefersReducedMotion } from '../../lib/reduced-motion';

interface StepDef {
  n: string;
  titleKey: 's1Title' | 's2Title' | 's3Title' | 's4Title' | 's5Title';
  durationKey: 's1Duration' | 's2Duration' | 's3Duration' | 's4Duration' | 's5Duration';
  descKey: 's1Desc' | 's2Desc' | 's3Desc' | 's4Desc' | 's5Desc';
}

const STEPS: StepDef[] = [
  { n: '01', titleKey: 's1Title', durationKey: 's1Duration', descKey: 's1Desc' },
  { n: '02', titleKey: 's2Title', durationKey: 's2Duration', descKey: 's2Desc' },
  { n: '03', titleKey: 's3Title', durationKey: 's3Duration', descKey: 's3Desc' },
  { n: '04', titleKey: 's4Title', durationKey: 's4Duration', descKey: 's4Desc' },
  { n: '05', titleKey: 's5Title', durationKey: 's5Duration', descKey: 's5Desc' },
];

export function ProcessTimeline() {
  const t = useTranslations('process');

  const listRef = useRef<HTMLOListElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const list = listRef.current;
    const line = lineRef.current;
    if (!list || !line) return;

    const steps = stepRefs.current.filter(Boolean) as HTMLLIElement[];

    if (prefersReducedMotion()) {
      line.style.setProperty('--p', '1');
      steps.forEach((s) => s.classList.add('is-lit'));
      return;
    }

    // Scrub the line progress CSS custom property as the list scrolls through
    const scrubTrigger = track(
      ScrollTrigger.create({
        trigger: list,
        start: 'top 70%',
        end: 'bottom 70%',
        scrub: 0.5,
        onUpdate: (self) => {
          line.style.setProperty('--p', String(self.progress));
        },
      }),
    );

    // Light up each step node when it enters the viewport — IntersectionObserver
    // is more reliable than ScrollTrigger.onEnter under Lenis smooth scroll and
    // in any tab visibility state.
    const stepObservers: IntersectionObserver[] = [];
    if ('IntersectionObserver' in window) {
      steps.forEach((step) => {
        const io = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              if (e.isIntersecting) {
                step.classList.add('is-lit');
                io.disconnect();
                break;
              }
            }
          },
          { threshold: 0.2, rootMargin: '0px 0px -25% 0px' },
        );
        io.observe(step);
        stepObservers.push(io);
      });
    } else {
      steps.forEach((step) => step.classList.add('is-lit'));
    }

    return () => {
      scrubTrigger.kill();
      stepObservers.forEach((io) => io.disconnect());
    };
  }, []);

  return (
    <>
      <style>{`
        .process-step__node {
          position: absolute;
          left: 22px; top: 24px;
          width: 18px; height: 18px;
          border: 1px solid var(--line-15);
          background: var(--surface-1);
          border-radius: 50%;
          transition: background 0.3s, border-color 0.3s, box-shadow 0.3s;
        }
        .process-step.is-lit .process-step__node {
          background: var(--action);
          border-color: var(--action);
          box-shadow: 0 0 0 4px rgba(0, 153, 255, 0.20);
        }
        .process-line::after {
          content: '';
          position: absolute;
          inset: 0;
          background: var(--action);
          transform: scaleY(var(--p, 0));
          transform-origin: top;
        }
      `}</style>

      <section
        id="proses"
        style={{
          background: 'var(--surface-1)',
          borderBlock: '1px solid var(--line-10)',
          paddingBlock: 'var(--space-section)',
        }}
      >
        <div className="shell shell--wide">
          {/* Header */}
          <header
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
                margin: '12px 0 0',
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--fs-display-lg-resp)',
                fontVariationSettings: '"opsz" 24, "wght" 600',
                fontWeight: 600,
                lineHeight: 1.05,
                color: 'var(--text)',
              }}
            >
              {t('title')}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontWeight: 400, lineHeight: 1.55, margin: 0 }}>
              {t('lead')}
            </p>
          </header>

          {/* Step list */}
          <ol
            ref={listRef}
            style={{
              listStyle: 'none',
              margin: '0 auto',
              padding: 0,
              position: 'relative',
              display: 'grid',
              maxWidth: '800px',
            }}
          >
            {/* Animated vertical line */}
            <span
              ref={lineRef}
              aria-hidden="true"
              className="process-line"
              style={{
                position: 'absolute',
                left: '30px',
                top: '8px',
                bottom: '8px',
                width: '1px',
                background: 'var(--line-10)',
              }}
            />

            {STEPS.map((step, idx) => (
              <li
                key={step.n}
                ref={(el) => { stepRefs.current[idx] = el; }}
                className="process-step"
                style={{
                  position: 'relative',
                  padding: '24px 0 24px 70px',
                  borderBottom: idx < STEPS.length - 1 ? '1px solid var(--line-7)' : 'none',
                }}
              >
                <span
                  className="process-step__node"
                  aria-hidden="true"
                />

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: '16px',
                    flexWrap: 'wrap',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '12px',
                      fontWeight: 530,
                      color: 'var(--action)',
                    }}
                  >
                    {step.n}
                  </span>
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: 'var(--font-display)',
                      fontSize: '24px',
                      fontVariationSettings: '"opsz" 24, "wght" 600',
                      fontWeight: 600,
                      lineHeight: 1.2,
                      color: 'var(--text)',
                    }}
                  >
                    {t(step.titleKey)}
                  </h3>
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: 400,
                      color: 'var(--text-soft)',
                      marginLeft: 'auto',
                    }}
                  >
                    {t(step.durationKey)}
                  </span>
                </div>

                <p
                  style={{
                    margin: '8px 0 0',
                    color: 'var(--text-muted)',
                    fontWeight: 400,
                    lineHeight: 1.55,
                    maxWidth: '64ch',
                  }}
                >
                  {t(step.descKey)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
