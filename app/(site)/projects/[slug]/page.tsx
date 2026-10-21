import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ActionIcon from "../../../../components/ActionIcon";
import { getBatches, getProject } from "../../../../lib/content";

export const dynamic = "force-dynamic";

const projectCategoryLabels = {
  infrastructure: "Infrastructure",
  service: "Service based",
  social: "Social service",
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const project = await getProject((await params).slug);

  return project
    ? {
        title: `${project.title} | RCU Projects`,
        description: project.summary,
        alternates: { canonical: `/projects/${project.slug}` },
      }
    : {};
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, batches] = await Promise.all([
    getProject(slug),
    getBatches(),
  ]);

  if (!project) notFound();

  const batchName = batches.find(
    (batch) => batch._id === project.batch,
  )?.displayName;
  const galleryImages = project.gallery.filter(
    (image) => image.image !== project.image,
  );
  const projectCategory = projectCategoryLabels[project.category];

  return (
    <main>
      <section className="overflow-hidden bg-[#062e67] text-white">
        <div className="mx-auto max-w-7xl px-5 pb-14 pt-28 md:pb-20 md:pt-32">
          <Link
            href="/projects"
            className="inline-flex min-h-11 items-center text-sm font-bold text-[#efd77f] transition hover:text-white focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#efd77f]"
          >
            <ActionIcon name="arrow-left" className="mr-2" />
            All projects
          </Link>

          <div
            className={`mt-10 items-center gap-12 ${project.image ? "grid lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,.95fr)]" : "max-w-4xl"}`}
          >
            <div>
              <p className="section-label text-[#efd77f]">{projectCategory}</p>
              <h1 className="mt-4 max-w-3xl text-4xl leading-tight md:text-6xl">
                {project.title}
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-100 md:text-xl">
                {project.summary}
              </p>
            </div>

            {project.image && (
              <figure className="relative overflow-hidden rounded-[var(--radius-card)] border border-white/15 bg-white/10 shadow-2xl">
                <img
                  src={project.image}
                  alt={`Cover image for ${project.title}`}
                  className="aspect-[4/3] w-full object-cover"
                />
              </figure>
            )}
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
          <article className="max-w-3xl">
            <p className="section-label">Project overview</p>
            <p className="mt-6 whitespace-pre-line text-[1.05rem] leading-8 text-slate-700">
              {project.description || project.summary}
            </p>
          </article>

          <aside className="rounded-[var(--radius-card)] border border-slate-200 bg-slate-50 p-6 md:p-7">
            <p className="section-label">Project details</p>
            <dl className="mt-5 divide-y divide-slate-200">
              <div className="py-4 first:pt-0">
                <dt className="text-xs font-extrabold uppercase text-slate-500">
                  Category
                </dt>
                <dd className="mt-1 font-bold text-[#062e67]">
                  {projectCategory}
                </dd>
              </div>
              {project.projectYear && (
                <div className="py-4">
                  <dt className="text-xs font-extrabold uppercase text-slate-500">
                    Project year
                  </dt>
                  <dd className="mt-1 font-bold text-[#062e67]">
                    {project.projectYear}
                  </dd>
                </div>
              )}
              {batchName && (
                <div className="py-4 last:pb-0">
                  <dt className="text-xs font-extrabold uppercase text-slate-500">
                    Led by
                  </dt>
                  <dd className="mt-1 font-bold text-[#062e67]">{batchName}</dd>
                </div>
              )}
            </dl>
            <Link
              href="/projects"
              className="mt-7 inline-flex min-h-11 items-center text-sm font-bold text-[#062e67] transition hover:text-[#b58b18] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#b58b18]"
            >
              Explore all projects
              <ActionIcon name="arrow-right" className="ml-2" />
            </Link>
          </aside>
        </div>
      </section>

      {galleryImages.length > 0 && (
        <section className="border-t border-slate-200 bg-slate-50 py-14 md:py-20">
          <div className="mx-auto max-w-7xl px-5">
            <p className="section-label">Project gallery</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {galleryImages.map((image) => (
                <figure
                  key={image.image}
                  className="overflow-hidden rounded-[var(--radius-card)] bg-slate-200"
                >
                  <img
                    src={image.image}
                    alt={image.alt || `${project.title} project image`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
