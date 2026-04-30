import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get('title') ?? 'Solusi Dapur Restoran';
  const subtitle =
    searchParams.get('subtitle') ??
    'Fabrikasi stainless custom · Ducting · Instalasi gas komersil';

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          padding: '72px',
          background:
            'linear-gradient(135deg, #050505 0%, #1a1a1a 60%, #2a2a2a 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            fontSize: 28,
            letterSpacing: 4,
            color: '#9ca3af',
            textTransform: 'uppercase',
          }}
        >
          Sodara Stainless
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              fontSize: 84,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: -2,
              maxWidth: 1000,
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 32,
              color: '#d1d5db',
              maxWidth: 1000,
              lineHeight: 1.3,
            }}
          >
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            fontSize: 24,
            color: '#9ca3af',
          }}
        >
          <span>solusidapurrestoran.com</span>
          <span
            style={{
              padding: '8px 20px',
              border: '2px solid #9ca3af',
              borderRadius: 999,
            }}
          >
            SS304 · SS316
          </span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
