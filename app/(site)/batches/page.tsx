import { BatchDirectory } from '../../../components/BatchDirectory';
import { getBatches } from '../../../lib/content';

export const metadata = { title: 'Batch Directory | Royal College Union', description: 'Discover Royal College Union batches by year.' };
export const dynamic = 'force-dynamic';

export default async function BatchesPage() {
  return <BatchDirectory batches={await getBatches()} />;
}
