import { AboutInformationPage } from '../../../../components/AboutInformationPage';

export default function SchoolDevelopmentSocietyPage() {
  return <AboutInformationPage
    slug="about/school-development-society"
    eyebrow="Royal College Union"
    title="School Development Society"
    intro="The School Development Society brings together College, parent and RCU representatives in service of Royal College."
    paragraphs={['The listed committee is for 2023/2024, as published by the Royal College Union.']}
    sections={[
      { heading: 'Office bearers', entries: ['Principal / President — Mr Thilak Waththuhewa', 'Secretary — Mr B. S. Bimalka', 'Treasurer — Mr Sudath Amarathunga'] },
      { heading: 'Royal College Union representatives', entries: ['Mr Mahen Perera', 'Mr Manju Ariyaratne', 'Royal College Union Council'] },
      { heading: 'Staff members', entries: ['Mr M. V. S. Gunathilaka', 'Mr Dilan Nishantha', 'Mrs Hashika Perumbuli', 'Mr Jayantha Gunasekera', 'Mrs Easwary Nanthakuma', 'Mr Prabath Gallage'] },
      { heading: 'Parent members', entries: ['Mr Ruwan Ranathunga', 'Dr Priyantha Gunasekara', 'Mr Hemaka Weerakkody', 'Ms Aparna Samanmalee', 'Mr J. Vethanayagam', 'Mr Nelum Weragoda', 'Mr Indika Premaratne'] },
    ]}
  />;
}
