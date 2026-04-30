import { setRequestLocale, getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { getPayloadInstance } from '@/lib/payload';
import { buildMetadata } from '@/lib/metadata';
import { Button } from '@/components/ui/Button';
import { buildWA, waMessages } from '@/lib/wa';
import styles from './contact.module.css';

// ── Metadata ──────────────────────────────────────────────────────────────
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'contact' });
  return buildMetadata({
    locale,
    path: '/contact/',
    title: t('metaTitle'),
    description: t('metaDesc'),
  });
}

// ── Page ──────────────────────────────────────────────────────────────────
export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'contact' });

  // Fetch site global for all contact data
  const payload = await getPayloadInstance();
  const site = await payload.findGlobal({ slug: 'site', locale: locale as any });
  const s = site as any;

  // Derived contact values with fallbacks matching site.json
  const phoneDisplay  = s.phone             ?? '+62 812-3960-2788';
  const phoneRaw      = (s.whatsappNumber ?? '6281239602788').replace(/\D/g, '');
  const email         = s.email             ?? 'info@solusidapurrestoran.com';
  const hours         = s.hours             ?? 'Senin–Sabtu, 08.00–17.00 WIB (UTC+7)';

  const address = [
    s.address?.street,
    s.address?.neighborhood,
    s.address?.district,
    s.address?.city,
    s.address?.region,
    s.address?.postalCode,
  ].filter(Boolean);

  // Socials — Payload stores as array of { platform, url }
  const socialsArray: Array<{ platform: string; url: string }> = s.socials ?? [];
  const socialMap = socialsArray.reduce<Record<string, string>>(
    (acc, { platform, url }) => ({ ...acc, [platform]: url }),
    {},
  );
  // Fallback to site.json values if Payload returns empty
  const instagram = socialMap['instagram'] ?? 'https://instagram.com/solusidapurrestoran';
  const youtube   = socialMap['youtube']   ?? 'https://youtube.com/@solusidapurrestoran';
  const twitter   = socialMap['twitter']   ?? 'https://twitter.com/solusidapurrestoran';

  const waHref = buildWA(waMessages.generic(), phoneRaw);

  // Google Maps deeplink for the workshop address
  const mapsQuery = encodeURIComponent(
    [s.address?.street, s.address?.district, s.address?.city].filter(Boolean).join(', ') ||
      'Jalan Raya Bhakti Abri No.10, Tapos, Depok',
  );
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  return (
    <>
      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className={styles.hero}>
        <div className="shell">
          <span className={styles.num}>{t('heroNum')}</span>
          <h1 className={styles.heroTitle}>{t('heroTitle')}</h1>
          <p className={styles.heroLead}>{t('heroLead')}</p>
        </div>
      </section>

      {/* ── Contact info grid ─────────────────────────────────────────── */}
      <section className={styles.grid}>
        <div className={`shell ${styles.gridShell}`}>
          {/* Left column — contact info */}
          <div className={styles.info}>
            <span className={styles.num}>{t('infoNum')}</span>

            {/* Address */}
            <div className={styles.block}>
              <span className={styles.label}>{t('labelWorkshop')}</span>
              <address className={styles.addr}>
                {address.length > 0 ? (
                  <>
                    {address.slice(0, 1)}<br />
                    {address.slice(1, 3).join(', ')}<br />
                    {address.slice(3).join(' — ')}
                  </>
                ) : (
                  <>
                    Jalan Raya Bhakti Abri No.10, RT 02/10<br />
                    Sukamaju Baru, Tapos<br />
                    Depok — Jawa Barat 16455
                  </>
                )}
              </address>
              <a
                href={mapsHref}
                className={styles.mapsLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Maps ↗
              </a>
            </div>

            {/* Phone + WhatsApp */}
            <div className={styles.block}>
              <span className={styles.label}>{t('labelPhone')}</span>
              <a href={`tel:${phoneRaw}`} className={styles.phone}>
                {phoneDisplay}
              </a>
              <Button href={waHref} variant="wa" size="md" external>
                {t('btnWhatsApp')}
              </Button>
            </div>

            {/* Email */}
            <div className={styles.block}>
              <span className={styles.label}>{t('labelEmail')}</span>
              <a href={`mailto:${email}`} className={styles.emailLink}>
                {email}
              </a>
            </div>

            {/* Hours */}
            <div className={styles.block}>
              <span className={styles.label}>{t('labelHours')}</span>
              <p className={styles.hoursText}>{hours}</p>
            </div>

            {/* Social */}
            <div className={styles.block}>
              <span className={styles.label}>{t('labelSocial')}</span>
              <ul className={styles.socialList}>
                {instagram && (
                  <li>
                    <a href={instagram} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                      {t('instagram')}
                    </a>
                  </li>
                )}
                {youtube && (
                  <li>
                    <a href={youtube} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                      {t('youtube')}
                    </a>
                  </li>
                )}
                {twitter && (
                  <li>
                    <a href={twitter} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                      {t('twitter')}
                    </a>
                  </li>
                )}
              </ul>
            </div>

            {/* Embedded map — pinned to the Solusi Dapur Restoran Google
             * Maps place via its Customer ID (0xea780dd791d73bf4), so the
             * pin always lands on the verified business listing rather than
             * a generic address bbox. */}
            <div className={styles.mapEmbed}>
              <iframe
                src="https://maps.google.com/maps?cid=16895269221596347380&output=embed&z=16"
                loading="lazy"
                title={t('mapTitle')}
                style={{ border: 0, width: '100%', height: '100%' }}
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Right column — direct CTA panel */}
          <div className={styles.ctaPanel}>
            <div className={styles.ctaPanelInner}>
              <h2 className={styles.ctaPanelTitle}>{t('heroTitle')}</h2>
              <p className={styles.ctaPanelBody}>{t('heroLead')}</p>

              <div className={styles.ctaPanelActions}>
                <Button href={waHref} variant="wa" size="lg" external>
                  {t('btnWhatsApp')}
                </Button>
                <Button href={`tel:${phoneRaw}`} variant="outline" size="lg">
                  {phoneDisplay}
                </Button>
                <Button href={`mailto:${email}`} variant="ghost" size="lg">
                  {email}
                </Button>
              </div>

              <dl className={styles.ctaPanelDetails}>
                <div>
                  <dt>{t('labelWorkshop')}</dt>
                  <dd>
                    {address.length > 0
                      ? address.join(', ')
                      : 'Jalan Raya Bhakti Abri No.10, Tapos, Depok'}
                  </dd>
                </div>
                <div>
                  <dt>{t('labelHours')}</dt>
                  <dd>{hours}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
