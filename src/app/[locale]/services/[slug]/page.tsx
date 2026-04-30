/**
 * Service detail page — renders a single Payload `services` document.
 * Server Component. Supports all 6 locales × all service slugs = 66 static pages.
 */
import { notFound } from 'next/navigation';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { RichText } from '@payloadcms/richtext-lexical/react';
import { getPayloadInstance } from '@/lib/payload';
import { buildMetadata } from '@/lib/metadata';
import {
  pillarPhoto,
  categoryPhoto,
  pillarBlueprint,
  categoryBlueprint,
  serviceGallery,
} from '@/lib/image-fallbacks';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbLd, serviceLd } from '@/lib/jsonLd';
import { CtaBlock } from '@/components/sections/CtaBlock';
import { Blueprint } from '@/components/ui/Blueprint';
import { Button } from '@/components/ui/Button';
import { buildWA, waMessages } from '@/lib/wa';
import styles from './serviceDetail.module.css';

// ── Static params ──────────────────────────────────────────────────────────

export async function generateStaticParams(): Promise<{ locale: string; slug: string }[]> {
  const payload = await getPayloadInstance();
  const locales = ['id', 'en', 'zh', 'ja', 'ko', 'ar'] as const;
  const out: { locale: string; slug: string }[] = [];

  for (const locale of locales) {
    const result = await payload.find({
      collection: 'services',
      locale: locale as any,
      limit: 100,
      draft: false,
    });
    for (const doc of result.docs) {
      if (doc.slug) {
        out.push({ locale, slug: doc.slug });
      }
    }
  }

  return out;
}

// ── Metadata ───────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const payload = await getPayloadInstance();

  const result = await payload.find({
    collection: 'services',
    locale: locale as any,
    where: { slug: { equals: slug } },
    limit: 1,
    draft: false,
  });

  const doc = result.docs[0] as any;
  if (!doc) return {};

  const heroImage =
    doc.heroImage && typeof doc.heroImage === 'object' && 'url' in doc.heroImage
      ? ((doc.heroImage as { url?: string | null }).url ?? undefined)
      : undefined;

  return buildMetadata({
    locale,
    path: `/services/${slug}/`,
    title: doc.seoTitle ?? doc.title,
    description: doc.seoDescription ?? doc.blurb ?? '',
    image: heroImage,
    modifiedTime: doc.updatedAt,
  });
}

// ── Helpers ────────────────────────────────────────────────────────────────

function getImageUrl(field: unknown): string | undefined {
  if (field && typeof field === 'object' && 'url' in (field as object)) {
    return (field as { url?: string | null }).url ?? undefined;
  }
  return undefined;
}

function serviceHref(locale: string, slug: string): string {
  return locale !== 'id' ? `/${locale}/services/${slug}/` : `/services/${slug}/`;
}

