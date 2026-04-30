import type { Metadata } from 'next';
import { Sora, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const sora = Sora({
  subsets: ['latin'],
  display: 'swap',
  variable: '--next-font-sora'
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
  variable: '--next-font-mono'
});

export const metadata: Metadata = {
  title: 'Solusi Dapur Restoran',
  description: 'Sodara Stainless — fabrikasi stainless custom, ducting, instalasi gas komersil.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${sora.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
