import { AboutInformationPage } from '../../../../components/AboutInformationPage';

export default function AgeGroupAndAppointedMembersPage() {
  return <AboutInformationPage
    slug="about/age-group-and-appointed-members"
    eyebrow="Royal College Union Council"
    title="Age Group & Appointed Members"
    intro="Council representation across generations, with members appointed under the RCU Constitution."
    paragraphs={['The Council brings together Royalists of different ages and backgrounds. Age-group representation ensures that the perspectives of younger and senior members contribute to the Union’s work.']}
    sections={[
      { heading: 'Under 25', entries: ['Heshan Balasuriya', 'Binara Batuwanthudawe', 'Kavindu Madarasinghe', 'Kaif Sally', 'Nishane Silva', 'Abdullah Thahir'] },
      { heading: '25 to 35', entries: ['Chamara Samarakoon', 'Praveen Samarakone', 'Isira Abeykoon', 'Riham Sadiq', 'Thushan Deshapriya', 'Panduka Karandana', 'Vishan Weerasinghe'] },
      { heading: '35 to 45', entries: ['Zulker Hamid', 'Thilanka Bandara', 'Dulantha Balasooriya', 'Tivanka Ekaratne', 'Suhan Dharmasuriya', 'Andrew Perera'] },
      { heading: '45 to 55', entries: ['Nethru Nanayakkara', 'Dr Mahendra Rajapaksha', 'Kanishka Herath', 'Dr Vindika Dias', 'Sampath Jayasundara', 'Dinesh Gonagala'] },
      { heading: 'Over 55', entries: ['Admiral Thisara Samarasinghe', 'General Jagath Jayasuriya', 'Ravi Widyalankara', 'Amjad Ameen', 'Prof. Shemal Fernando', 'Satyajit Seneviratne'] },
      { heading: 'Appointed members', description: 'Appointed under Article 10.1.6 of the RCU Constitution.', entries: ['Thusitha Cooray', 'Tharaka Dadagamuwa', 'Sachiru Dayananda', 'Dilruk De Silva', 'Harin De Silva', 'Rifdy Fhamy', 'Prof. Chandana Gamage', 'Rehan Gunasekera', 'Dr Kasun Hemachandra', 'Asita Tennakoon'] },
    ]}
  />;
}
