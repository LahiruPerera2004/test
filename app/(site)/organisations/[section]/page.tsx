import { notFound } from "next/navigation";
import { OrganisationInformationPage } from "../../../../components/OrganisationInformationPage";
import { organisationSections } from "../../../../lib/organisation-navigation";

type PageData = {
  eyebrow: string;
  title: string;
  intro: string;
  paragraphs?: readonly string[];
  sections?: readonly {
    heading: string;
    description?: string;
    entries: readonly string[];
  }[];
};

const pages: Record<(typeof organisationSections)[number], PageData> = {
  orgaco: {
    eyebrow: "Organisations",
    title: "ORGACO",
    intro:
      "The Old Royalist Groups’, Associations’ and Clubs’ Organizers connects the Royal College Union with affiliated groups, associations and clubs.",
    paragraphs: [
      "ORGACO is the conduit between the RCU and the wider Old Royalist organisation network, creating a shared space for members to work together for Royal College.",
      "Any Old Royalist group, association or club may apply for ORGACO membership.",
    ],
    sections: [
      {
        heading: "Vision",
        entries: [
          "A connected network of RCU-affiliated groups, associations and clubs supporting and uplifting Royal College in partnership with the College authorities and the RCU.",
        ],
      },
      {
        heading: "Mission / Purpose",
        entries: [
          "Build collaboration beyond individual organisational silos, helping members create shared value and work collectively for the best interests of Royal College.",
        ],
      },
      {
        heading: "Objects of ORGACO",
        description:
          "ORGACO adopts the Royal College Union’s constitutional objects, and its members work in accordance with them.",
        entries: [
          "Advance the progress and welfare of Royal College.",
          "Promote the educational, cultural, recreational, social and economic welfare of its students.",
          "Support the welfare of past students and initiatives in education and skills development.",
          "Build affiliations and co-operation with alumni associations.",
        ],
      },
      {
        heading: "Membership registration and renewal",
        description:
          "For ORGACO membership registration or renewal, write to orgaco@rcu.lk and the RCU will get in touch.",
        entries: ["Annual membership fee: Rs. 5,000."],
      },
    ],
  },
  "vision-mission": {
    eyebrow: "ORGACO",
    title: "Vision and Mission",
    intro:
      "Working together across the Old Royalist fraternity for the advancement of Royal College.",
    sections: [
      {
        heading: "Vision",
        entries: [
          "A union of affiliated member groups, associations and clubs that collaborates toward supporting and uplifting Royal College in close coordination with the College authorities and the RCU.",
        ],
      },
      {
        heading: "Mission / Purpose",
        entries: [
          "Create synergies beyond the traditional silo approach.",
          "Guide, recognise, support, inspire and empower member organisations.",
          "Achieve shared objectives in the best interest of Royal College.",
        ],
      },
    ],
  },
  "executive-committee": {
    eyebrow: "ORGACO",
    title: "Executive Committee of ORGACO for 2024/25",
    intro: "The executive team published for the 2024/25 ORGACO term.",
    sections: [
      {
        heading: "Office bearers",
        entries: [
          "Deputy Chairman — Mr Manju Ariyaratne",
          "Secretary — Mr Pasan Wanigasekara",
          "Treasurer — Mr Dilshan de Silva",
        ],
      },
      {
        heading: "Committee",
        entries: [
          "Mr Lakshika Attygalle",
          "Mr Mahesh Ariyagama",
          "Mr Waruna Haegoda",
          "Mr Deshan Hettiwatte",
          "Mr Mohammed Riyad Yusoof Riffai",
        ],
      },
    ],
  },
  objectives: {
    eyebrow: "ORGACO",
    title: "Objectives",
    intro:
      "ORGACO and its members support the Royal College Union’s constitutional objects.",
    sections: [
      {
        heading: "The RCU objects include",
        entries: [
          "Advance the progress and welfare of Royal College.",
          "Maintain the interest of members in Royal College.",
          "Promote students’ educational, cultural, recreational, social and economic welfare.",
          "Advance the economic and general welfare of past students.",
          "Promote educational and skills-development causes of national benefit.",
          "Build affiliations with other alumni associations for co-operation and networking.",
        ],
      },
    ],
  },
  "jrj-sports-complex": {
    eyebrow: "Organisations",
    title: "JRJ Sports Complex",
    intro: "A Royal College Union-supported sporting facility.",
    sections: [
      {
        heading: "Board of Management",
        entries: [
          "Chairman — Roshan Adam",
          "Secretary — Daminda Siriwardena",
          "Treasurer — Hasitha Hewage",
        ],
      },
      {
        heading: "Committee",
        entries: [
          "Ashan De Silva",
          "Sethpriya Dissanayake",
          "Imthiaz Meezan",
          "Akmal Sathuk",
          "Thushan Perera",
          "Azfar Nazeer",
        ],
      },
    ],
  },
};

export function generateStaticParams() {
  return organisationSections.map((section) => ({ section }));
}

export default async function OrganisationPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (
    !organisationSections.includes(
      section as (typeof organisationSections)[number],
    )
  )
    notFound();
  const page = pages[section as (typeof organisationSections)[number]];
  return <OrganisationInformationPage {...page} />;
}
