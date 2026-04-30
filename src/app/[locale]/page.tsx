import { setRequestLocale } from 'next-intl/server';
import { useTranslations } from 'next-intl';

export default async function HomePage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <HomeContent />;
}

function HomeContent() {
  const t = useTranslations('nav');

  return (
    <main style={{ padding: '4rem', textAlign: 'center' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>
        Migration in progress
      </h1>
      <p>Phase 3 complete: locale switching active.</p>
      <nav style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <span>{t('home')}</span>
        <span>{t('about')}</span>
        <span>{t('services')}</span>
        <span>{t('articles')}</span>
        <span>{t('contact')}</span>
      </nav>
    </main>
  );
}
