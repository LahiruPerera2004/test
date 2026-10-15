import { getGalleryItems } from '../../../lib/content';

export const dynamic = 'force-dynamic';

export default async function GalleryContent() {
  const items = await getGalleryItems();

  return (
    <main>
      <section className="page-hero py-24 text-white md:py-32"><div className="mx-auto max-w-7xl px-5"><p className="section-label text-[#efd77f]">Media</p><h1 className="mt-3 text-5xl md:text-6xl">Image Gallery</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-slate-200">Photographs from the Royal College Union, ORGACO and approved community projects.</p></div></section>
      <section className="py-16"><div className="mx-auto max-w-7xl px-5">{items.length ? <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{items.map((item) => <figure key={item._id} className="overflow-hidden rounded-xl bg-slate-100">{item.image && <img src={item.image} alt={item.title} className="aspect-square w-full object-cover" />}<figcaption className="p-4"><p className="section-label">{item.category || 'RCU'}</p><h2 className="mt-1 text-lg text-[#062e67]">{item.title}</h2></figcaption></figure>)}</div> : <p className="text-slate-600">The image gallery will be published when approved images are supplied by RCU.</p>}</div></section>
    </main>
  );
}
