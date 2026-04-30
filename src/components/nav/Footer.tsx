import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import styles from './Footer.module.css';

export interface SiteFooterProps {
  whatsappUrl: string;
  phone: string;
  phoneRaw: string;
  email: string;
  social: {
    instagram: string;
    youtube: string;
    twitter: string;
  };
  serviceSlugs?: ReadonlyArray<{
    slug: string;
    title: string;
  }>;
}

export function Footer({
  whatsappUrl,
  phone,
  phoneRaw,
  email,
  social,
  serviceSlugs = [],
}: SiteFooterProps) {
  const t = useTranslations('footer');
  const tCta = useTranslations('cta');
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={`shell shell--wide ${styles.inner}`}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <span className={styles.badge} aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 32 32">
                <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="1.4" />
                <text
                  x="16"
                  y="20"
                  textAnchor="middle"
                  fontFamily="Sora, Inter, sans-serif"
                  fontSize="10"
                  fontWeight="600"
                  fill="currentColor"
                >
                  SDR
                </text>
              </svg>
            </span>
            <p className={styles.name}>Solusi Dapur Restoran</p>
            <p className={styles.tagline}>{t('tagline')}</p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.cta}
            >
              {t('cta')} <span aria-hidden="true">→</span>
            </a>
          </div>

          <div className={styles.cols}>
            {serviceSlugs.length > 0 && (
              <div className={styles.col}>
                <p className={styles.colH}>{t('colServices')}</p>
                <ul>
                  {serviceSlugs.map(({ slug, title }) => (
                    <li key={slug}>
                      <Link href={`/services/${slug}/`}>{title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className={styles.col}>
              <p className={styles.colH}>{t('colCompany')}</p>
              <ul>
                <li><Link href="/about/">{t('about')}</Link></li>
                <li><Link href="/services/">{t('allServices')}</Link></li>
                <li><Link href="/artikel/">{t('articles')}</Link></li>
                <li><Link href="/contact/">{t('contact')}</Link></li>
              </ul>
            </div>

            <div className={styles.col}>
              <p className={styles.colH}>{t('colContact')}</p>
              <ul>
                <li><a href={`tel:${phoneRaw}`}>{phone}</a></li>
                <li><a href={`mailto:${email}`}>{email}</a></li>
                <li>{tCta('hoursValue')}</li>
              </ul>
            </div>

            <div className={styles.col}>
              <p className={styles.colH}>{t('colSocial')}</p>
              <ul>
                <li>
                  <a href={social.instagram} target="_blank" rel="noopener noreferrer">
                    Instagram ↗
                  </a>
                </li>
                <li>
                  <a href={social.youtube} target="_blank" rel="noopener noreferrer">
                    YouTube ↗
                  </a>
                </li>
                <li>
                  <a href={social.twitter} target="_blank" rel="noopener noreferrer">
                    Twitter ↗
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>{t('rights', { year })}</span>
          <span>{t('crafted')}</span>
        </div>
      </div>
    </footer>
  );
}
