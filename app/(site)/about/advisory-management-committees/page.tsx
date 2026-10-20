import { AboutInformationPage } from '../../../../components/AboutInformationPage';
import { getCouncilPage } from '../../../../lib/content';

export const dynamic = 'force-dynamic';

export default async function AdvisoryManagementCommitteesPage() {
  const page = await getCouncilPage('advisory-management-committees');

  return <AboutInformationPage
    eyebrow="Royal College Union Council"
    title="Advisory & Management Committees"
    paragraphs={page?.paragraphs}
    sections={page?.sections}
  />;
}
