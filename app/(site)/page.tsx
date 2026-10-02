import Link from 'next/link';
import type { CSSProperties } from 'react';
import { getHomepage } from '../../lib/content';

export const dynamic = 'force-dynamic';

export default async function HomeContent() {
  const homepage = await getHomepage();
  const heroImage = homepage?.heroImage;
  return (
    <main>
<section className="hero flex items-center" style={{ '--hero': `url("${heroImage}")` } as CSSProperties}>
<div className="max-w-7xl mx-auto px-5 w-full">
<div className="max-w-2xl text-white">
<span className="gold-rule">
</span>
<p className="mt-5 text-xs uppercase tracking-[.25em] text-[#efd77f] font-bold">{homepage?.heroLabel || 'Welcome · To the official website of the'}</p>
<h1 className="text-5xl md:text-7xl leading-[.98] mt-5">{homepage?.heroTitle || 'Royal College Union'}</h1>
<p className="text-lg leading-relaxed mt-7 text-slate-200 max-w-xl">{homepage?.heroText || 'The Royal College Union (RCU) is the Official Alumni Association of the past pupils of Royal College and was established in 1891. The Union played its part in no small measure to make Royal College what it is today…'}</p>
<div className="mt-9 flex flex-wrap gap-3">
<Link className="btn-primary" href="/about">Read more <span>→</span>
</Link>
<Link className="btn-outline" href="/services">Explore more offers</Link>
</div>
</div>
</div>
</section>
<section className="py-20">
<div className="max-w-7xl mx-auto px-5 grid lg:grid-cols-2 gap-14 items-center">
<div>
<p className="section-label">Member benefits</p>
<h2 className="text-4xl md:text-5xl leading-tight mt-3">RCU Royalty Plus Offers</h2>
<p className="text-slate-600 leading-8 mt-6">Explore the current Royalty Plus offers available through the Royal College Union.</p>
<Link href="/services" className="mt-7 inline-flex text-sm font-bold text-[#062e67] border-b-2 border-[#e5b634] pb-1">Explore more offers →</Link>
</div>
<div className="relative">
<img data-rcu-source-image className="w-full h-[410px] object-cover" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2025/04/Royalty-Plus-Offer-5.png?fit=300%2C300&ssl=1" alt="Royalty Plus Offer 5" />
<div className="absolute -bottom-7 -left-4 md:-left-8 bg-[#062e67] text-white p-7 max-w-[260px]">
<p className="text-4xl font-serif text-[#e5b634]">7</p>
<p className="mt-1 text-sm font-semibold">Royalty Plus offers</p>
</div>
</div>
</div>
</section>
<section className="bg-[#f5f7fa] py-20">
<div className="max-w-7xl mx-auto px-5">
<div className="flex flex-wrap justify-between gap-5 items-end mb-10">
<div>
<p className="section-label">Stories</p>
<h2 className="text-4xl mt-2">Insights, Updates, and Perspectives from the Royal College Community.</h2>
</div>
<Link href="/news" className="font-bold text-sm text-[#062e67]">View all news →</Link>
</div>
<div className="grid md:grid-cols-3 gap-7">
<article className="news-card bg-white">
<div className="image-zoom h-52">
<img className="w-full h-full object-cover" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2026/09/Hayman.jpg?fit=1350%2C1687&ssl=1" alt="Dr. R. L. Hayman Trophy" />
</div>
<div className="p-6">
<p className="section-label">September 9, 2026 · No Comments</p>
<h3 className="text-2xl mt-3 leading-snug">Royal Takes to the Water for the 33rd Dr. R. L. Hayman Trophy</h3>
<Link href="/news" className="inline-block mt-5 text-sm font-bold text-[#062e67]">Read story →</Link>
</div>
</article>
<article className="news-card bg-white">
<div className="image-zoom h-52">
<img className="w-full h-full object-cover" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2026/09/WhatsApp-Image-2026-09-02-at-7.05.02-PM.jpeg?fit=1448%2C2048&ssl=1" alt="Royal College U15 Cricket" />
</div>
<div className="p-6">
<p className="section-label">August 13, 2026 · No Comments</p>
<h3 className="text-2xl mt-3 leading-snug">Edex Mid Year Expo 2026</h3>
<Link href="/news" className="inline-block mt-5 text-sm font-bold text-[#062e67]">Read story →</Link>
</div>
</article>
<article className="news-card bg-white">
<div className="image-zoom h-52">
<img className="w-full h-full object-cover" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2026/08/e9333d72-58c8-489e-9675-8bde7c8a90e6-1.jpeg?fit=1079%2C1084&ssl=1" alt="Royal DS Waterpolo Challenge" />
</div>
<div className="p-6">
<p className="section-label">May 19, 2026 · No Comments</p>
<h3 className="text-2xl mt-3 leading-snug">The Echoes of Reid Avenue | RCU Members’ Night 2026</h3>
<Link href="/news" className="inline-block mt-5 text-sm font-bold text-[#062e67]">Read story →</Link>
</div>
</article>
</div>
</div>
</section>
<section className="stat-band text-white">
<div className="max-w-7xl mx-auto px-5 grid grid-cols-2 md:grid-cols-4">
<div className="text-center py-12">
<p className="font-serif text-4xl text-[#e5b634]">1891</p>
<p className="text-xs uppercase tracking-widest mt-2">Established</p>
</div>
<div className="text-center py-12">
<p className="font-serif text-4xl text-[#e5b634]">RCU</p>
<p className="text-xs uppercase tracking-widest mt-2">Official alumni association</p>
</div>
<div className="text-center py-12">
<p className="font-serif text-4xl text-[#e5b634]">SERVE</p>
<p className="text-xs uppercase tracking-widest mt-2">eMagazine</p>
</div>
<div className="text-center py-12">
<p className="font-serif text-4xl text-[#e5b634]">ORGACO</p>
<p className="text-xs uppercase tracking-widest mt-2">For the RCU</p>
</div>
</div>
</section>
<section className="py-20">
<div className="max-w-7xl mx-auto px-5">
<div className="max-w-2xl">
<p className="section-label">RCU</p>
<h2 className="text-4xl mt-2">SERVE eMagazine</h2>
</div>
<div className="grid md:grid-cols-3 gap-6 mt-10">
<Link className="explore-card p-7 flex flex-col justify-end text-white" href="/gallery" style={{ '--card': "url('https://i0.wp.com/rcu.lk/wp-content/uploads/2026/08/1-scaled.jpg?fit=1920%2C2560&ssl=1')" } as CSSProperties}>
<p className="text-xs tracking-[.17em] uppercase text-[#e5c24a] font-bold">January 2026 edition</p>
<h3 className="text-3xl mt-2">SERVE eMagazine</h3>
<p className="mt-3 text-sm text-slate-200">The e-Bulletin compiled and published by ORGACO on behalf of the RCU.</p>
</Link>
<Link className="explore-card p-7 flex flex-col justify-end text-white" href="/news" style={{ '--card': "url('https://i0.wp.com/rcu.lk/wp-content/uploads/2026/06/6a3a03bd-4fb8-4cb5-9702-f9b115fc8c18.jpeg?fit=1280%2C853&ssl=1')" } as CSSProperties}>
<p className="text-xs tracking-[.17em] uppercase text-[#e5c24a] font-bold">RCU</p>
<h3 className="text-3xl mt-2">News &amp; Stories</h3>
<p className="mt-3 text-sm text-slate-200">Read the latest news from the Royal College Union community.</p>
</Link>
<Link className="explore-card p-7 flex flex-col justify-end text-white" href="/services" style={{ '--card': "url('https://i0.wp.com/rcu.lk/wp-content/uploads/2026/08/IMG_5728.jpeg?fit=2048%2C1536&ssl=1')" } as CSSProperties}>
<p className="text-xs tracking-[.17em] uppercase text-[#e5c24a] font-bold">Royalty Plus</p>
<h3 className="text-3xl mt-2">Explore More Offers</h3>
<p className="mt-3 text-sm text-slate-200">Discover RCU Royalty Plus offers.</p>
</Link>
</div>
</div>
</section>
</main>
  );
}

