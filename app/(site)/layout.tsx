import type { Metadata } from 'next';
import { Encode_Sans, Poppins } from 'next/font/google';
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
  metadataBase: new URL(process.env.PAYLOAD_PUBLIC_SERVER_URL || 'https://rcu.lk'),
  openGraph: { type: 'website', siteName: 'Royal College Union', title: 'Royal College Union | Colombo', description: 'The Official Alumni Association of the past pupils of Royal College.' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${poppins.variable} ${encodeSans.variable}`}>
        <SiteHeader />
        <SmoothScroll>{children}</SmoothScroll>
        <SiteFooter />
      </body>
    </html>
  );
}

