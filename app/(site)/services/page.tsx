import { CmsOffersPage } from '../../../components/CmsPages';
import { getOffers } from '../../../lib/content';

export const dynamic = 'force-dynamic';

export default async function ServicesContent() {
  const offers = await getOffers();
  return <CmsOffersPage offers={offers} />;
}

