import { notFound } from "next/navigation";
import type { Metadata } from "next";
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
      <article>
        <header className="events-hero py-24 text-white md:py-32">
          <div className="mx-auto max-w-4xl px-5">
            <h1 className="mt-4 text-4xl leading-tight md:text-6xl">
              {post.title}
            </h1>
            {post.author && (
              <p className="mt-6 text-sm text-slate-300">By {post.author}</p>
            )}
          </div>
        </header>
        {post.image && (
          <img
            src={post.image}
            alt={post.title}
            className="mx-auto max-h-[38rem] w-full max-w-6xl object-cover"
          />
        )}
        <div className="mx-auto max-w-3xl px-5 py-16">
          <p className="whitespace-pre-line text-lg leading-9 text-slate-700">
            {post.content || post.excerpt}
          </p>
        </div>
      </article>
    </main>
  );
}
