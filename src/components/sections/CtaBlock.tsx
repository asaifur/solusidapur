/**
 * CtaBlock — full-bleed call-to-action band with background photo.
 * Server Component: no state, no browser APIs, no event handlers.
 */
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Button } from '../ui/Button';
import { buildWA, waMessages } from '../../lib/wa';
import styles from './CtaBlock.module.css';

// The background image lives in /public so Next.js can serve it
const BG_SRC = '/images/source/kitchen-area-5-Kitchen_area_5.jpg';

export interface Props {
  num?: string;
  eyebrow?: string;
  title?: string;
  body?: string;
  variant?: 'default' | 'compact';
  /** Site contact details — passed by parent page from Payload site global */
  phone?: string;
  phoneRaw?: string;
  email?: string;
  addressStreet?: string;
  addressCity?: string;
  addressRegion?: string;
}

export function CtaBlock({
  num,
  eyebrow,
  title,
  body,
  variant = 'default',
  phone,
  phoneRaw = '6281239602788',
  email = 'info@solusidapurrestoran.com',
  addressStreet = 'Jalan Raya Bhakti Abri No.10, RT 02/10',
  addressCity = 'Depok',
  addressRegion = 'Jawa Barat',
}: Props) {
  const t = useTranslations('cta');

  const numText     = num     ?? t('num');
  const eyebrowText = eyebrow ?? t('eyebrow');
  const titleText   = title   ?? t('title');
  const bodyText    = body    ?? t('body');

  const waHref = buildWA(waMessages.consultation());

  return (
    <section
      className={[styles.ctaBand, variant === 'compact' ? styles.isCompact : ''].filter(Boolean).join(' ')}
      data-reveal
    >
      <div className="shell shell--wide">
        <div className={styles.ctaBandCard}>
          <div className={styles.ctaBandPhoto} aria-hidden="true">
            <Image
              src={BG_SRC}
              alt=""
              fill
              sizes="100vw"
              style={{ objectFit: 'cover', filter: 'contrast(1.05) brightness(0.32)' }}
            />
          </div>
          <div className={styles.ctaBandOverlay} aria-hidden="true" />

          <div className={styles.ctaBandInner}>
            <span className={styles.ctaBandNum}>{numText}</span>
            <span className={styles.ctaBandEyebrow}>{eyebrowText}</span>
            <h2 className={styles.ctaBandTitle}>{titleText}</h2>
            <p className={styles.ctaBandBody}>{bodyText}</p>

            <div className={styles.ctaBandActions}>
              <Button href={waHref} variant="primary" size="lg" external>
                {t('wa')}
              </Button>
              {phone && (
                <Button href={`tel:${phoneRaw}`} variant="ghost" size="lg">
                  {t('phone')}
                </Button>
              )}
            </div>

            <dl className={styles.ctaBandDetails}>
              <div>
                <dt>{t('workshop')}</dt>
                <dd>{addressStreet}, {addressCity}, {addressRegion}</dd>
              </div>
              <div>
                <dt>{t('hours')}</dt>
                <dd>{t('hoursValue')}</dd>
              </div>
              <div>
                <dt>{t('email')}</dt>
                <dd>
                  <a href={`mailto:${email}`} className="text-link">{email}</a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
