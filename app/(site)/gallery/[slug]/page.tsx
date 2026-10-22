import Link from "next/link";
import { notFound } from "next/navigation";
import { getGalleryFolder } from "../../../../lib/content";
import PageHeroBackground from "../../../../components/PageHeroBackground";

export const dynamic = "force-dynamic";

export default async function GalleryFolderPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const folder = await getGalleryFolder(slug);

  if (!folder) notFound();

  return (
    <main>
      <section className="page-hero py-24 text-white md:py-32">
        <PageHeroBackground />
        <div className="mx-auto max-w-7xl px-5">
          <h1 className="mt-3 text-5xl md:text-6xl">{folder.title}</h1>
        </div>
      </section>
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-5">
          <Link href="/gallery" className="inline-flex text-sm font-bold text-[#062e67] underline">Back to Gallery</Link>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {folder.images.map((item, index) => (
              <figure key={`${item.image}-${index}`} className="overflow-hidden rounded-[var(--radius-card)] bg-slate-100">
                <img src={item.image} alt={item.alt} className="aspect-square w-full object-cover" loading="lazy" />
              </figure>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
