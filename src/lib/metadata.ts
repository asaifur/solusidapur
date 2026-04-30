import type { Metadata } from 'next';
import { getPayloadInstance } from '@/lib/payload';
import { routing } from '@/i18n/routing';

const BASE =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
  'https://www.solusidapurrestoran.com';

function localePath(locale: string, path: string) {
  if (locale === routing.defaultLocale) return `${BASE}${path}`;
  return `${BASE}/${locale}${path}`;
}

export async function buildMetadata({
  locale,
  path,
  title,
  description,
}: {
  locale: string;
  path: string;
  title?: string;
  description?: string;
}): Promise<Metadata> {
  const payload = await getPayloadInstance();
  const site = (await payload.findGlobal({ slug: 'site', locale: locale as any })) as any;

  const suffix = (site?.seoTitleSuffix as string | undefined) ?? '';
  const fullTitle = title
    ? `${title}${suffix ? ' · ' + suffix : ''}`
    : suffix || 'Solusi Dapur Restoran';
  const fullDesc =
    description ??
    (site?.seoDefaultDescription as string | undefined) ??
    site?.tagline ??
    '';
  const url = localePath(locale, path);
  const alternates = Object.fromEntries(
    routing.locales.map((l) => [l, localePath(l, path)]),
  );

  return {
    title: fullTitle,
    description: fullDesc,
    alternates: { canonical: url, languages: alternates },
    openGraph: { title: fullTitle, description: fullDesc, locale, url, type: 'website' },
  };
}
