import { setRequestLocale, getTranslations } from 'next-intl/server';
import Image from 'next/image';
import type { Metadata } from 'next';
import { getPayloadInstance } from '@/lib/payload';
import { buildMetadata } from '@/lib/metadata';
import { CtaBlock } from '@/components/sections/CtaBlock';
import styles from './about.module.css';

// ── Static image paths (files live in /public) ────────────────────────────
const IMG_DETAIL  = '/images/source/about-half-about-half-img1.jpg';
const IMG_WORKSHOP = '/images/source/hero-workshop-Work_shop_2.jpg';

// ── Milestones (static — sourced from Astro original) ─────────────────────
interface Milestone { y: string; tKey: string; dKey: string }
const MILESTONES: Milestone[] = [
  { y: '2016', tKey: 'ms2016t', dKey: 'ms2016d' },
  { y: '2018', tKey: 'ms2018t', dKey: 'ms2018d' },
  { y: '2020', tKey: 'ms2020t', dKey: 'ms2020d' },
  { y: '2022', tKey: 'ms2022t', dKey: 'ms2022d' },
  { y: '2024', tKey: 'ms2024t', dKey: 'ms2024d' },
  { y: '2026', tKey: 'ms2026t', dKey: 'ms2026d' },
];

// ── Value cards (static) ──────────────────────────────────────────────────
interface Value { nKey: string; hKey: string; pKey: string }
const VALUES: Value[] = [
  { nKey: 'v1n', hKey: 'v1h', pKey: 'v1p' },
  { nKey: 'v2n', hKey: 'v2h', pKey: 'v2p' },
  { nKey: 'v3n', hKey: 'v3h', pKey: 'v3p' },
  { nKey: 'v4n', hKey: 'v4h', pKey: 'v4p' },
];

// ── Capabilities (static) ─────────────────────────────────────────────────
interface Capability { titleKey: string; descKey: string }
const CAPABILITIES: Capability[] = [
  { titleKey: 'cap1Title', descKey: 'cap1Desc' },
  { titleKey: 'cap2Title', descKey: 'cap2Desc' },
  { titleKey: 'cap3Title', descKey: 'cap3Desc' },
  { titleKey: 'cap4Title', descKey: 'cap4Desc' },
];

// ── Metadata ──────────────────────────────────────────────────────────────
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'about' });
  return buildMetadata({
    locale,
    path: '/about/',
    title: t('metaTitle'),
    description: t('metaDesc'),
  });
}

