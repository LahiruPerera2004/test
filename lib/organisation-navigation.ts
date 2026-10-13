export type OrganisationLink = {
  label: string;
  href: string;
  external?: boolean;
};

export const orgacoSections: readonly { label: string; links: readonly OrganisationLink[] }[] = [
  {
    label: 'About Us',
    links: [
      { label: 'ORGACO Overview', href: '/organisations/orgaco' },
      { label: 'Vision and Mission', href: '/organisations/vision-mission' },
      { label: 'Executive Committee of ORGACO for 2024/25', href: '/organisations/executive-committee' },
      { label: 'Objectives', href: '/organisations/objectives' },
    ],
  },
  {
    label: 'Members',
    links: [
      { label: 'Groups', href: '/organisations/groups' },
      { label: 'Associations', href: '/organisations/associations' },
      { label: 'Clubs', href: '/organisations/clubs' },
    ],
  },
  {
    label: 'Projects',
    links: [
      { label: 'Infrastructure Development', href: '/organisations/infrastructure-development' },
      { label: 'Service based', href: '/organisations/service-based-projects' },
      { label: 'Social Service', href: '/organisations/social-service' },
    ],
  },
];

export const organisationLinks: readonly OrganisationLink[] = [
  { label: 'ORGACO', href: '/organisations/orgaco' },
  { label: 'RC Swimming Pool', href: 'https://royalcollege.lk/locations/swimming-pool/', external: true },
  { label: 'JRJ Sports Complex', href: '/organisations/jrj-sports-complex' },
  { label: 'RC Sports Complex', href: 'https://rcsc.lk/', external: true },
  { label: 'RC Hostel', href: 'https://royalcollege.lk/the-hostel/', external: true },
  { label: 'RCU Tennis Club', href: 'https://www.roco-tennis.com/', external: true },
];

export const organisationSections = [
  'orgaco', 'vision-mission', 'executive-committee', 'objectives', 'groups', 'associations', 'clubs',
  'infrastructure-development', 'service-based-projects', 'social-service', 'jrj-sports-complex',
] as const;
