import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { setRequestLocale, getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import {
  Sora,
  JetBrains_Mono,
  Noto_Sans_SC,
  Noto_Sans_JP,
  Noto_Sans_KR,
  Noto_Sans_Arabic,
} from 'next/font/google';
import { routing } from '@/i18n/routing';
import { MotionProvider } from '@/components/providers/MotionProvider';
import { Header } from '@/components/nav/Header';
import { Footer } from '@/components/nav/Footer';
import { StickyWA } from '@/components/nav/StickyWA';
import { IntroLogo } from '@/components/nav/IntroLogo';
import { getPayloadInstance } from '@/lib/payload';
import { JsonLd } from '@/components/seo/JsonLd';
import { organizationLd, websiteLd } from '@/lib/jsonLd';
import '../globals.css';

// ── Fonts ──────────────────────────────────────────────────────────────────

const sora = Sora({
  subsets: ['latin'],
  display: 'swap',
  variable: '--next-font-sora',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
  variable: '--next-font-mono',
});

const notoSC = Noto_Sans_SC({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  display: 'swap',
  variable: '--next-font-noto-sc',
});

const notoJP = Noto_Sans_JP({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  display: 'swap',
  variable: '--next-font-noto-jp',
});

const notoKR = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  display: 'swap',
  variable: '--next-font-noto-kr',
});

const notoAR = Noto_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['300', '400', '500', '700'],
  display: 'swap',
  variable: '--next-font-noto-ar',
});

// ── Static params ──────────────────────────────────────────────────────────

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// ── Metadata ───────────────────────────────────────────────────────────────

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
  'https://www.solusidapurrestoran.com';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Solusi Dapur Restoran',
    template: '%s · Solusi Dapur Restoran',
  },
  description:
    'Sodara Stainless — fabrikasi stainless custom, ducting, instalasi gas komersil.',
  applicationName: 'Solusi Dapur Restoran',
  generator: 'Next.js',
  icons: { icon: '/favicon.svg', apple: '/favicon.svg' },
  manifest: '/manifest.webmanifest',
  formatDetection: { telephone: true, address: true, email: true },
  verification: {
    google: 'FFJSVDkHNlIrYz9KXKJR_D2FRFlg3vDCYQgqKd79T14',
  },
};

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  colorScheme: 'dark',
};

// ── Layout ─────────────────────────────────────────────────────────────────

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  // Must be called before any async work so next-intl locale context is set
  setRequestLocale(locale);

  const messages = await getMessages();

  // ── Fetch site data + services ───────────────────────────────────────────
  const payload = await getPayloadInstance();

  const [site, servicesResult] = await Promise.all([
    payload.findGlobal({ slug: 'site', locale: locale as any }),
    payload.find({
      collection: 'services',
      locale: locale as any,
      where: { category: { not_equals: 'pillar' } },
      sort: 'order',
      limit: 20,
    }),
  ]);

  // ── Derived values ───────────────────────────────────────────────────────

  const waNumber = (site as any).whatsappNumber ?? '';
  const whatsappUrl = waNumber
    ? `https://wa.me/${waNumber.replace(/\D/g, '')}`
    : 'https://wa.me/6281234567890';

  // Map Payload socials array to Footer's flat shape
  const socialsArray: Array<{ platform: string; url: string }> =
    (site as any).socials ?? [];

  const socialMap = socialsArray.reduce<Record<string, string>>(
    (acc, { platform, url }) => ({ ...acc, [platform]: url }),
    {},
  );

  const social = {
    instagram: socialMap['instagram'] ?? '',
    youtube: socialMap['youtube'] ?? '',
    twitter: socialMap['twitter'] ?? '',
  };

  // Service items for Header (slug + title) and Footer (slug + title)
  const serviceItems = servicesResult.docs.map((s: any) => ({
    slug: s.slug as string,
    title: (s.title ?? s.slug) as string,
  }));

  // ── Per-locale Noto font variable ─────────────────────────────────────────
  const localeFontVar = (() => {
    switch (locale) {
      case 'zh': return notoSC.variable;
      case 'ja': return notoJP.variable;
      case 'ko': return notoKR.variable;
      case 'ar': return notoAR.variable;
      default:   return '';
    }
  })();

  const isRtl = locale === 'ar';

  return (
    <html
      lang={locale}
      dir={isRtl ? 'rtl' : 'ltr'}
      data-locale={locale}
      data-theme="dark"
      className={[sora.variable, mono.variable, localeFontVar].filter(Boolean).join(' ')}
      suppressHydrationWarning
    >
      <head>
        {/* Homepages only: set the intro-active flag BEFORE first paint
            so page content starts hidden. The IntroLogo client component
            removes it when the logo lands and cascades the sections in.
            Skipped for reduced-motion users. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var p=location.pathname.replace(/\\/+$/, '')||'/';var locales=['en','zh','ja','ko','ar'];var isHome=p==='/'||locales.indexOf(p.replace(/^\\//,''))!==-1;if(isHome&&(!window.matchMedia||!window.matchMedia('(prefers-reduced-motion: reduce)').matches)){document.documentElement.setAttribute('data-intro-active','');}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <JsonLd data={[organizationLd(site), websiteLd()]} />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <MotionProvider>
            <a href="#main" className="skip-link">
              Skip to content
            </a>
            <IntroLogo />
            <Header whatsappUrl={whatsappUrl} serviceItems={serviceItems} />
            <main
              id="main"
              className="site-main"
              style={{ minHeight: 'calc(100dvh - 64px)' }}
            >
              {children}
            </main>
            <Footer
              whatsappUrl={whatsappUrl}
              phone={waNumber}
              phoneRaw={waNumber.replace(/\D/g, '')}
              email=""
              social={social}
              serviceSlugs={serviceItems}
            />
            <StickyWA whatsappUrl={whatsappUrl} />
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
