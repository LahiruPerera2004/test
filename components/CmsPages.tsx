import type { CmsGalleryItem, CmsOffer, CmsPost } from '../lib/content';
import { NewsGrid } from './NewsGrid';
import OffersGrid from './OffersGrid';

const imageUrl = (image?: string) => image || undefined;

export function CmsNewsPage({ posts }: { posts: CmsPost[] }) {
  return <main><section className="page-hero py-24 text-white md:py-32"><div className="max-w-7xl mx-auto px-5"><h1 className="text-5xl md:text-6xl mt-3">RCU News</h1><p className="max-w-xl text-slate-200 mt-4">Stay updated with our latest news and articles.</p></div></section><section className="bg-[#f5f7fa] py-20"><div className="max-w-7xl mx-auto px-5"><NewsGrid posts={posts} /></div></section></main>;
}

export function CmsOffersPage({ offers }: { offers: CmsOffer[] }) {
  return <main><section className="page-hero py-24 text-white md:py-32"><div className="max-w-7xl mx-auto px-5"><h1 className="text-5xl md:text-6xl mt-3">RCU Royalty Plus Offers</h1><p className="max-w-xl text-lg text-slate-200 mt-5">Member offers from the Official Alumni Association of the past pupils of Royal College.</p></div></section><section className="pb-20"><div className="max-w-7xl mx-auto px-5"><OffersGrid offers={offers} /></div></section></main>;
}

export function CmsGalleryPage({ items }: { items: CmsGalleryItem[] }) {
  return <main><section className="page-hero py-24 text-white md:py-32"><div className="max-w-7xl mx-auto px-5"><h1 className="text-5xl md:text-6xl mt-3">SERVE eMagazine</h1><p className="text-slate-200 mt-5 max-w-xl">The quarterly e-Bulletin compiled and published by ORGACO on behalf of the RCU.</p></div></section><section className="py-16"><div className="max-w-7xl mx-auto px-5"><div className="grid grid-cols-2 md:grid-cols-3 gap-4">{items.map((item) => <figure key={item._id} className="overflow-hidden bg-slate-100"><div className="aspect-[4/5] bg-[#062e67]">{imageUrl(item.image) && <img className="w-full h-full object-cover" src={imageUrl(item.image)} alt={item.title} />}</div><figcaption className="p-4"><p className="text-xs font-bold uppercase tracking-wider text-[#b58b18]">{item.category || 'RCU'}</p><h2 className="text-lg mt-1">{item.title}</h2></figcaption></figure>)}</div></div></section></main>;
}
