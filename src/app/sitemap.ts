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

type EntrySpec = {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
  lastModified: Date;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayloadInstance();
  const [services, articles] = await Promise.all([
    payload.find({ collection: 'services', locale: 'id' as any, limit: 100 }),
    payload.find({ collection: 'articles', locale: 'id' as any, limit: 100 }),
  ]);

  const now = new Date();

  const entries: EntrySpec[] = [
    { path: '/', changeFrequency: 'weekly', priority: 1.0, lastModified: now },
    { path: '/about/', changeFrequency: 'monthly', priority: 0.7, lastModified: now },
    { path: '/contact/', changeFrequency: 'yearly', priority: 0.6, lastModified: now },
    { path: '/services/', changeFrequency: 'weekly', priority: 0.9, lastModified: now },
    { path: '/artikel/', changeFrequency: 'daily', priority: 0.8, lastModified: now },
  ];

  for (const s of services.docs as any[]) {
    if (!s.slug) continue;
    entries.push({
      path: `/services/${s.slug}/`,
      changeFrequency: 'monthly',
      priority: 0.8,
      lastModified: s.updatedAt ? new Date(s.updatedAt) : now,
    });
  }

  for (const a of articles.docs as any[]) {
    if (!a.slug) continue;
    entries.push({
      path: `/artikel/${a.slug}/`,
      changeFrequency: 'weekly',
      priority: 0.7,
      lastModified: a.updatedAt ? new Date(a.updatedAt) : now,
    });
  }

  return entries.flatMap((entry) =>
    routing.locales.map((locale) => ({
      url: localePath(locale, entry.path),
      lastModified: entry.lastModified,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
      alternates: {
        languages: {
          ...Object.fromEntries(
            routing.locales.map((l) => [l, localePath(l, entry.path)]),
          ),
          'x-default': localePath(routing.defaultLocale, entry.path),
        },
      },
    })),
  );
}
