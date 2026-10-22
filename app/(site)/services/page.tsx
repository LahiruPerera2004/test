import OffersGrid from "../../../components/OffersGrid";
import { getOffers } from "../../../lib/content";
import PageHeroBackground from "../../../components/PageHeroBackground";

export const dynamic = "force-dynamic";

export default async function ServicesContent() {
  const offers = await getOffers();

  return (
    <main>
      <section className="page-hero py-24 text-white md:py-32">
        <PageHeroBackground />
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
