'use client';
/**
 * ServicesFilterClient — client-side filter chips + category card grid.
 * Accepts all non-pillar services from the server component, renders
 * filter chips (All + 8 categories) and filters the card grid instantly.
 */
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Blueprint } from '@/components/ui/Blueprint';
import styles from '@/app/[locale]/services/services.module.css';
import filterStyles from './ServicesFilterClient.module.css';

// ── Types ──────────────────────────────────────────────────────────────────

export interface ServiceItem {
  slug: string;
  title: string;
  blurb?: string | null;
  /** Payload category value, e.g. "cooking", "bar-display", "instalasi-gas" */
  category: string;
  /** Order for display sorting */
  order?: number | null;
  /** Blueprint component kind */
  blueprintKey?: string | null;
  /** Absolute URL of hero image */
  heroImageUrl?: string | null;
}

interface Props {
  services: ServiceItem[];
  locale: string;
}

// ── Chip config — maps Payload category values to i18n key + filter value ──

const CHIPS: Array<{ value: string; tKey: string }> = [
  { value: 'all',          tKey: 'all' },
  { value: 'cooking',      tKey: 'cooking' },
  { value: 'working',      tKey: 'working' },
  { value: 'washing',      tKey: 'washing' },
  { value: 'baking',       tKey: 'baking' },
  { value: 'bar-display',  tKey: 'barDisplay' },
  { value: 'instalasi-gas',tKey: 'gas' },
  { value: 'fresh-air',    tKey: 'freshAir' },
  { value: 'ducting',      tKey: 'ducting' },
];

// ── Helper ─────────────────────────────────────────────────────────────────

function serviceHref(locale: string, slug: string): string {
  return locale !== 'id' ? `/${locale}/services/${slug}/` : `/services/${slug}/`;
}

// ── Component ──────────────────────────────────────────────────────────────

export function ServicesFilterClient({ services, locale }: Props) {
  const t = useTranslations('servicesFilter');
  const ts = useTranslations('services');

  const [active, setActive] = useState<string>('all');

  const filtered =
    active === 'all'
      ? services
      : services.filter((s) => s.category === active);

  return (
    <div>
      {/* ── Filter chips ─────────────────────────────────────────────── */}
      <div className={filterStyles.chips} role="group" aria-label={ts('catsH2')}>
        {CHIPS.map(({ value, tKey }) => (
          <button
            key={value}
            type="button"
            className={`${filterStyles.chip} ${active === value ? filterStyles.chipActive : ''}`}
            onClick={() => setActive(value)}
            aria-pressed={active === value}
          >
            {t(tKey as Parameters<typeof t>[0])}
          </button>
        ))}
      </div>

      {/* ── Card grid ────────────────────────────────────────────────── */}
      <div className={styles.catGrid}>
        {filtered.map((c, idx) => {
          const bpKey = (c.blueprintKey ?? 'workTable') as Parameters<typeof Blueprint>[0]['kind'];
          const href = serviceHref(locale, c.slug);
          return (
            <Link key={c.slug} className={styles.catCard} href={href}>
              <div className={styles.catCardPlate}>
                <div className={styles.catCardBp}>
                  <Blueprint kind={bpKey} ariaLabel={c.title ?? c.slug} showFrame={false} />
                </div>
                {c.heroImageUrl && (
                  <Image
                    className={styles.catCardPhoto}
                    src={c.heroImageUrl}
                    alt={c.title ?? c.slug}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    loading="lazy"
                    /* Inline rest state — hides the photo before CSS Modules
                       finish loading so cards never flash the real image. */
                    style={{ opacity: 0, transform: 'scale(1.04)' }}
                  />
                )}
                <span className={styles.catCardNum}>
                  {String(c.order ?? idx + 1).padStart(2, '0')}
                </span>
              </div>
              <div className={styles.catCardBody}>
                <h3 className={styles.catCardH}>{c.title}</h3>
                {c.blurb && <p className={styles.catCardBlurb}>{c.blurb}</p>}
                <span className={styles.catCardCta}>
                  {ts('learnMore')} <span aria-hidden="true">›</span>
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <p className={filterStyles.emptyState}>—</p>
      )}
    </div>
  );
}
