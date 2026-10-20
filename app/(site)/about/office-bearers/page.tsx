import { AboutInformationPage } from '../../../../components/AboutInformationPage';
import { getCouncilPage } from '../../../../lib/content';

export const dynamic = 'force-dynamic';

export default async function OfficeBearersPage() {
  const page = await getCouncilPage('office-bearers');

  return <AboutInformationPage
    eyebrow="Royal College Union Council"
    title="Office Bearers"
    paragraphs={page?.paragraphs}
    sections={page?.sections}
  />;
}