// ── Page ──────────────────────────────────────────────────────────────────
export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'about' });

  // Fetch site global for address / contact data passed to CtaBlock
  const payload = await getPayloadInstance();
  const site = await payload.findGlobal({ slug: 'site', locale: locale as any });
  const siteAny = site as any;

  const addressStreet  = siteAny.address?.street  ?? 'Jalan Raya Bhakti Abri No.10, RT 02/10';
  const addressCity    = siteAny.address?.city     ?? 'Depok';
  const addressRegion  = siteAny.address?.region   ?? 'Jawa Barat';
  const phone          = siteAny.phone             ?? '';
  const phoneRaw       = (siteAny.whatsappNumber ?? '6281239602788').replace(/\D/g, '');
  const email          = siteAny.email             ?? 'info@solusidapurrestoran.com';

  const fullAddress = [
    siteAny.address?.street,
    siteAny.address?.neighborhood,
    siteAny.address?.district,
    siteAny.address?.city,
  ].filter(Boolean).join(', ') || addressStreet;

  return (
    <>
      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className={styles.hero}>
        <div className={`shell ${styles.heroShell}`}>
          <div className={styles.heroCopy}>
            <span className={styles.sectionNum}>{t('heroNum')}</span>
            <h1 className={styles.heroTitle}>{t('heroTitle')}</h1>
            <p className={styles.heroLead}>{t('heroLead')}</p>
          </div>
          <div className={styles.heroVisual}>
            <Image
              src={IMG_DETAIL}
              alt="Detail fabrikasi stainless"
              fill
              sizes="(max-width: 900px) 100vw, 50vw"
              style={{ objectFit: 'cover' }}
              priority
            />
          </div>
        </div>
      </section>

      {/* ── Story + Capabilities ──────────────────────────────────────── */}
      <section className={styles.story}>
        <div className={`shell ${styles.storyShell}`}>
          <div className={styles.storyCol}>
            <span className={styles.sectionNum}>{t('storyNum')}</span>
            <h2 className={styles.storyH2}>{t('storyH2')}</h2>
            <p className={styles.storyP}>{t('storyP1')}</p>
            <p className={styles.storyP}>
              {t('storyP2Pre')}{' '}
              <strong className={styles.storyStrong}>{t('storyP2Bold')}</strong>{' '}
              {t('storyP2Tail')}
            </p>
          </div>
          <div className={styles.storyCol}>
            <span className={styles.sectionNum}>{t('capNum')}</span>
            <h2 className={styles.storyH2}>{t('capH2')}</h2>
            <ul className={styles.capList}>
              {CAPABILITIES.map((cap) => (
                <li key={cap.titleKey} className={styles.capItem}>
                  <span className={styles.capTitle}>{t(cap.titleKey as any)}</span>
                  <span className={styles.capDesc}>{t(cap.descKey as any)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Workshop strip ────────────────────────────────────────────── */}
      <section className={styles.strip}>
        <Image
          src={IMG_WORKSHOP}
          alt="Workshop kami di Depok, Tapos"
          fill
          sizes="100vw"
          style={{ objectFit: 'cover', filter: 'contrast(1.05) brightness(0.45)', zIndex: -2 }}
        />
        <div className={styles.stripOverlay} aria-hidden="true" />
        <div className={`shell ${styles.stripCopy}`}>
          <span className={`${styles.sectionNum} ${styles.sectionNumLight}`}>{t('workshopNum')}</span>
          <h2 className={styles.stripH2}>{t('workshopH2')}</h2>
          <p className={styles.stripP}>{t('workshopP1')}</p>
          <p className={styles.stripAddr}>{fullAddress}</p>
        </div>
      </section>

      {/* ── Values ───────────────────────────────────────────────────── */}
      <section className={styles.values}>
        <div className="shell">
          <header className={styles.valuesHead}>
            <span className={styles.sectionNum}>{t('valuesNum')}</span>
            <h2 className={styles.valuesH2}>{t('valuesH2')}</h2>
          </header>
          <div className={styles.valuesGrid}>
            {VALUES.map((v) => (
              <article key={v.nKey} className={styles.valueCard}>
                <span className={styles.valueN}>{t(v.nKey as any)}</span>
                <h3 className={styles.valueH}>{t(v.hKey as any)}</h3>
                <p className={styles.valueP}>{t(v.pKey as any)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Milestones ───────────────────────────────────────────────── */}
      <section className={styles.milestones}>
        <div className="shell">
          <header className={styles.milestonesHead}>
            <span className={styles.sectionNum}>{t('milestonesNum')}</span>
            <h2 className={styles.milestonesH2}>{t('milestonesH2')}</h2>
          </header>
          <ol className={styles.milestonesList}>
            {MILESTONES.map((m) => (
              <li key={m.y} className={styles.msItem}>
                <span className={styles.msYear}>{m.y}</span>
                <div>
                  <h3 className={styles.msTitle}>{t(m.tKey as any)}</h3>
                  <p className={styles.msDesc}>{t(m.dKey as any)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────── */}
      <CtaBlock
        num={t('ctaNum')}
        eyebrow={t('ctaEyebrow')}
        title={t('ctaTitle')}
        body={t('ctaBody')}
        phone={phone}
        phoneRaw={phoneRaw}
        email={email}
        addressStreet={addressStreet}
        addressCity={addressCity}
        addressRegion={addressRegion}
      />
    </>
  );
}
