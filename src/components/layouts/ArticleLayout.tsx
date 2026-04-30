/**
 * ArticleLayout — Server Component
 *
 * Renders a Payload article document: header (title, excerpt, meta), Lexical
 * body, and optional tag list. Used by the `/artikel/[slug]` page route.
 */

import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { RichText } from '@payloadcms/richtext-lexical/react';

// ── Article type ────────────────────────────────────────────────────────────

export interface ArticleHeroImage {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
}

export interface ArticleDoc {
  slug: string;
  title: string;
  excerpt?: string;
  heroImage?: ArticleHeroImage | null;
  author?: string;
  publishedAt: string; // ISO date string
  tags?: Array<{ tag: string }>;
  /** Lexical JSON as returned by Payload */
  body?: Record<string, unknown>;
}

// ── Locale → Intl tag map ────────────────────────────────────────────────────

const LOCALE_DATE_TAG: Record<string, string> = {
  id: 'id-ID',
  en: 'en-US',
  zh: 'zh-CN',
  ja: 'ja-JP',
  ko: 'ko-KR',
  ar: 'ar',
};

// ── Props ────────────────────────────────────────────────────────────────────

export interface ArticleLayoutProps {
  article: ArticleDoc;
  locale?: string;
}

// ── Component ────────────────────────────────────────────────────────────────

export async function ArticleLayout({ article, locale = 'id' }: ArticleLayoutProps) {
  const t = await getTranslations('article');

  const dateTag = LOCALE_DATE_TAG[locale] ?? 'id-ID';
  const formattedDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString(dateTag, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  const tags = article.tags?.map((t) => t.tag).filter(Boolean) ?? [];

  return (
    <article className="post">
      {/* ── Head ──────────────────────────────────────────────────────── */}
      <div className="shell post__head">
        <span className="post__num">/ {t('label')}</span>
        <h1 className="post__title">{article.title}</h1>
        {article.excerpt && <p className="post__excerpt">{article.excerpt}</p>}

        <div className="post__meta">
          {article.author && (
            <span>
              <dt>{t('author')}</dt>
              <dd>{article.author}</dd>
            </span>
          )}
          {formattedDate && (
            <span>
              <dt>{t('date')}</dt>
              <dd>
                <time dateTime={article.publishedAt}>{formattedDate}</time>
              </dd>
            </span>
          )}
          {tags.length > 0 && (
            <span>
              <dt>{t('tags')}</dt>
              <dd>{tags.join(' · ')}</dd>
            </span>
          )}
        </div>
      </div>

      {/* ── Hero image ────────────────────────────────────────────────── */}
      {article.heroImage?.url && (
        <div className="shell post__hero">
          <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9' }}>
            <Image
              src={article.heroImage.url}
              alt={article.heroImage.alt ?? article.title}
              fill
              sizes="(max-width: 960px) 100vw, 960px"
              style={{ objectFit: 'cover' }}
              priority
            />
          </div>
        </div>
      )}

      {/* ── Body (Lexical) ────────────────────────────────────────────── */}
      {article.body && (
        <div className="shell post__body">
          <RichText data={article.body as any} />
        </div>
      )}
    </article>
  );
}
