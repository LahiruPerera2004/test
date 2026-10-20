import { AboutInformationPage } from '../../../../components/AboutInformationPage';
import { getCouncilPage } from '../../../../lib/content';

export const dynamic = 'force-dynamic';

export default async function StatutoryCommitteesPage() {
  const page = await getCouncilPage('statutory-committees');

  return <AboutInformationPage
    eyebrow="Royal College Union Council"
    title="Statutory Committees"
    paragraphs={page?.paragraphs}
    sections={page?.sections}
  />;
}
