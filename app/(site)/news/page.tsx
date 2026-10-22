import { NewsGrid } from "../../../components/NewsGrid";
import { getPosts } from "../../../lib/content";
import PageHeroBackground from "../../../components/PageHeroBackground";

export const dynamic = "force-dynamic";

export default async function NewsContent() {
  const posts = await getPosts();

  return (
    <main>
      <section className="page-hero py-24 text-white md:py-32">
        <PageHeroBackground />
        <div className="max-w-7xl mx-auto px-5">
          <p className="section-label text-[#e5c24a]">Explore</p>
          <h1 className="text-5xl md:text-6xl mt-3">RCU News</h1>
        </div>
      </section>
      {posts.length ? (
        <section className="bg-[#f5f7fa] py-20">
          <div className="max-w-7xl mx-auto px-5">
            <NewsGrid posts={posts} />
          </div>
        </section>
      ) : (
        <section className="py-20">
          <div className="max-w-5xl mx-auto px-5 text-center">
            <p className="section-label">News</p>
            <h2 className="text-4xl mt-3">New stories are on their way.</h2>
            <p className="max-w-2xl mx-auto mt-5 leading-8 text-slate-600">
              News articles published through the CMS will appear here.
            </p>
          </div>
        </section>
      )}
    </main>
  );
}
