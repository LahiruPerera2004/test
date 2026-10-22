import { getEmagazines } from "../../../lib/content";
import ActionIcon from "../../../components/ActionIcon";
import PageHeroBackground from "../../../components/PageHeroBackground";

export const metadata = {
  title: "SERVE eMagazine | Royal College Union",
  description: "Read every edition of the RCU and ORGACO SERVE eMagazine.",
};
export const dynamic = "force-dynamic";

export default async function PublicationsPage() {
  const editions = await getEmagazines();
  return (
    <main>
      <section className="page-hero py-24 text-white md:py-32">
        <PageHeroBackground />
        <div className="mx-auto max-w-7xl px-5">
          <p className="section-label text-[#e5c24a]">Explore</p>
          <h1 className="mt-3 text-5xl md:text-6xl">SERVE eMagazine</h1>
        </div>
      </section>
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-5">
          {editions.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {editions.map((edition) => (
                <a
                  key={edition._id}
                  href={edition.readingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-1 hover:border-[#e5b634] hover:shadow-lg"
                >
                  {edition.coverImage && (
                    <img
                      src={edition.coverImage}
                      alt={`${edition.title} cover`}
                      className="aspect-[4/5] w-full rounded-xl object-cover"
                    />
                  )}
                  <p className="section-label mt-4">
                    {new Intl.DateTimeFormat("en-GB", {
                      month: "long",
                      year: "numeric",
                    }).format(new Date(edition.issueDate))}
                  </p>
                  <h2 className="mt-2 text-xl text-[#062e67]">
                    {edition.title}
                  </h2>
                  <span className="mt-4 inline-block text-sm font-bold text-[#062e67]">
                    Read issue <ActionIcon name="external-link" />
                  </span>
                </a>
              ))}
            </div>
          ) : (
            <p className="text-slate-600">
              SERVE editions will appear here when published by the RCU
              editorial team.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
