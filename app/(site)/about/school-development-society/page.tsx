import { AboutInformationPage } from '../../../../components/AboutInformationPage';
import { getSchoolDevelopmentSociety } from '../../../../lib/content';

export const dynamic = 'force-dynamic';

export default async function SchoolDevelopmentSocietyPage() {
  const page = await getSchoolDevelopmentSociety();

  return <AboutInformationPage
    eyebrow="Royal College Union"
    title="School Development Society"
    paragraphs={page?.paragraphs}
    sections={page?.sections}
  />;
}
