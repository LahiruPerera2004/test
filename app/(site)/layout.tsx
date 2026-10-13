import type { Metadata } from 'next';
import { Encode_Sans, Poppins } from 'next/font/google';
import { headers } from 'next/headers';
import { SiteFooter, SiteHeader } from '../../components/SiteChrome';
import SmoothScroll from '../../components/SmoothScroll';
import '../globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
});
const encodeSans = Encode_Sans({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-encode-sans',
  display: 'swap',
});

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
      <body className={`${poppins.variable} ${encodeSans.variable}`}>
        <SiteHeader />
        <SmoothScroll>{children}</SmoothScroll>
        <SiteFooter />
      </body>
    </html>
  );
}

