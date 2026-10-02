import { AboutInformationPage } from '../../../../components/AboutInformationPage';

export default function HistoryPage() {
  return <AboutInformationPage
    slug="about/history"
    eyebrow="Royal College Union"
    title="History"
    intro="The Royal College Union is the official alumni association of the past pupils of Royal College, established in 1891."
    paragraphs={[
      'The Union has played a significant role in making Royal College what it is today. As past pupils, guardians, parents, friends and siblings, generations of Royalists have helped nurture the College as a leading institution in Sri Lankan primary and secondary education.',
      'The dedication, devotion and commitment of the alumni reflect their affection for Mother Royal. The RCU continues to turn that enduring bond into practical support for students, staff and the wider College community.',
      'Distinguished by the scale of its contribution to the school, the RCU strives to be exemplary among past-pupil fraternities while creating opportunities for Royalists to serve together.',
    ]}
  />;
}
