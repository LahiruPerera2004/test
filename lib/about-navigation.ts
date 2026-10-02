export type AboutLink = {
  label: string;
  href: string;
  external?: boolean;
};

export type AboutSection = {
  label: string;
  links: readonly AboutLink[];
};

export const aboutSections: readonly AboutSection[] = [
  {
    label: 'Royal College Union',
    links: [
      { label: 'History', href: '/about/history' },
      { label: 'Structure', href: '/about/structure' },
      { label: 'Royal College', href: 'https://royalcollege.lk', external: true },
      { label: 'School Development Society', href: '/about/school-development-society' },
    ],
  },
  {
    label: 'Royal College Union Council',
    links: [
      { label: 'Office Bearers', href: '/about/office-bearers' },
      { label: 'Age Group & Appointed Members', href: '/about/age-group-and-appointed-members' },
      { label: 'Statutory Committees', href: '/about/statutory-committees' },
      { label: 'Advisory & Management Committees', href: '/about/advisory-management-committees' },
    ],
  },
];
