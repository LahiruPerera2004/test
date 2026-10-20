import type { Metadata } from 'next';
import { Encode_Sans, Poppins } from 'next/font/google';
import NotFoundScreen from '../components/NotFoundScreen';
import './globals.css';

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
  title: 'Page Not Found | Royal College Union',
  description: 'The requested page could not be found.',
};

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className={`${poppins.variable} ${encodeSans.variable} not-found-standalone`}>
        <a className="not-found-skip" href="#main-content">Skip to content</a>
        <NotFoundScreen />
      </body>
    </html>
  );
}
