import type { MetadataRoute } from 'next';
import { getPayloadInstance } from '@/lib/payload';
import { routing } from '@/i18n/routing';

const BASE =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
  'https://www.solusidapurrestoran.com';

function localePath(locale: string, path: string) {
  if (locale === routing.defaultLocale) return `${BASE}${path}`;
  return `${BASE}/${locale}${path}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayloadInstance();
  const [services, articles] = await Promise.all([
    payload.find({ collection: 'services', locale: 'id' as any, limit: 100 }),
    payload.find({ collection: 'articles', locale: 'id' as any, limit: 100 }),
  ]);

  const staticPaths = ['/', '/about/', '/contact/', '/services/', '/artikel/'];
  const dynamicPaths = [
    ...services.docs.map((s: any) => `/services/${s.slug}/`),
    ...articles.docs.map((a: any) => `/artikel/${a.slug}/`),
  ];
  const allPaths = [...staticPaths, ...dynamicPaths];

  return allPaths.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: localePath(locale, path),
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: path === '/' ? 1.0 : 0.7,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((l) => [l, localePath(l, path)]),
        ),
      },
    })),
  );
}
