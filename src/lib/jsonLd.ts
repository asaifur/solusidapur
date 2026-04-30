import { SITE_BASE, SITE_NAME, localePath } from '@/lib/metadata';
import { routing } from '@/i18n/routing';

type Json = Record<string, unknown>;

export function organizationLd(site: any): Json {
  const wa = (site?.whatsappNumber as string | undefined) ?? '';
  const phone = wa ? `+${wa.replace(/\D/g, '')}` : undefined;
  const socials: Array<{ platform: string; url: string }> = site?.socials ?? [];
  const sameAs = socials.map((s) => s.url).filter(Boolean);
  const address = (site?.address as string | undefined) ?? undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${SITE_BASE}/#organization`,
    name: SITE_NAME,
    alternateName: 'Sodara Stainless',
    url: SITE_BASE,
    logo: `${SITE_BASE}/favicon.svg`,
    image: `${SITE_BASE}/opengraph-image`,
    description:
      (site?.seoDefaultDescription as string | undefined) ??
      (site?.tagline as string | undefined) ??
      'Fabrikasi stainless custom, ducting, instalasi gas komersil.',
    telephone: phone,
    address: address
      ? {
          '@type': 'PostalAddress',
          streetAddress: address,
          addressCountry: 'ID',
        }
      : undefined,
    areaServed: { '@type': 'Country', name: 'Indonesia' },
    sameAs: sameAs.length ? sameAs : undefined,
    priceRange: '$$',
  };
}

export function websiteLd(): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_BASE}/#website`,
    url: SITE_BASE,
    name: SITE_NAME,
    inLanguage: [...routing.locales],
    publisher: { '@id': `${SITE_BASE}/#organization` },
  };
}

export function breadcrumbLd(
  locale: string,
  trail: Array<{ name: string; path: string }>,
): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((node, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: node.name,
      item: localePath(locale, node.path),
    })),
  };
}

export function serviceLd(params: {
  locale: string;
  slug: string;
  title: string;
  description: string;
  image?: string;
}): Json {
  const url = localePath(params.locale, `/services/${params.slug}/`);
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${url}#service`,
    name: params.title,
    description: params.description,
    url,
    image: params.image,
    provider: { '@id': `${SITE_BASE}/#organization` },
    areaServed: { '@type': 'Country', name: 'Indonesia' },
    serviceType: params.title,
  };
}

export function articleLd(params: {
  locale: string;
  slug: string;
  title: string;
  description: string;
  image?: string;
  author?: string;
  publishedAt?: string;
  modifiedAt?: string;
  tags?: string[];
}): Json {
  const url = localePath(params.locale, `/artikel/${params.slug}/`);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    headline: params.title,
    description: params.description,
    image: params.image ? [params.image] : undefined,
    author: params.author
      ? { '@type': 'Person', name: params.author }
      : { '@id': `${SITE_BASE}/#organization` },
    publisher: { '@id': `${SITE_BASE}/#organization` },
    datePublished: params.publishedAt,
    dateModified: params.modifiedAt ?? params.publishedAt,
    keywords: params.tags?.join(', '),
    inLanguage: params.locale,
  };
}

/**
 * Strips undefined values recursively so JSON-LD output stays compact.
 */
export function clean<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj.map((v) => clean(v)).filter((v) => v !== undefined) as T;
  }
  if (obj && typeof obj === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      if (v === undefined || v === null) continue;
      const c = clean(v as unknown);
      if (c === undefined) continue;
      out[k] = c;
    }
    return out as T;
  }
  return obj;
}

/**
 * Renders a JSON-LD `<script>` tag. Use as `<JsonLd data={...} />`.
 */
export function jsonLdScript(data: Json | Json[]): string {
  const cleaned = Array.isArray(data) ? data.map(clean) : clean(data);
  return JSON.stringify(cleaned);
}
