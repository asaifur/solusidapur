import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { getPayloadInstance } from '@/lib/payload';
import { buildMetadata } from '@/lib/metadata';
import {
  pillarPhoto,
  categoryPhoto,
  clientLogo,
  pillarBlueprint,
  categoryBlueprint,
  CLIENT_FALLBACK_NAMES,
} from '@/lib/image-fallbacks';
import { PinnedHero } from '@/components/sections/PinnedHero';
import { ServicePillars, type PillarItem } from '@/components/sections/ServicePillars';
import { StatsStrip } from '@/components/sections/StatsStrip';
import { CategoryRail, type CategoryItem } from '@/components/sections/CategoryRail';
import { MaterialGrades } from '@/components/sections/MaterialGrades';
import { ProcessTimeline } from '@/components/sections/ProcessTimeline';
import { ClientMarquee, type ClientItem } from '@/components/sections/ClientMarquee';
import { CtaBlock } from '@/components/sections/CtaBlock';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'home' });
  return buildMetadata({
    locale,
    path: '/',
    title: t('metaTitle'),
    description: t('metaDesc'),
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const payload = await getPayloadInstance();

  const [pillarsResult, categoriesResult, clientsResult] = await Promise.all([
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
    payload.find({
      collection: 'clients',
      sort: 'order',
      limit: 50,
    }),
  ]);

  // Map Payload service docs → PillarItem shape (fall back to local files)
  const pillars: PillarItem[] = pillarsResult.docs.map((doc) => {
    const slug = doc.slug ?? '';
    const cmsPhoto =
      doc.heroImage && typeof doc.heroImage === 'object' && 'url' in doc.heroImage
        ? (doc.heroImage as { url?: string | null }).url ?? undefined
        : undefined;
    const cmsBlueprint = (doc as { blueprintKey?: string }).blueprintKey ?? undefined;
    return {
      slug,
      title: (doc.title as string | null | undefined) ?? '',
      blurb: (doc.blurb as string | null | undefined) ?? '',
      photoSrc: cmsPhoto ?? pillarPhoto(slug),
      blueprintKey: cmsBlueprint ?? pillarBlueprint(slug),
    };
  });

  // Map Payload service docs → CategoryItem shape (fall back to local files)
  const categories: CategoryItem[] = categoriesResult.docs.map((doc) => {
    const slug = doc.slug ?? '';
    const cmsPhoto =
      doc.heroImage && typeof doc.heroImage === 'object' && 'url' in doc.heroImage
        ? (doc.heroImage as { url?: string | null }).url ?? undefined
        : undefined;
    const cmsBlueprint = (doc as { blueprintKey?: string }).blueprintKey ?? undefined;
    return {
      slug,
      title: (doc.title as string | null | undefined) ?? '',
      blurb: (doc.blurb as string | null | undefined) ?? '',
      coverSrc: cmsPhoto ?? categoryPhoto(slug),
      blueprintKey: cmsBlueprint ?? categoryBlueprint(slug),
    };
  });

  // Map Payload client docs → ClientItem shape (fall back to local logo files)
  const cmsClients: ClientItem[] = clientsResult.docs.map((doc) => {
    const slug = doc.slug ?? '';
    const cmsLogo =
      doc.logo && typeof doc.logo === 'object' && 'url' in doc.logo
        ? (doc.logo as { url?: string | null }).url ?? undefined
        : undefined;
    const fallback = clientLogo(slug);
    return {
      slug,
      name: (doc.name as string | null | undefined) ?? '',
      logo: cmsLogo ? { url: cmsLogo } : fallback ? { url: fallback } : null,
    };
  });

  /* The deployed Astro site displays 8 client wordmarks. If the CMS holds
   * fewer (or none — typical of a freshly seeded DB), top up from the
   * canonical fallback list so the marquee track stays wide enough to scroll
   * seamlessly. CMS entries always come first; only the missing names are
   * filled from the fallback. */
  const cmsNames = new Set(cmsClients.map((c) => c.name.toLowerCase()));
  const filler = CLIENT_FALLBACK_NAMES
    .filter((name) => !cmsNames.has(name.toLowerCase()))
    .map<ClientItem>((name) => ({
      slug: name.toLowerCase().replace(/\s+/g, '-'),
      name,
      logo: clientLogo(name.toLowerCase().replace(/\s+/g, '-'))
        ? { url: clientLogo(name.toLowerCase().replace(/\s+/g, '-')) }
        : null,
    }));
  const clients: ClientItem[] = [...cmsClients, ...filler];

  return (
    <>
      <PinnedHero locale={locale} />
      <ServicePillars pillars={pillars} locale={locale} />
      <StatsStrip />
      <CategoryRail categories={categories} />
      <MaterialGrades />
      <ProcessTimeline />
      <ClientMarquee clients={clients} />
      <CtaBlock />
    </>
  );
}
