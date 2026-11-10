import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ActionIcon from "../../../../components/ActionIcon";
import DetailHeroWaves from "../../../../components/DetailHeroWaves";
import { getPost } from "../../../../lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const post = await getPost((await params).slug);
  return post
    ? {
        title: `${post.title} | Royal College Union`,
        description: post.seoDescription || post.excerpt || post.title,
        alternates: { canonical: `/news/${post.slug}` },
      }
    : {};
}

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const publicationDate = post.publishedAt
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(post.publishedAt))
    : undefined;
  return (
    <main>
      <section className="detail-hero overflow-hidden text-white">
        <DetailHeroWaves idPrefix="news" />

        <div className="detail-hero-content relative z-[2] mx-auto max-w-7xl px-5">
          <Link
            href="/news"
            className="inline-flex min-h-11 items-center text-sm font-bold text-[#efd77f] transition hover:text-white focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#efd77f]"
          >
            <ActionIcon name="arrow-left" className="mr-2" />
            All news
          </Link>

          <div
            className={`mt-10 items-center gap-12 ${post.image ? "grid lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,.95fr)]" : "max-w-4xl"}`}
          >
            <div>
              <p className="section-label text-[#efd77f]">
                {post.category || "RCU News"}
              </p>
              <h1 className="mt-4 max-w-3xl text-4xl leading-tight md:text-5xl">
                {post.title}
              </h1>
              {post.excerpt && (
                <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-100 md:text-lg">
                  {post.excerpt}
                </p>
              )}
            </div>

            {post.image && (
              <figure className="relative mx-auto w-full max-w-md overflow-hidden rounded-[var(--radius-card)] border border-white/15 bg-[#0a315d] shadow-2xl lg:mx-0 lg:justify-self-end">
                <img
                  src={post.image}
                  alt={`Cover image for ${post.title}`}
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
            <p className="section-label">News story</p>
            <p className="mt-6 whitespace-pre-line text-[1.05rem] leading-8 text-slate-700">
              {post.content || post.excerpt}
            </p>
          </article>

          <aside className="rounded-[var(--radius-card)] border border-slate-200 bg-slate-50 p-6 md:p-7">
            <p className="section-label">Article details</p>
            <dl className="mt-5 divide-y divide-slate-200">
              {publicationDate && post.publishedAt && (
                <div className="py-4 first:pt-0">
                  <dt className="text-xs font-extrabold uppercase text-slate-500">
                    Published
                  </dt>
                  <dd className="mt-1 font-bold text-[#062e67]">
                    <time dateTime={post.publishedAt}>{publicationDate}</time>
                  </dd>
                </div>
              )}
              {post.category && (
                <div className="py-4 first:pt-0">
                  <dt className="text-xs font-extrabold uppercase text-slate-500">
                    Category
                  </dt>
                  <dd className="mt-1 font-bold text-[#062e67]">
                    {post.category}
                  </dd>
                </div>
              )}
              {post.author && (
                <div className="py-4 last:pb-0">
                  <dt className="text-xs font-extrabold uppercase text-slate-500">
                    Author
                  </dt>
                  <dd className="mt-1 font-bold text-[#062e67]">
                    {post.author}
                  </dd>
                </div>
              )}
            </dl>
            <Link
              href="/news"
              className="mt-7 inline-flex min-h-11 items-center text-sm font-bold text-[#062e67] transition hover:text-[#b58b18] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#b58b18]"
            >
              Explore all news
              <ActionIcon name="arrow-right" className="ml-2" />
            </Link>
          </aside>
        </div>
      </section>
    </main>
  );
}
