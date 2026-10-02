import type { CSSProperties } from 'react';
import GalleryFilters from '../../../components/GalleryFilters';
import { CmsGalleryPage } from '../../../components/CmsPages';
import { getGalleryItems } from '../../../lib/content';

export const dynamic = 'force-dynamic';

export default async function GalleryContent() {
  const galleryItems = await getGalleryItems();
  if (galleryItems.length) return <CmsGalleryPage items={galleryItems} />;

  return (
    <main>
<section className="bg-[#062e67] text-white py-20">
<div className="max-w-7xl mx-auto px-5">
<p className="section-label text-[#e5c24a]">RCU &amp; ORGACO</p>
<h1 className="text-5xl md:text-6xl mt-3">SERVE eMagazine</h1>
<p className="text-slate-200 mt-5 max-w-xl">The quarterly e-Bulletin compiled and published by ORGACO on behalf of the RCU.</p>
</div>
</section>
<section className="py-16">
<div className="max-w-7xl mx-auto px-5">
<div className="flex flex-wrap gap-3 mb-9">
<button data-filter="all" className="filter-active rounded-full bg-slate-100 px-5 py-2 text-xs font-bold uppercase tracking-wider">All</button>
<button data-filter="heritage" className="rounded-full bg-slate-100 px-5 py-2 text-xs font-bold uppercase tracking-wider">RCU</button>
<button data-filter="campus" className="rounded-full bg-slate-100 px-5 py-2 text-xs font-bold uppercase tracking-wider">ORGACO</button>
<button data-filter="life" className="rounded-full bg-slate-100 px-5 py-2 text-xs font-bold uppercase tracking-wider">Projects</button>
</div>
<div className="grid grid-cols-2 md:grid-cols-3 gap-4">
<figure data-gallery-item data-category="heritage" className="image-zoom col-span-2 row-span-2 h-[460px]">
<img className="h-full w-full object-cover" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2026/09/Hayman.jpg?fit=1350%2C1687&ssl=1" alt="Royal College Union" />
</figure>
<figure data-gallery-item data-category="campus" className="image-zoom h-56">
<img className="h-full w-full object-cover" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2026/09/WhatsApp-Image-2026-09-02-at-7.05.02-PM.jpeg?fit=1448%2C2048&ssl=1" alt="Royal College U15 Cricket" />
</figure>
<figure data-gallery-item data-category="campus" className="image-zoom h-56">
<img className="h-full w-full object-cover" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2026/08/e9333d72-58c8-489e-9675-8bde7c8a90e6-1.jpeg?fit=1079%2C1084&ssl=1" alt="Royal DS Waterpolo Challenge" />
</figure>
<figure data-gallery-item data-category="life" className="image-zoom h-64">
<img className="h-full w-full object-cover" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2026/08/21c15d62-c19e-4446-acfa-0f4f430ca94c-1.jpeg?fit=1024%2C1536&ssl=1" alt="RCRC Old Boys Regatta" />
</figure>
<figure data-gallery-item data-category="life" className="image-zoom h-64">
<img className="h-full w-full object-cover" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2026/08/1-scaled.jpg?fit=1920%2C2560&ssl=1" alt="RCU Smart School initiative" />
</figure>
<figure data-gallery-item data-category="heritage" className="image-zoom h-64">
<img className="h-full w-full object-cover" src="https://i0.wp.com/rcu.lk/wp-content/uploads/2026/08/IMG_5728.jpeg?fit=2048%2C1536&ssl=1" alt="Royal College Union event" />
</figure>
</div>
<p className="mt-7 text-xs text-slate-500">SERVE is the RCU and ORGACO quarterly e-Bulletin, connecting Royal alumni with news and projects from the global Royalist community.</p>
</div>
</section>
<GalleryFilters />
</main>
  );
}

