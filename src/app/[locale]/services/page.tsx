/**
 * Services index page — lists the 3 pillars + 8 category services.
 * Server Component. Data from Payload `services` collection.
 */
import { setRequestLocale, getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getPayloadInstance } from '@/lib/payload';
import { buildMetadata } from '@/lib/metadata';
import {
  pillarPhoto,
  categoryPhoto,
  pillarBlueprint,
  categoryBlueprint,
} from '@/lib/image-fallbacks';
import { CtaBlock } from '@/components/sections/CtaBlock';
import { Blueprint } from '@/components/ui/Blueprint';
import { ServicesFilterClient } from '@/components/sections/ServicesFilterClient';
import type { ServiceItem } from '@/components/sections/ServicesFilterClient';
import styles from './services.module.css';

// ── Metadata ───────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'services' });
  return buildMetadata({
    locale,
    path: '/services/',
    title: t('metaTitle'),
    description: t('metaDesc'),
  });
}

// ── Helpers ────────────────────────────────────────────────────────────────

function getImageUrl(doc: any): string | undefined {
  if (doc?.heroImage && typeof doc.heroImage === 'object' && 'url' in doc.heroImage) {
    return (doc.heroImage as { url?: string | null }).url ?? undefined;
  }
  return undefined;
}

function serviceHref(locale: string, slug: string): string {
  return locale !== 'id' ? `/${locale}/services/${slug}/` : `/services/${slug}/`;
}

// ── Page ───────────────────────────────────────────────────────────────────

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'services' });
  const tCta = await getTranslations({ locale, namespace: 'cta' });

  const payload = await getPayloadInstance();

  const [pillarsResult, catsResult] = await Promise.all([
    payload.find({
      collection: 'services',
      locale: locale as any,
      where: { category: { equals: 'pillar' } },
      sort: 'order',
      limit: 10,
    }),
    payload.find({
      collection: 'services',
      locale: locale as any,
      where: { category: { not_equals: 'pillar' } },
      sort: 'order',
      limit: 20,
    }),
  ]);

  const pillars = pillarsResult.docs;

  // Map Payload docs to the typed ServiceItem shape for the client component.
  // Where the CMS doesn't have heroImage / blueprintKey populated, fall back
  // to the locally fetched WordPress source matched by slug — keeps card art
  // in sync with the deployed Astro reference.
  const cats: ServiceItem[] = catsResult.docs.map((c: any) => {
    const slug = c.slug ?? '';
    const cmsImage =
      c.heroImage && typeof c.heroImage === 'object' && 'url' in c.heroImage
        ? ((c.heroImage as { url?: string | null }).url ?? null)
        : null;
    return {
      slug,
      title: c.title ?? '',
      blurb: c.blurb ?? null,
      category: c.category ?? '',
      order: c.order ?? null,
      blueprintKey: c.blueprintKey ?? categoryBlueprint(slug) ?? null,
      heroImageUrl: cmsImage ?? categoryPhoto(slug) ?? null,
    };
  });

  return (
    <>
      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className={styles.hero}>
        <div className="shell">
          <span className={styles.sectionNum}>{t('heroNum')}</span>
          <h1 className={styles.heroTitle}>{t('heroTitle')}</h1>
          <p className={styles.heroLead}>{t('heroLead')}</p>
        </div>
      </section>

      {/* ── Pillars ────────────────────────────────────────────────────── */}
      <section className={styles.pillars}>
        <div className="shell">
          <span className={styles.sectionNum}>{t('pillarsNum')}</span>
          <h2 className={styles.sectionH2}>{t('pillarsH2')}</h2>
          <div className={styles.pillarGrid}>
            {pillars.map((p: any) => {
              const slug: string = p.slug ?? '';
              const photoSrc = getImageUrl(p) ?? pillarPhoto(slug);
              const bpKey = (p.blueprintKey ?? pillarBlueprint(slug) ?? 'workTable') as Parameters<typeof Blueprint>[0]['kind'];
              const href = serviceHref(locale, slug);
              return (
                <Link key={slug} className={styles.modelCard} href={href}>
                  <div className={styles.modelCardPlate}>
                    <div className={styles.modelCardBp}>
                      <Blueprint kind={bpKey} ariaLabel={p.title ?? slug} />
                    </div>
                    {photoSrc && (
                      <Image
                        className={styles.modelCardPhoto}
                        src={photoSrc}
                        alt={p.title ?? slug}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        /* Inline rest state — hides the photo before CSS
                           Modules finish loading so the blueprint shows
                           first and the photo only fades in on hover. */
                        style={{ opacity: 0, transform: 'scale(1.04)' }}
                      />
                    )}
                    <span className={styles.modelCardHint} aria-hidden="true">
                      {t('hoverHint')}
                    </span>
                  </div>
                  <div className={styles.modelCardBody}>
                    <h3 className={styles.modelCardH}>{p.title}</h3>
                    <p className={styles.modelCardDesc}>{p.blurb}</p>
                    <span className={styles.modelCardCta}>
                      {t('learnMore')} <span aria-hidden="true">›</span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Categories ─────────────────────────────────────────────────── */}
      <section className={styles.cats}>
        <div className="shell">
          <span className={styles.sectionNum}>{t('catsNum')}</span>
          <h2 className={styles.sectionH2}>{t('catsH2')}</h2>
          <p className={styles.sectionLead}>{t('catsLead')}</p>
          <ServicesFilterClient services={cats} locale={locale} />
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────────────── */}
      <CtaBlock
        num={t('ctaNum')}
        eyebrow={t('ctaEyebrow')}
        title={t('ctaTitle')}
        body={t('ctaBody')}
      />
    </>
  );
}
