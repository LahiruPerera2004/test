import type { CmsOffer, CmsPost } from "../lib/content";
import { NewsGrid } from "./NewsGrid";
import OffersGrid from "./OffersGrid";

export function CmsNewsPage({ posts }: { posts: CmsPost[] }) {
  return (
    <main>
      <section className="page-hero py-24 text-white md:py-32">
        <div className="max-w-7xl mx-auto px-5">
          <p className="section-label text-[#e5c24a]">Explore</p>
          <h1 className="text-5xl md:text-6xl mt-3">RCU News</h1>
        </div>
      </section>
      <section className="bg-[#f5f7fa] py-20">
        <div className="max-w-7xl mx-auto px-5">
          <NewsGrid posts={posts} />
        </div>
      </section>
    </main>
  );
}
export function CmsOffersPage({ offers }: { offers: CmsOffer[] }) {
  return (
    <main>
      <section className="page-hero py-24 text-white md:py-32">
        <div className="max-w-7xl mx-auto px-5">
          <p className="section-label text-[#e5c24a]">Explore</p>
          <h1 className="text-5xl md:text-6xl mt-3">RCU Royalty Plus Offers</h1>
        </div>
      </section>
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-5">
          <OffersGrid offers={offers} />
        </div>
      </section>
    </main>
  );
}
