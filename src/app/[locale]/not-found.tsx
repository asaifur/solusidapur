/**
 * Localized 404 page — rendered by Next.js when notFound() is called inside
 * the [locale] segment, or when a route inside [locale] doesn't match.
 * Server Component.
 */
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import styles from './not-found.module.css';

export default async function NotFoundPage() {
  const t = await getTranslations('notFound');

  const servicesHref = '/services/';

  return (
    <section className={styles.four}>
      <div className={`shell ${styles.fourShell}`}>
        <span className={styles.fourNum}>{t('num')}</span>
        <h1 className={styles.fourH}>{t('heading')}</h1>
        <p className={styles.fourLead}>{t('lead')}</p>
        <div className={styles.fourCtas}>
          <Link className={styles.btnPrimary} href="/">
            {t('home')}
          </Link>
          <Link className={styles.btnSecondary} href={servicesHref}>
            {t('services')}
          </Link>
        </div>
        <p className={styles.fourBig} aria-hidden="true">
          404
        </p>
      </div>
    </section>
  );
}
