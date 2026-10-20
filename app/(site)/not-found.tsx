import type { Metadata } from 'next';
import NotFoundScreen from '../../components/NotFoundScreen';

export const metadata: Metadata = {
  title: 'Page Not Found | Royal College Union',
  description: 'The requested page could not be found.',
};

export default function NotFound() {
  return <NotFoundScreen />;
}
