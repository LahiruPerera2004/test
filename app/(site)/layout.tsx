import type { Metadata } from 'next';
import { Manrope, Source_Serif_4 } from 'next/font/google';
import { headers } from 'next/headers';
import { SiteFooter, SiteHeader } from '../../components/SiteChrome';
import SmoothScroll from '../../components/SmoothScroll';
import '../globals.css';

const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' });
const sourceSerif = Source_Serif_4({ subsets: ['latin'], weight: 'variable', variable: '--font-source-serif', display: 'swap' });

export const metadata: Metadata = {
  title: 'Royal College Union | Colombo',
  description: 'The Official Alumni Association of the past pupils of Royal College.',
};

const themeBootstrap = `(() => { try { const theme = localStorage.getItem('royal-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dataset.theme = theme; } catch {} })();`;

export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const requestHeaders = await headers();
  const nonce = requestHeaders.get('x-nonce') || undefined;
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeBootstrap }} /></head>
      <body className={`${manrope.variable} ${sourceSerif.variable}`}>
        <SiteHeader />
        <SmoothScroll>{children}</SmoothScroll>
        <SiteFooter />
      </body>
    </html>
  );
}

