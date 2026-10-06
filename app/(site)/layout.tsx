import type { Metadata } from 'next';
import { DM_Sans, Playfair_Display } from 'next/font/google';
import { headers } from 'next/headers';
import { SiteFooter, SiteHeader } from '../../components/SiteChrome';
import { getNavigationItems } from '../../lib/content';
import '../globals.css';

const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans', display: 'swap' });
const playfairDisplay = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' });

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
      <body className={`${dmSans.variable} ${playfairDisplay.variable}`}>
        <SiteHeader navigationItems={navigationItems} />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}

