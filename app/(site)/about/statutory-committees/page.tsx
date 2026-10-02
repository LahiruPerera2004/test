import { AboutInformationPage } from '../../../../components/AboutInformationPage';

export default function StatutoryCommitteesPage() {
  return <AboutInformationPage
    slug="about/statutory-committees"
    eyebrow="Royal College Union Council"
    title="Statutory Committees"
    intro="The statutory boards and committees that manage RCU facilities, services and affiliated activities."
    sections={[
      { heading: 'Swimming Pool Board', entries: ['Chairman — Buddhika Madihahewa', 'Secretary — Yasantha Athukorale', 'Treasurer — Asanka Dissanayake'] },
      { heading: 'J. R. Jayawardene Sports Complex Board', entries: ['Chairman — Roshan Adam', 'Secretary — Daminda Siriwardena', 'Treasurer — Hasitha Hewage'] },
      { heading: 'Royal College Sports Complex Board', entries: ['Chairman — Saliya Wijesekera', 'Secretary — Kushantha Perera', 'Treasurer — Shehan Ratnatunga'] },
      { heading: 'Hostel Advisory & Management Board', entries: ['Chairman — Anuradha Kiralawella', 'Secretary — Indrajith Komasaru', 'Treasurer — Viraj Lakmal Jayawardene'] },
      { heading: 'ORGACO Committee', entries: ['Deputy Chairman — Mithila Mendis', 'Secretary — Ranga Wijesinghe', 'Assistant Secretary — Dehan Vithana', 'Treasurer — Kanil Chandrasekera'] },
      { heading: 'RCU Tennis Club', entries: ['Chairman — Somanath Fernando', 'Secretary — Dilum Gunasekara', 'Treasurer — Mihindu Samarasinghe', 'Club Captain — Anujon Yogendran'] },
      { heading: 'RCU Aquatic Club', entries: ['Chairman — Chandu Haputhanthy', 'Secretary — Ulfath Uwais', 'Treasurer — Keshana Neminda Vijaya Wimalagoonaratne', 'Recorder — Riza Ghany'] },
      { heading: 'RCU Archives', entries: ['Chairman — Mayuran Subramanium', 'Secretary — Pubudu Ruhunage', 'Treasurer — Tharanga Weeravikum'] },
      { heading: 'Career Guidance, Counselling & Skills Development Centre', entries: ['Chairman — Gayantha Weerakoon', 'Secretary — Thejaka Perera', 'Treasurer — Deshan Hettiwatta'] },
    ]}
  />;
}
