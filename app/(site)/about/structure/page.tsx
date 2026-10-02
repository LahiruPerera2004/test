import { AboutInformationPage } from '../../../../components/AboutInformationPage';

export default function StructurePage() {
  return <AboutInformationPage
    slug="about/structure"
    eyebrow="Royal College Union"
    title="Structure"
    intro="A modern alumni association, built to support Royal College with clear stewardship and sustained service."
    paragraphs={[
      'The RCU is headed by the Principal of Royal College, who serves as its ex officio President. The Secretary leads the Union’s day-to-day administration, supported by the elected office bearers and Council.',
      'The Council comprises 288 members. The Union also has Emeritus Vice Presidents, Vice Presidents appointed with the concurrence of the Council, and ten Trustees selected for their distinction and experience in finance and public or private-sector service.',
      'The RCU Trust and Finance Committee administer the Union’s funds and endowments. The Finance Committee reviews proposals, fundraising projects and expenditure so that funds are used for their intended purpose.',
      'Through its statutory, advisory and management committees, the RCU supports student welfare, scholarships, skills development, sport, infrastructure and income-generating initiatives for the College.',
    ]}
    sections={[
      { heading: 'Leadership', entries: ['Principal — ex officio President', 'Secretary — chief executive of the Union', 'Nine elected main office bearers', 'Council of 288 members'] },
      { heading: 'Stewardship', entries: ['Royal College Union Trust', 'Finance Committee', 'Ten Trustees', 'Audited project reporting'] },
      { heading: 'Committees', entries: ['Nine statutory committees', 'Advisory & Management Committees', 'Project-specific ad-hoc committees', 'College and student support programmes'] },
      { heading: 'Service', entries: ['Scholarships and Loyalty Pledge', 'Sports and co-curricular activity', 'Infrastructure and facilities', 'Career guidance and skills development'] },
    ]}
  />;
}
