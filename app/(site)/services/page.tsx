import Link from 'next/link';
import type { CSSProperties } from 'react';
import { CmsOffersPage } from '../../../components/CmsPages';
import { getOffers } from '../../../lib/content';

export const dynamic = 'force-dynamic';

export default async function ServicesContent() {
  const offers = await getOffers();
  if (offers.length) return <CmsOffersPage offers={offers} />;

  return (
    <main>
<section className="page-hero py-28 text-white" style={{ '--hero': "url('https://i0.wp.com/rcu.lk/wp-content/uploads/2026/07/750553758_1039009195171225_9160568041687835644_n.jpg?fit=851%2C1363&ssl=1')" } as CSSProperties}>
<div className="max-w-7xl mx-auto px-5">
<p className="section-label text-[#efd77f]">Royal College Union</p>
<h1 className="text-5xl md:text-6xl mt-3">RCU Royalty Plus Offers</h1>
<p className="max-w-xl text-lg text-slate-200 mt-5">Member offers from the Official Alumni Association of the past pupils of Royal College.</p>
</div>
</section>
<section className="py-20">
<div className="max-w-7xl mx-auto px-5">
<div className="max-w-2xl">
<p className="section-label">Member offers</p>
<h2 className="text-4xl mt-3">RCU Royalty Plus Offers</h2>
</div>
<div className="grid md:grid-cols-3 gap-7 mt-10">
<article className="bg-white p-8 border border-slate-200">
<p className="text-[#e5b634] text-3xl" aria-hidden="true">01</p>
<p className="section-label mt-5">Membership</p>
<h3 className="text-2xl mt-2">Join the Royal College Union</h3>
<p className="text-slate-600 leading-7 mt-4">Join the Official Alumni Association of the past pupils of Royal College, established in 1891.</p>
<Link className="btn-primary mt-7" href="/member">Join the RCU <span>→</span>
</Link>
</article>
<article className="bg-white p-8 border border-slate-200">
<p className="text-[#e5b634] text-3xl" aria-hidden="true">02</p>
<p className="section-label mt-5">Offers</p>
<h3 className="text-2xl mt-2">Royalty Plus</h3>
<p className="text-slate-600 leading-7 mt-4">Explore Royal College Union Royalty Plus offers for RCU members.</p>
<a className="btn-primary mt-7" href="https://rcu.lk/rcu-royalty-plus-offers/">View offers <span>→</span>
</a>
</article>
<article className="bg-white p-8 border border-slate-200">
<p className="text-[#e5b634] text-3xl" aria-hidden="true">03</p>
<p className="section-label mt-5">Contact</p>
<h3 className="text-2xl mt-2">Contact the RCU</h3>
<p className="text-slate-600 leading-7 mt-4">For membership and Royalty Plus enquiries, contact the RCU Office at (011) 768 0700 or rcu@rcu.lk.</p>
<Link className="btn-primary mt-7" href="/contact">Contact us <span>→</span>
</Link>
</article>
</div>
</div>
</section>
<section className="bg-[#f5f7fa] py-20">
<div className="max-w-5xl mx-auto px-5 text-center">
<p className="section-label">Get in touch</p>
<h2 className="text-4xl mt-3">Join the Royal College Union as a member today!</h2>
<p className="text-slate-600 max-w-2xl mx-auto mt-5 leading-8">The RCU is the Official Alumni Association of the past pupils of Royal College and was established in 1891.</p>
<Link href="/member" className="btn-primary mt-7">Join Now <span>→</span>
</Link>
</div>
</section>
</main>
  );
}

