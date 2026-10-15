import { notFound } from 'next/navigation';
import { OrganisationInformationPage } from '../../../../components/OrganisationInformationPage';
import { organisationSections } from '../../../../lib/organisation-navigation';

type PageData = {
  eyebrow: string;
  title: string;
  intro: string;
  paragraphs?: readonly string[];
  sections?: readonly { heading: string; description?: string; entries: readonly string[] }[];
};

const groupYears = ['1969 and before', '1970', '1972', '1980', '1981', '1982', '1983', '1984', '1985', '1986', '1987', '1988', '1989', '1990', '1991', '1992', '1993', '1994', '1995', '1996', '1997', '1998', '1999', '2000', '2001', '2002', '2003', '2004', '2005', '2006', '2007', '2008', '2009', '2010', '2011', '2012', '2013', '2014', '2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025'];

const pages: Record<(typeof organisationSections)[number], PageData> = {
  orgaco: {
    eyebrow: 'Organisations',
    title: 'ORGACO',
    intro: 'The Old Royalist Groups’, Associations’ and Clubs’ Organizers connects the Royal College Union with affiliated groups, associations and clubs.',
    paragraphs: [
      'ORGACO is the conduit between the RCU and the wider Old Royalist organisation network, creating a shared space for members to work together for Royal College.',
      'Any Old Royalist group, association or club may apply for ORGACO membership.',
    ],
    sections: [
      { heading: 'Vision', entries: ['A connected network of RCU-affiliated groups, associations and clubs supporting and uplifting Royal College in partnership with the College authorities and the RCU.'] },
      { heading: 'Mission / Purpose', entries: ['Build collaboration beyond individual organisational silos, helping members create shared value and work collectively for the best interests of Royal College.'] },
      { heading: 'Objects of ORGACO', description: 'ORGACO adopts the Royal College Union’s constitutional objects, and its members work in accordance with them.', entries: ['Advance the progress and welfare of Royal College.', 'Promote the educational, cultural, recreational, social and economic welfare of its students.', 'Support the welfare of past students and initiatives in education and skills development.', 'Build affiliations and co-operation with alumni associations.'] },
      { heading: 'Membership registration and renewal', description: 'For ORGACO membership registration or renewal, write to orgaco@rcu.lk and the RCU will get in touch.', entries: ['Annual membership fee: Rs. 5,000.'] },
    ],
  },
  'vision-mission': { eyebrow: 'ORGACO', title: 'Vision and Mission', intro: 'Working together across the Old Royalist fraternity for the advancement of Royal College.', sections: [{ heading: 'Vision', entries: ['A union of affiliated member groups, associations and clubs that collaborates toward supporting and uplifting Royal College in close coordination with the College authorities and the RCU.'] }, { heading: 'Mission / Purpose', entries: ['Create synergies beyond the traditional silo approach.', 'Guide, recognise, support, inspire and empower member organisations.', 'Achieve shared objectives in the best interest of Royal College.'] }] },
  'executive-committee': { eyebrow: 'ORGACO', title: 'Executive Committee of ORGACO for 2024/25', intro: 'The executive team published for the 2024/25 ORGACO term.', sections: [{ heading: 'Office bearers', entries: ['Deputy Chairman — Mr Manju Ariyaratne', 'Secretary — Mr Pasan Wanigasekara', 'Treasurer — Mr Dilshan de Silva'] }, { heading: 'Committee', entries: ['Mr Lakshika Attygalle', 'Mr Mahesh Ariyagama', 'Mr Waruna Haegoda', 'Mr Deshan Hettiwatte', 'Mr Mohammed Riyad Yusoof Riffai'] }] },
  objectives: { eyebrow: 'ORGACO', title: 'Objectives', intro: 'ORGACO and its members support the Royal College Union’s constitutional objects.', sections: [{ heading: 'The RCU objects include', entries: ['Advance the progress and welfare of Royal College.', 'Maintain the interest of members in Royal College.', 'Promote students’ educational, cultural, recreational, social and economic welfare.', 'Advance the economic and general welfare of past students.', 'Promote educational and skills-development causes of national benefit.', 'Build affiliations with other alumni associations for co-operation and networking.'] }] },
  groups: { eyebrow: 'ORGACO Members', title: 'Groups', intro: 'Royalist year groups affiliated with ORGACO.', paragraphs: ['Browse the groups represented in the original RCU Organisations navigation.'], sections: [{ heading: '1969 and before', entries: ['1969'] }, { heading: '1970s', entries: ['1970', '1972'] }, { heading: '1980s', entries: groupYears.slice(3, 13) }, { heading: '1990s', entries: groupYears.slice(13, 23) }, { heading: '2000s', entries: groupYears.slice(23, 33) }, { heading: '2010s', entries: groupYears.slice(33, 43) }, { heading: '2020s', entries: groupYears.slice(43) }] },
  associations: { eyebrow: 'ORGACO Members', title: 'Associations', intro: 'Associations of Old Royalists affiliated with ORGACO.', paragraphs: ['ORGACO connects affiliated associations with the RCU, helping them collaborate on activities that benefit Royal College and its students.'] },
  clubs: { eyebrow: 'ORGACO Members', title: 'Clubs', intro: 'Clubs of Old Royalists affiliated with ORGACO.', paragraphs: ['Affiliated clubs are part of the broader ORGACO network, contributing to the College community through shared programmes and service.'] },
  'infrastructure-development': { eyebrow: 'ORGACO Projects', title: 'Infrastructure Development', intro: 'Projects that strengthen the facilities and long-term capacity of Royal College.', paragraphs: ['ORGACO member organisations collaborate with the RCU and College authorities on infrastructure projects that support learning, sport and student life.'] },
  'service-based-projects': { eyebrow: 'ORGACO Projects', title: 'Service-based Projects', intro: 'Practical service initiatives led by Royalist organisations.', paragraphs: ['Service-based projects bring groups, associations and clubs together to respond to needs within the College community.'] },
  'social-service': { eyebrow: 'ORGACO Projects', title: 'Social Service', intro: 'Collective initiatives that extend the Royal College community’s service beyond campus.', paragraphs: ['ORGACO encourages member organisations to work together on social-service programmes with meaningful benefit to students and the wider community.'] },
  'jrj-sports-complex': { eyebrow: 'Organisations', title: 'JRJ Sports Complex', intro: 'A Royal College Union-supported sporting facility.', sections: [{ heading: 'Board of Management', entries: ['Chairman — Roshan Adam', 'Secretary — Daminda Siriwardena', 'Treasurer — Hasitha Hewage'] }, { heading: 'Committee', entries: ['Ashan De Silva', 'Sethpriya Dissanayake', 'Imthiaz Meezan', 'Akmal Sathuk', 'Thushan Perera', 'Azfar Nazeer'] }] },
};

export function generateStaticParams() {
  return organisationSections.map((section) => ({ section }));
}

export default async function OrganisationPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!organisationSections.includes(section as (typeof organisationSections)[number])) notFound();
  const page = pages[section as (typeof organisationSections)[number]];
  return <OrganisationInformationPage {...page} />;
}
