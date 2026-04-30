/**
 * Article detail page — renders a single Payload `articles` document.
 * Server Component. Supports all 6 locales × all article slugs.
 */
import { notFound } from 'next/navigation';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { Link } from '@/i18n/routing';
import { getPayloadInstance } from '@/lib/payload';
import { buildMetadata } from '@/lib/metadata';
import { ArticleLayout, type ArticleDoc } from '@/components/layouts/ArticleLayout';
import styles from './articleDetail.module.css';

// ── Static params ──────────────────────────────────────────────────────────

export async function generateStaticParams(): Promise<
  { locale: string; slug: string }[]
> {
  const payload = await getPayloadInstance();
  const locales = ['id', 'en', 'zh', 'ja', 'ko', 'ar'] as const;
  const out: { locale: string; slug: string }[] = [];

  for (const locale of locales) {
    const r = await payload.find({
      collection: 'articles',
      locale: locale as any,
      limit: 100,
      draft: false,
    });
    for (const d of r.docs) {
      if ((d as any).slug) {
        out.push({ locale, slug: (d as any).slug });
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
    collection: 'articles',
    locale: locale as any,
    where: { slug: { equals: slug } },
    limit: 1,
    draft: false,
  });

  const doc = result.docs[0] as any;
  if (!doc) return {};

  return buildMetadata({
    locale,
    path: `/artikel/${slug}/`,
    title: doc.seoTitle ?? `${doc.title} — Solusi Dapur Restoran`,
    description: doc.seoDescription ?? doc.excerpt ?? '',
  });
}

// ── Helpers ────────────────────────────────────────────────────────────────

/** Path passed to next-intl's Link — locale prefix is added automatically. */
function articlePath(slug: string): string {
  return `/artikel/${slug}/`;
}

function allArtikelPath(): string {
  return '/artikel/';
}

// ── Page ───────────────────────────────────────────────────────────────────

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'articles' });

  const payload = await getPayloadInstance();

  // Fetch the main article
  const result = await payload.find({
    collection: 'articles',
    locale: locale as any,
    where: { slug: { equals: slug } },
    limit: 1,
    draft: false,
  });

  const doc = result.docs[0] as any;
  if (!doc) notFound();

  // Normalise into ArticleDoc shape
  const articleDoc: ArticleDoc = {
    slug: doc.slug ?? slug,
    title: doc.title ?? '',
    excerpt: doc.excerpt ?? undefined,
    heroImage: doc.heroImage
      ? {
          url: (doc.heroImage as any).url ?? '',
          alt: (doc.heroImage as any).alt ?? doc.title ?? '',
          width: (doc.heroImage as any).width ?? undefined,
          height: (doc.heroImage as any).height ?? undefined,
        }
      : null,
    author: doc.author ?? undefined,
    publishedAt: doc.publishedAt ?? new Date().toISOString(),
    tags: doc.tags ?? undefined,
    body: doc.body ?? undefined,
  };

  // Fetch 3 most recent articles other than the current one
  const relatedResult = await payload.find({
    collection: 'articles',
    locale: locale as any,
    where: { slug: { not_equals: slug } },
    sort: '-publishedAt',
    limit: 3,
    draft: false,
  });
  const related = relatedResult.docs as any[];

  return (
    <>
      <ArticleLayout article={articleDoc} locale={locale} />

      {/* ── Related articles ─────────────────────────────────────────── */}
      {related.length > 0 && (
        <section className={styles.related}>
          <div className="shell">
            <span className={styles.relatedNum}>{t('moreNum')}</span>
            <h2 className={styles.relatedH2}>{t('moreH2')}</h2>
            <ul className={styles.relatedList}>
              {related.map((rel: any) => {
                const rSlug: string = rel.slug ?? '';
                return (
                  <li key={rSlug}>
                    <Link
                      className={styles.relCard}
                      href={articlePath(rSlug)}
                    >
                      <h3 className={styles.relCardH}>{rel.title}</h3>
                      {rel.excerpt && (
                        <p className={styles.relCardExcerpt}>{rel.excerpt}</p>
                      )}
                      <span className={styles.relCardCta} aria-hidden="true">
                        ›
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link className={styles.backLink} href={allArtikelPath()}>
              ← {t('heroNum').replace('— / ', '')}
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
