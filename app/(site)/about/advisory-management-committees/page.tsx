import { AboutInformationPage } from '../../../../components/AboutInformationPage';

export default function AdvisoryManagementCommitteesPage() {
  return <AboutInformationPage
    slug="about/advisory-management-committees"
    eyebrow="Royal College Union Council"
    title="Advisory & Management Committees"
    intro="Specialist committees that provide guidance, oversight and hands-on support across College life."
    paragraphs={['The RCU maintains sports and non-sports advisory committees that support students, facilities, events and strategic initiatives across the College.']}
    sections={[
      { heading: 'Sports committees', entries: ['Athletics', 'Badminton', 'Baseball', 'Basketball', 'Boxing', 'Chess & Board Games', 'Cricket', 'Football', 'Rifle Shooting', 'Rowing', 'Rugby', 'Sailing', 'Squash', 'Table Tennis', 'Volleyball', 'Weight Lifting & Bodybuilding', 'Wushu'] },
      { heading: 'Academic & student life', entries: ['Academic & Skills Development', 'Cadet Contingent', 'Dance Organising', 'Games Council', 'ICT (Computing)', 'Prefects', 'School Admission'] },
      { heading: 'Stewardship & development', entries: ['Constitutional Affairs & Legal', 'Digital Transformation', 'Finance', 'Infrastructure', 'Loyalty Pledge Management', 'Membership Development & Services', 'Merchandise'] },
      { heading: 'Events & communications', entries: ['EDEX', 'Public Relations & Publicity', 'Royal–Thomian Cricket Match Organising', 'Royal–Thomian Old Boys’ Cricket Match', 'Rugby Matches Organising', 'MAS Sports Arena Board of Management'] },
    ]}
  />;
}
