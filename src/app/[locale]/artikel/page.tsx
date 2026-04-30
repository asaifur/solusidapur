/**
 * Articles index page — lists all published articles sorted by publishedAt desc.
 * Server Component. Data from Payload `articles` collection.
 */
import { setRequestLocale, getTranslations } from 'next-intl/server';
import Image from 'next/image';
import type { Metadata } from 'next';
import { getPayloadInstance } from '@/lib/payload';
import { buildMetadata } from '@/lib/metadata';
import { ARTICLE_DEFAULT_COVER } from '@/lib/image-fallbacks';
import { Link } from '@/i18n/routing';
import { CtaBlock } from '@/components/sections/CtaBlock';
import styles from './artikel.module.css';

// ── Locale → Intl date tag ─────────────────────────────────────────────────

const LOCALE_DATE_TAG: Record<string, string> = {
  id: 'id-ID',
  en: 'en-US',
  zh: 'zh-CN',
  ja: 'ja-JP',
  ko: 'ko-KR',
  ar: 'ar',
};

// ── Metadata ───────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'articles' });
  return buildMetadata({
    locale,
    path: '/artikel/',
    title: t('metaTitle'),
    description: t('metaDesc'),
  });
}

// ── Helpers ────────────────────────────────────────────────────────────────

function getHeroImageUrl(doc: any): string | undefined {
  if (doc?.heroImage && typeof doc.heroImage === 'object' && 'url' in doc.heroImage) {
    return (doc.heroImage as { url?: string | null }).url ?? undefined;
  }
  return undefined;
}

/** Path passed to next-intl's Link — locale prefix is added automatically. */
function articlePath(slug: string): string {
  return `/artikel/${slug}/`;
}

// ── Page ───────────────────────────────────────────────────────────────────

export default async function ArtikelIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'articles' });

  const payload = await getPayloadInstance();

  const result = await payload.find({
    collection: 'articles',
    locale: locale as any,
    sort: '-publishedAt',
    limit: 50,
    draft: false,
  });

  const articles = result.docs as any[];
  const [feature, ...rest] = articles;

  const dateTag = LOCALE_DATE_TAG[locale] ?? 'id-ID';

  function fmt(iso: string | undefined): string {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString(dateTag, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className={styles.hero}>
        <div className="shell">
          <span className={styles.sectionNum}>{t('heroNum')}</span>
          <h1 className={styles.heroTitle}>{t('heroTitle')}</h1>
          <p className={styles.heroLead}>{t('heroLead')}</p>
        </div>
      </section>

      {/* ── Featured ─────────────────────────────────────────────────── */}
      {feature && (() => {
        const slug: string = feature.slug ?? '';
        const heroSrc = getHeroImageUrl(feature) ?? ARTICLE_DEFAULT_COVER;

        return (
          <section className={styles.feat}>
            <div className="shell">
              <Link className={styles.featInner} href={articlePath(slug)}>
                <div className={styles.featPlate}>
                  {heroSrc && (
                    <Image
                      className={styles.featCover}
                      src={heroSrc}
                      alt={feature.title ?? slug}
                      fill
                      sizes="(max-width: 900px) 100vw, 42vw"
                      priority
                    />
                  )}
                  <span className={styles.featBadge}>
                    {t('featuredPrefix')}{fmt(feature.publishedAt)}
                  </span>
                </div>
                <div className={styles.featBody}>
                  <h2 className={styles.featH}>{feature.title}</h2>
                  {feature.excerpt && (
                    <p className={styles.featExcerpt}>{feature.excerpt}</p>
                  )}
                  <span className={styles.featCta}>
                    {t('read')} <span aria-hidden="true">›</span>
                  </span>
                </div>
              </Link>
            </div>
          </section>
        );
      })()}

      {/* ── Article list ─────────────────────────────────────────────── */}
      {rest.length > 0 && (
        <section className={styles.list}>
          <div className="shell">
            <span className={styles.sectionNum}>{t('moreNum')}</span>
            <h2 className={styles.listH2}>{t('moreH2')}</h2>
            <ul className={styles.listItems}>
              {rest.map((article: any, i: number) => {
                const slug: string = article.slug ?? '';
                const tags: string[] = (article.tags ?? []).map((row: any) =>
                  typeof row === 'string' ? row : (row.tag ?? ''),
                ).filter(Boolean);

                return (
                  <li key={slug || i}>
                    <Link
                      className={styles.postRow}
                      href={articlePath(slug)}
                    >
                      <span className={styles.postNum}>
                        {String(i + 2).padStart(2, '0')}
                      </span>
                      <div className={styles.postCopy}>
                        <h3 className={styles.postH}>{article.title}</h3>
                        {article.excerpt && (
                          <p className={styles.postExcerpt}>{article.excerpt}</p>
                        )}
                        <div className={styles.postMeta}>
                          <span>{fmt(article.publishedAt)}</span>
                          {tags.length > 0 && (
                            <span>· {tags.join(' / ')}</span>
                          )}
                        </div>
                      </div>
                      <span className={styles.postArrow} aria-hidden="true">
                        ›
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* ── CTA ──────────────────────────────────────────────────────── */}
      <CtaBlock
        variant="compact"
        num={t('ctaNum')}
        eyebrow={t('ctaEyebrow')}
        title={t('ctaTitle')}
        body={t('ctaBody')}
      />
    </>
  );
}
