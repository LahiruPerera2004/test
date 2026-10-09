import type { Metadata } from 'next';
import { Manrope } from 'next/font/google';
import { headers } from 'next/headers';
import { SiteFooter, SiteHeader } from '../../components/SiteChrome';
import { getNavigationItems } from '../../lib/content';
import '../globals.css';

const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' });

export const metadata: Metadata = {
  title: 'Royal College Union | Colombo',
  description: 'The Official Alumni Association of the past pupils of Royal College.',
};

const themeBootstrap = `(() => { try { const theme = localStorage.getItem('royal-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); document.documentElement.dataset.theme = theme; } catch {} })();`;

export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [navigationItems, requestHeaders] = await Promise.all([getNavigationItems(), headers()]);
  const nonce = requestHeaders.get('x-nonce') || undefined;
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeBootstrap }} /></head>
      <body className={manrope.variable}>
        <SiteHeader navigationItems={navigationItems} />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}

