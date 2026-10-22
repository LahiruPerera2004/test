import Link from "next/link";
import { getGalleryFolders } from "../../../lib/content";
import PageHeroBackground from "../../../components/PageHeroBackground";

export const dynamic = "force-dynamic";

export default async function GalleryContent() {
  const folders = await getGalleryFolders();

  return (
    <main>
      <section className="page-hero py-24 text-white md:py-32">
        <PageHeroBackground />
        <div className="mx-auto max-w-7xl px-5">
          <p className="section-label text-[#e5c24a]">Explore</p>
          <h1 className="mt-3 text-5xl md:text-6xl">Gallery</h1>
        </div>
      </section>
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-5">
          {folders.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {folders.map((folder) => (
                <Link
                  key={folder._id}
                  href={`/gallery/${folder.slug}`}
                  className="group overflow-hidden rounded-[var(--radius-card)] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-[#e5b634] hover:shadow-xl focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#b58b18]"
                >
                  {folder.coverImage ? (
                    <img
                      src={folder.coverImage}
                      alt=""
                      className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex aspect-[4/3] items-end bg-gradient-to-br from-[#062e67] via-[#0a5a98] to-[#75c9f3] p-6 text-white">
                      <span className="section-label text-[#efd77f]">Gallery folder</span>
                    </div>
                  )}
                  <div className="p-5">
                    <p className="section-label">Gallery folder</p>
                    <h2 className="mt-2 text-2xl text-[#062e67]">{folder.title}</h2>
                    {folder.description && <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{folder.description}</p>}
                    <p className="mt-4 text-sm font-bold text-[#b58b18]">{folder.images.length} {folder.images.length === 1 ? "image" : "images"}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : null}

          {!folders.length ? (
            <p className="text-slate-600">
              The image gallery will be published when approved images are
              supplied by RCU.
            </p>
          ) : null}
        </div>
      </section>
    </main>
  );
}
