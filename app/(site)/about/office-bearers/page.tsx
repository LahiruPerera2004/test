import { AboutInformationPage } from '../../../../components/AboutInformationPage';

export default function OfficeBearersPage() {
  return <AboutInformationPage
    slug="about/office-bearers"
    eyebrow="Royal College Union Council"
    title="Office Bearers"
    intro="The elected office bearers, senior leadership and trustees of the Royal College Union."
    paragraphs={['The following appointments were confirmed at the 2025 Royal College Union Annual General Meeting for the 2025/26 year.']}
    sections={[
      { heading: 'Main office bearers', entries: ['President (Ex-officio) — Athula Wijewardene, Principal of Royal College', 'Secretary — Aruna Samarajewa', 'Assistant Secretary — Pasan Wanigasekera', 'Treasurer — Maduranga Kulathilake', 'Assistant Treasurer — Muthusamy Ananthevel', 'Recorder — M. L. Fernando', 'Assistant Recorder — Buvindra Ilangage'] },
      { heading: 'Trust administration', entries: ['Secretary to the RCU Trust — Mahesh Nanayakkara', 'Assistant Secretary to the RCU Trust — Kushan De Silva'] },
      { heading: 'Vice Presidents', entries: ['Nimal Dias Jayasinghe', 'Asoka Jayasinghe', 'Capt. Ajith Peiris', 'Mahen Perera', 'Abhaya Amaradasa', 'R. J. De Silva', 'Ranjan Madugalle', 'Ajita Pasquel', 'Prasanna Lenaduwa', 'Kamal Abeysinghe', 'Ravi Widyalankara', 'R. Udayakumar'] },
      { heading: 'RCU Trustees', entries: ['Manju Ariyaratne', 'Sriyan Cooray', 'President’s Counsel Sanjeewa Jayawardene', 'Ashroff Omar', 'Athula Munasinghe', 'Lalith Cooray', 'Chandana Aluthgama', 'Mahinda Galagedara', 'Mahesh Amalean', 'Damith Pallewatta'] },
    ]}
  />;
}
