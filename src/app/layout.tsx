import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Solusi Dapur Restoran',
  description: 'Sodara Stainless — fabrikasi stainless custom, ducting, instalasi gas komersil.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
