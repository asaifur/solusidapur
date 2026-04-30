import type { Metadata } from 'next';
import { getPayloadInstance } from '@/lib/payload';
import { routing } from '@/i18n/routing';

const BASE =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
  'https://www.solusidapurrestoran.com';

export const SITE_BASE = BASE;
export const SITE_NAME = 'Solusi Dapur Restoran';

export function localePath(locale: string, path: string) {
  if (locale === routing.defaultLocale) return `${BASE}${path}`;
  return `${BASE}/${locale}${path}`;
}

const OG_LOCALE: Record<string, string> = {
  id: 'id_ID',
  en: 'en_US',
  zh: 'zh_CN',
  ja: 'ja_JP',
  ko: 'ko_KR',
  ar: 'ar_SA',
};

type BuildMetadataInput = {
  locale: string;
  path: string;
  title?: string;
  description?: string;
  image?: string | null;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  tags?: string[];
  noindex?: boolean;
};

export async function buildMetadata({
  locale,
  path,
  title,
  description,
  image,
  type = 'website',
  publishedTime,
  modifiedTime,
  authors,
  tags,
  noindex,
}: BuildMetadataInput): Promise<Metadata> {
  const payload = await getPayloadInstance();
  const site = (await payload.findGlobal({ slug: 'site', locale: locale as any })) as any;

  const suffix = (site?.seoTitleSuffix as string | undefined) ?? '';
  const fullTitle = title
    ? `${title}${suffix ? ' · ' + suffix : ''}`
    : suffix || SITE_NAME;
  const fullDesc =
    description ??
    (site?.seoDefaultDescription as string | undefined) ??
    site?.tagline ??
    '';
  const url = localePath(locale, path);
  const alternates = Object.fromEntries(
    routing.locales.map((l) => [l, localePath(l, path)]),
  );

  const ogImage = image
    ? image.startsWith('http')
      ? image
      : `${BASE}${image.startsWith('/') ? image : `/${image}`}`
    : `${BASE}/api/og?title=${encodeURIComponent(title ?? SITE_NAME)}&subtitle=${encodeURIComponent(fullDesc.slice(0, 140))}`;

  return {
    metadataBase: new URL(BASE),
    title: fullTitle,
    description: fullDesc,
    applicationName: SITE_NAME,
    keywords: tags,
    authors: authors?.map((name) => ({ name })),
    alternates: {
      canonical: url,
      languages: { ...alternates, 'x-default': localePath(routing.defaultLocale, path) },
    },
    robots: noindex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        },
    openGraph: {
      title: fullTitle,
      description: fullDesc,
      url,
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale] ?? 'id_ID',
      alternateLocale: routing.locales
        .filter((l) => l !== locale)
        .map((l) => OG_LOCALE[l] ?? l),
      type,
      images: [{ url: ogImage, width: 1200, height: 630, alt: fullTitle }],
      ...(type === 'article' && {
        publishedTime,
        modifiedTime,
        authors,
        tags,
      }),
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: fullDesc,
      images: [ogImage],
    },
  };
}
