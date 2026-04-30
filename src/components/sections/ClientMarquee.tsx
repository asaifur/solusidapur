'use client';
/**
 * ClientMarquee — continuous horizontal scroll of client name badges.
 * Client Component: CSS keyframe marquee (no GSAP runtime needed) but declared
 * as a Client Component because the marquee CSS is injected via a style tag and
 * the component reads `useTranslations`.
 *
 * The Astro source used a pure CSS `@keyframes clients-marquee` animation.
 * We replicate that exactly with a <style> injection plus inline styles.
 */
import { useTranslations } from 'next-intl';

export interface ClientItem {
  slug: string;
  name: string;
  /** logo is accepted but not rendered — original used text names only */
  logo?: { url?: string } | null;
}

export interface Props {
  clients: ClientItem[];
}

export function ClientMarquee({ clients }: Props) {
  const t = useTranslations('clients');

  // Original Astro source used a fixed list of 8 names repeated 3× to ensure
  // the track is wide enough for seamless looping. If the passed `clients` array
  // is non-empty, use it; otherwise fall back to an empty render.
  const names = clients.map((c) => c.name);
  const repeated = [...names, ...names, ...names];

  return (
    <>
      {/* Keyframe declared as a global style — safe to repeat, browsers dedupe */}
      <style>{`
        @keyframes clients-marquee {
          from { transform: translate3d(0, 0, 0); }
          to   { transform: translate3d(-33.33%, 0, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .clients-track { animation: none !important; }
        }
      `}</style>

      <section
        id="klien"
        style={{
          background: 'var(--canvas)',
          paddingBlock: 'var(--space-section) 0',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          className="shell shell--wide"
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
        </div>

        {/* Marquee */}
        <div
          style={{
            overflow: 'hidden',
            background: 'var(--surface-2)',
            borderRadius: '8px',
            marginInline: 'var(--gutter)',
            border: '1px solid var(--line-10)',
          }}
        >
          <div
            className="clients-track"
            style={{
              display: 'flex',
              gap: '48px',
              alignItems: 'center',
              paddingBlock: '32px',
              willChange: 'transform',
              animation: 'clients-marquee 15s linear infinite',
              whiteSpace: 'nowrap',
            }}
          >
            {repeated.map((name, idx) => (
              <span
                key={`${name}-${idx}`}
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.5rem, 3vw, 2.5rem)',
                  fontVariationSettings: '"opsz" 24, "wght" 600',
                  fontWeight: 600,
                  lineHeight: 1,
                  color: idx % 2 === 1 ? 'transparent' : 'var(--text)',
                  WebkitTextStroke: idx % 2 === 1 ? '1px var(--line-25)' : undefined,
                  flexShrink: 0,
                }}
              >
                {name}
              </span>
            ))}
          </div>
        </div>

        {/* Footer note */}
        <p
          className="shell shell--wide"
          style={{
            textAlign: 'center',
            margin: '32px auto 0',
            paddingTop: '24px',
            paddingBottom: 'var(--space-section)',
            color: 'var(--text-soft)',
            fontSize: '12px',
            fontWeight: 400,
          }}
        >
          {t('foot')}
        </p>
      </section>
    </>
  );
}