// ── Page ───────────────────────────────────────────────────────────────────

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'serviceDetail' });

  const payload = await getPayloadInstance();

  // Fetch the main service doc
  const result = await payload.find({
    collection: 'services',
    locale: locale as any,
    where: { slug: { equals: slug } },
    limit: 1,
    draft: false,
  });

  const doc = result.docs[0] as any;
  if (!doc) notFound();

  // Build WhatsApp link
  const waTitle: string = doc.title ?? slug;
  const waCategory: string = doc.category ?? 'pillar';
  const waMsg =
    waCategory === 'pillar'
      ? waMessages.pillar(waTitle)
      : waMessages.category(waTitle);
  const waHref = buildWA(waMsg);

  /* Fetch related services — same kind (pillar vs category), excluding the
   * current entry. The Payload `category` field is a per-service value
   * (cooking / working / …) so we group by "is it a pillar?" instead.
   * Matches the deployed Astro reference which renders 4 sibling cards. */
  const isPillar = doc.category === 'pillar';
  const relatedResult = await payload.find({
    collection: 'services',
    locale: locale as any,
    where: {
      and: [
        isPillar
          ? { category: { equals: 'pillar' } }
          : { category: { not_equals: 'pillar' } },
        { slug: { not_equals: slug } },
      ],
    },
    sort: 'order',
    limit: 4,
    draft: false,
  });
  const related = relatedResult.docs as any[];

  // Specs array
  const specs: Array<{ k: string; v: string }> = doc.specs ?? [];

  // Items array — Payload stores as array of { item: string }
  const items: string[] = (doc.items ?? []).map((row: any) =>
    typeof row === 'string' ? row : (row.item ?? ''),
  );

  // Gallery array — Payload stores as array of { image: MediaDoc, caption: string }.
  // Falls back to the canonical Astro per-category gallery when CMS has nothing.
  const cmsGallery: Array<{ url: string; alt: string }> = (doc.gallery ?? [])
    .map((row: any) => {
      const url = getImageUrl(row?.image);
      return url ? { url, alt: row?.caption ?? doc.title ?? slug } : null;
    })
    .filter(Boolean) as Array<{ url: string; alt: string }>;
  const gallery: Array<{ url: string; alt: string }> = cmsGallery.length > 0
    ? cmsGallery
    : serviceGallery(slug, isPillar).map((url) => ({ url, alt: doc.title ?? slug }));

  // Hero image — fall back to local files keyed by slug
  const heroSrc =
    getImageUrl(doc.heroImage) ??
    (isPillar ? pillarPhoto(slug) : categoryPhoto(slug));

  // Blueprint key — same slug fallback path
  const blueprintKey =
    (doc as any).blueprintKey ??
    (isPillar ? pillarBlueprint(slug) : categoryBlueprint(slug));

  const allServicesHref = locale !== 'id' ? `/${locale}/services/` : '/services/';

  const jsonLdData = [
    serviceLd({
      locale,
      slug,
      title: doc.title ?? slug,
      description: doc.seoDescription ?? doc.blurb ?? doc.description ?? '',
      image: heroSrc,
    }),
    breadcrumbLd(locale, [
      { name: 'Home', path: '/' },
      { name: 'Services', path: '/services/' },
      { name: doc.title ?? slug, path: `/services/${slug}/` },
    ]),
  ];

  return (
    <>
      <JsonLd data={jsonLdData} />
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className={styles.hero}>
        <div className={`shell ${styles.heroShell}`}>
          <div className={styles.heroCopy}>
            <span className={styles.sectionNum}>{doc.eyebrow ?? (isPillar ? 'Pillar' : 'Kategori')}</span>
            <h1 className={styles.heroTitle}>{doc.title}</h1>
            {doc.blurb && <p className={styles.heroBlurb}>{doc.blurb}</p>}
            {doc.description && <p className={styles.heroDesc}>{doc.description}</p>}
            <div className={styles.heroCtas}>
              <Button href={waHref} variant="primary" size="lg" external>
                {t('btnAsk')} {doc.title}
              </Button>
              <Button href={allServicesHref} variant="secondary" size="lg">
                {t('btnAllServices')}
              </Button>
            </div>
          </div>
          <div className={styles.heroVisual}>
            <div className={styles.heroBp}>
              <Blueprint
                kind={(blueprintKey ?? 'workTable') as Parameters<typeof Blueprint>[0]['kind']}
                ariaLabel={doc.title ?? slug}
              />
            </div>
            {heroSrc && (
              <Image
                className={styles.heroPhoto}
                src={heroSrc}
                alt={doc.title ?? slug}
                fill
                sizes="(max-width: 900px) 100vw, 50vw"
                priority
                /* Inline rest state — blueprint stays visible until hover
                   even before CSS Modules finish loading. */
                style={{ opacity: 0, transform: 'scale(1.04)' }}
              />
            )}
          </div>
        </div>
      </section>

      {/* ── Specs ────────────────────────────────────────────────────── */}
      {specs.length > 0 && (
        <section className={styles.spec}>
          <div className="shell">
            <span className={styles.sectionNum}>{t('specNum')}</span>
            <h2 className={styles.sectionH2}>{t('specH2')}</h2>
            <dl className={styles.specGrid}>
              {specs.map((s, i) => (
                <div key={i} className={styles.specCell}>
                  <dt>{s.k}</dt>
                  <dd>{s.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {/* ── Gallery ──────────────────────────────────────────────────── */}
      {gallery.length > 0 && (
        <section className={styles.gallery}>
          <div className="shell">
            <span className={styles.sectionNum}>{t('galleryNum')}</span>
            <h2 className={styles.sectionH2}>{t('galleryH2')}</h2>
            <p className={styles.galleryLead}>{t('galleryLead')}</p>
            <div
              className={[
                styles.galleryGrid,
                gallery.length === 2 ? styles.galleryGrid2 : '',
                gallery.length === 3 ? styles.galleryGrid3 : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {gallery.map((img, i) => (
                <figure key={i} className={styles.galleryItem}>
                  <Image
                    src={img.url}
                    alt={`${img.alt} — ${t('gallerySampleAlt')}`}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    loading="lazy"
                    style={{ objectFit: 'cover' }}
                  />
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Items ────────────────────────────────────────────────────── */}
      {items.length > 0 && (
        <section className={styles.items}>
          <div className="shell">
            <span className={styles.sectionNum}>{t('itemsNum')}</span>
            <h2 className={styles.sectionH2}>{t('itemsH2')}</h2>
            <ul className={styles.itemsList}>
              {items.map((it, i) => (
                <li key={i}>
                  <span className={styles.itemsNum}>{String(i + 1).padStart(2, '0')}</span>
                  <span className={styles.itemsName}>{it}</span>
                  <a
                    className={styles.itemsCta}
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t('itemsAsk')} ›
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── Lexical body ─────────────────────────────────────────────── */}
      {doc.body && (
        <section className={styles.body}>
          <div className="shell">
            <span className={styles.sectionNum}>{t('bodyNum')}</span>
            <div className={styles.bodyContent}>
              <RichText data={doc.body as any} />
            </div>
          </div>
        </section>
      )}

      {/* ── Related ──────────────────────────────────────────────────── */}
      {related.length > 0 && (
        <section className={styles.related}>
          <div className="shell">
            <span className={styles.sectionNum}>{t('relatedNum')}</span>
            <h2 className={styles.sectionH2}>
              {isPillar ? t('relatedH2Pillar') : t('relatedH2Cat')}
            </h2>
            <div className={styles.relatedGrid}>
              {related.map((r: any) => {
                const rSlug: string = r.slug ?? '';
                const rIsPillar = r.category === 'pillar';
                const rSrc =
                  getImageUrl(r.heroImage) ??
                  (rIsPillar ? pillarPhoto(rSlug) : categoryPhoto(rSlug));
                const rBp = (
                  r.blueprintKey ??
                  (rIsPillar ? pillarBlueprint(rSlug) : categoryBlueprint(rSlug)) ??
                  'workTable'
                ) as Parameters<typeof Blueprint>[0]['kind'];
                const rHref = serviceHref(locale, rSlug);
                return (
                  <Link key={rSlug} className={styles.relCard} href={rHref}>
                    <div className={styles.relCardPlate}>
                      <div className={styles.relCardBp}>
                        <Blueprint kind={rBp} showFrame={false} />
                      </div>
                      {rSrc && (
                        <Image
                          className={styles.relCardPhoto}
                          src={rSrc}
                          alt={r.title ?? rSlug}
                          fill
                          sizes="(max-width: 1024px) 50vw, 25vw"
                          loading="lazy"
                          /* Inline rest state — blueprint shows first; the
                             photo fades in only on hover. */
                          style={{ opacity: 0, transform: 'scale(1.04)' }}
                        />
                      )}
                      <span className={styles.relCardNum}>
                        {r.eyebrow ?? `0${r.order ?? 1}`}
                      </span>
                    </div>
                    <div className={styles.relCardBody}>
                      <h3 className={styles.relCardH}>{r.title}</h3>
                      <p className={styles.relCardBlurb}>{r.blurb}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ──────────────────────────────────────────────────────── */}
      <CtaBlock
        variant="compact"
        num={t('ctaNum')}
        eyebrow={`${t('ctaEyebrowPrefix')} ${doc.title}`}
        title={t('ctaTitle')}
        body={t('ctaBody')}
      />
    </>
  );
}
