import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProject } from "../../../../lib/content";

export const dynamic = "force-dynamic";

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
  const project = await getProject((await params).slug);
  if (!project) notFound();
  return (
    <main>
      <section
        className="page-hero py-24 text-white md:py-32"
        style={
          project.image
            ? {
                backgroundImage: `linear-gradient(rgba(3,27,61,.78),rgba(3,27,61,.82)), url(${project.image})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
      >
        <div className="mx-auto max-w-4xl px-5">
          <h1 className="mt-3 text-5xl md:text-6xl">{project.title}</h1>
        </div>
      </section>
      <article className="mx-auto max-w-4xl px-5 py-16">
        <p className="whitespace-pre-line leading-8 text-slate-700">
          {project.description || project.summary}
        </p>
        {project.gallery.length > 0 && (
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3">
            {project.gallery.map((image) => (
              <img
                key={image.image}
                src={image.image}
                alt={image.alt}
                className="aspect-square w-full rounded-xl object-cover"
              />
            ))}
          </div>
        )}
      </article>
    </main>
  );
}
