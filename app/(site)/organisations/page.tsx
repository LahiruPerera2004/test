import Link from "next/link";
import {
  organisationLinks,
  orgacoSections,
} from "../../../lib/organisation-navigation";
import ActionIcon from "../../../components/ActionIcon";
import PageHeroBackground from "../../../components/PageHeroBackground";

// Public website route.

export default function OrganisationsOverviewPage() {
  return (
    <main>
      <section className="page-hero py-24 text-white md:py-32">
        <PageHeroBackground />
        <div className="max-w-7xl mx-auto px-5">
          <p className="section-label text-[#e5c24a]">Royal College Union</p>
          <h1 className="text-5xl md:text-6xl mt-3">Organisations</h1>
        </div>
      </section>
      <section className="bg-[#f5f7fa] py-20">
        <div className="max-w-7xl mx-auto px-5">
          <p className="section-label">Explore organisations</p>
          <h2 className="text-4xl mt-3">Every part of the RCU network.</h2>
          <p className="max-w-2xl mt-4 leading-7 text-slate-600">
            Explore ORGACO, the RCU community, and facilities that support the
            Royal College network.
          </p>
          <div className="mt-10 grid lg:grid-cols-[1.35fr_.85fr] gap-6">
            <article className="bg-white p-7 border border-slate-100">
              <h3 className="text-2xl text-[#062e67]">ORGACO</h3>
              <Link
                href="/organisations/orgaco"
                className="mt-2 inline-block text-sm font-bold text-[#b58b18]"
              >
                About ORGACO <ActionIcon name="arrow-right" />
              </Link>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {orgacoSections.map((section) => (
                  <div key={section.label}>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#062e67]">
                      {section.label}
                    </p>
                    <div className="mt-3 space-y-2">
                      {(section.label === "About Us"
                        ? section.links.slice(1)
                        : section.links
                      ).map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="block text-sm text-slate-600 hover:text-[#062e67]"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </article>
            <article className="bg-white p-7 border border-slate-100">
              <h3 className="text-2xl text-[#062e67]">
                Facilities &amp; clubs
              </h3>
              <div className="mt-5 space-y-3">
                {organisationLinks.slice(1).map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noreferrer" : undefined}
                    className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm font-bold text-[#062e67] hover:text-[#b58b18]"
                  >
                    {item.label}
                    <ActionIcon
                      name={item.external ? "external-link" : "arrow-right"}
                    />
                  </Link>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>
      <section className="py-20 bg-[#f5f7fa]">
        <div className="max-w-7xl mx-auto px-5">
          <p className="section-label">Our work</p>
          <div className="grid md:grid-cols-3 gap-7 mt-6">
            <Link
              href="/projects#infrastructure"
              className="group block focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#b58b18]"
            >
              <img
                className="h-56 w-full object-cover"
                src="https://i0.wp.com/rcu.lk/wp-content/uploads/2026/08/1-scaled.jpg?fit=1920%2C2560&ssl=1"
                alt="RCU infrastructure development"
              />
              <h3 className="text-xl mt-4 transition group-hover:text-[#b58b18]">
                Infrastructure development
              </h3>
            </Link>
            <Link
              href="/projects#service"
              className="group block focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#b58b18]"
            >
              <img
                className="h-56 w-full object-cover"
                src="https://i0.wp.com/rcu.lk/wp-content/uploads/2026/07/750553758_1039009195171225_9160568041687835644_n.jpg?fit=851%2C1363&ssl=1"
                alt="RCU service-based project"
              />
              <h3 className="text-xl mt-4 transition group-hover:text-[#b58b18]">
                Service-based projects
              </h3>
            </Link>
            <Link
              href="/projects#social"
              className="group block focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#b58b18]"
            >
              <img
                className="h-56 w-full object-cover"
                src="https://i0.wp.com/rcu.lk/wp-content/uploads/2026/06/6a3a03bd-4fb8-4cb5-9702-f9b115fc8c18.jpeg?fit=1280%2C853&ssl=1"
                alt="RCU social service"
              />
              <h3 className="text-xl mt-4 transition group-hover:text-[#b58b18]">
                Social service
              </h3>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
