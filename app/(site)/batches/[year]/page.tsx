import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getBatch, getProjects } from "../../../../lib/content";
import PageHeroBackground from "../../../../components/PageHeroBackground";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ year: string }>;
}): Promise<Metadata> {
  const { year } = await params;
  const batch = await getBatch(Number(year));
  return batch
    ? {
        title: `${batch.displayName} | Royal College Union`,
        description:
          batch.introduction ||
          `Projects and contacts for the Royal College Union ${batch.displayName}.`,
        alternates: { canonical: `/batches/${batch.year}` },
      }
    : {};
}

export default async function BatchPage({
  params,
}: {
  params: Promise<{ year: string }>;
}) {
  const { year } = await params;
  const batch = await getBatch(Number(year));
  if (!batch) notFound();
  const projects = await getProjects({ batch: batch._id });
  return (
    <main>
      <section
        className="page-hero py-24 text-white md:py-32"
        style={
          batch.heroImage
            ? {
                backgroundImage: `linear-gradient(rgba(3,27,61,.78),rgba(3,27,61,.82)), url(${batch.heroImage})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
      >
        <PageHeroBackground />
        <div className="mx-auto max-w-7xl px-5">
          <h1 className="mt-3 text-5xl md:text-6xl">{batch.displayName}</h1>
        </div>
      </section>
      <section className="py-16">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[1.4fr_.6fr]">
          <div>
            <p className="section-label">Approved projects</p>
            <h2 className="mt-3 text-3xl text-[#062e67]">Our impact</h2>
            {projects.length ? (
              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                {projects.map((project) => (
                  <Link
                    key={project._id}
                    href={`/projects/${encodeURIComponent(project.slug)}`}
                    className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#e5b634] hover:shadow-lg"
                  >
                    <p className="section-label">{project.category}</p>
                    <h3 className="mt-2 text-xl text-[#062e67]">
                      {project.title}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {project.summary}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-5 text-slate-600">
                Approved batch projects will appear here.
              </p>
            )}
            {batch.achievements.length > 0 && (
              <>
                <p className="section-label mt-12">Achievements</p>
                <div className="mt-4 space-y-4">
                  {batch.achievements.map((achievement) => (
                    <article
                      key={achievement.title}
                      className="border-l-4 border-[#e5b634] bg-slate-50 p-5"
                    >
                      <h3 className="text-lg text-[#062e67]">
                        {achievement.title}
                      </h3>
                      {achievement.description && (
                        <p className="mt-2 text-slate-600">
                          {achievement.description}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </>
            )}
          </div>
          <aside className="rounded-2xl bg-[#062e67] p-7 text-white">
            <p className="section-label text-[#efd77f]">Contact this batch</p>
            {batch.contacts.length ? (
              <div className="mt-5 space-y-5">
                {batch.contacts.map((contact) => (
                  <div key={contact.name}>
                    <h2 className="text-xl">{contact.name}</h2>
                    {contact.role && (
                      <p className="mt-1 text-sm text-slate-200">
                        {contact.role}
                      </p>
                    )}
                    {contact.showEmail && contact.email && (
                      <a
                        className="mt-2 block text-sm text-[#efd77f] underline"
                        href={`mailto:${contact.email}`}
                      >
                        {contact.email}
                      </a>
                    )}
                    {contact.showTelephone && contact.telephone && (
                      <a
                        className="mt-1 block text-sm text-[#efd77f] underline"
                        href={`tel:${contact.telephone.replace(/\s/g, "")}`}
                      >
                        {contact.telephone}
                      </a>
                    )}
                    {contact.link && (
                      <a
                        className="mt-2 inline-block text-sm text-[#efd77f] underline"
                        href={contact.link}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Contact link
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-5 leading-7 text-slate-200">
                Approved contact information will be published here.
              </p>
            )}
          </aside>
        </div>
        {batch.gallery.length > 0 && (
          <div className="mx-auto mt-12 max-w-7xl px-5">
            <p className="section-label">Gallery</p>
            <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
              {batch.gallery.map((image) => (
                <img
                  key={image.image}
                  src={image.image}
                  alt={image.alt}
                  className="aspect-square w-full rounded-xl object-cover"
                />
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
