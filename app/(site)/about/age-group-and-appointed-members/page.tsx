import { AboutInformationPage } from '../../../../components/AboutInformationPage';
import { getCouncilPage } from '../../../../lib/content';

export const dynamic = 'force-dynamic';

export default async function AgeGroupAndAppointedMembersPage() {
  const page = await getCouncilPage('age-group-and-appointed-members');

  return <AboutInformationPage
    eyebrow="Royal College Union Council"
    title="Age Group & Appointed Members"
    paragraphs={page?.paragraphs}
    sections={page?.sections}
  />;
}
