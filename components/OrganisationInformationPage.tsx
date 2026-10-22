import Link from "next/link";
import {
  organisationLinks,
  orgacoSections,
} from "../lib/organisation-navigation";
import ActionIcon from "./ActionIcon";
import PageHeroBackground from "./PageHeroBackground";

type InformationSection = {
  heading: string;
  description?: string;
  entries: readonly string[];
};

type OrganisationInformationPageProps = {
  eyebrow: string;
  title: string;
  paragraphs?: readonly string[];
  sections?: readonly InformationSection[];
};

function OrganisationLinks() {
  return (
    <aside className="information-page-links h-fit rounded-[var(--radius-card)] bg-[#f5f7fa] p-7">
      <p className="section-label">Explore Organisations</p>
      <nav
        className="mt-4 space-y-5 md:max-lg:grid md:max-lg:grid-cols-3 md:max-lg:gap-7 md:max-lg:space-y-0"
        aria-label="Organisation pages"
      >
        {orgacoSections.map((section) => (
          <div key={section.label}>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#062e67]">
              {section.label === "About Us" ? "ORGACO" : section.label}
            </p>
            <div className="mt-2 space-y-2">
              {section.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block text-sm text-slate-600 hover:text-[#062e67]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#062e67]">
            Facilities & clubs
          </p>
          <div className="mt-2 space-y-2">
            {organisationLinks.slice(1).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noreferrer" : undefined}
                className="block text-sm text-slate-600 hover:text-[#062e67]"
              >
                {link.label}
                {link.external && (
                  <>
                    {" "}
                    <ActionIcon name="external-link" />
                  </>
                )}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </aside>
  );
}

export function OrganisationInformationPage({
  eyebrow,
  title,
  paragraphs = [],
  sections = [],
}: OrganisationInformationPageProps) {
  return (
    <main>
      <section className="page-hero py-24 text-white md:py-32">
        <PageHeroBackground />
        <div className="max-w-7xl mx-auto px-5">
          <p className="section-label text-[#e5c24a]">{eyebrow}</p>
          <h1 className="text-4xl md:text-6xl mt-3 max-w-4xl">{title}</h1>
        </div>
      </section>
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-5 grid lg:grid-cols-[minmax(0,1fr)_280px] gap-12">
          <div>
            {paragraphs.length > 0 && (
              <div className="space-y-5 text-slate-600 leading-8 text-[1.02rem]">
                {paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            )}
            {sections.length > 0 && (
              <div className="mt-10 grid items-start gap-5 md:grid-cols-2">
                {sections.map((section) => (
                  <section
                    key={section.heading}
                    className="border border-slate-200 bg-white p-6"
                  >
                    <h2 className="text-2xl text-[#062e67]">
                      {section.heading}
                    </h2>
                    {section.description && (
                      <p className="mt-3 text-sm leading-6 text-slate-600">
                        {section.description}
                      </p>
                    )}
                    <ul className="mt-5 space-y-2 text-sm leading-6 text-slate-600">
                      {section.entries.map((entry) => (
                        <li
                          key={entry}
                          className="border-t border-slate-100 pt-2 first:border-0 first:pt-0"
                        >
                          {entry}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )}
          </div>
          <OrganisationLinks />
        </div>
      </section>
    </main>
  );
}
