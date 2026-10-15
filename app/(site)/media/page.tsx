import Link from 'next/link';
import { getVideos } from '../../../lib/content';

export const metadata = { title: 'Media | Royal College Union', description: 'Royal College Union video and image galleries.' };
export const dynamic = 'force-dynamic';

export default async function MediaPage() {
  const videos = await getVideos();
  return <main><section className="page-hero py-24 text-white md:py-32"><div className="mx-auto max-w-7xl px-5"><p className="section-label text-[#efd77f]">Media & publications</p><h1 className="mt-3 text-5xl md:text-6xl">Media Gallery</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-slate-200">Videos, images and publications from the Royal College Union community.</p></div></section><section className="py-16"><div className="mx-auto max-w-7xl px-5"><div className="flex flex-wrap gap-4"><Link className="btn-primary" href="/gallery">Image gallery</Link><Link className="btn-primary" href="/publications">SERVE eMagazine</Link></div><h2 className="mt-12 text-3xl text-[#062e67]">Video gallery</h2>{videos.length ? <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{videos.map((video) => <a key={video._id} href={video.videoUrl} target="_blank" rel="noreferrer" className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-1 hover:border-[#e5b634] hover:shadow-lg">{video.thumbnail && <img src={video.thumbnail} alt="" className="aspect-video w-full rounded-xl object-cover" />}<h3 className="mt-4 text-xl text-[#062e67]">{video.title}</h3>{video.description && <p className="mt-2 text-sm leading-6 text-slate-600">{video.description}</p>}<span className="mt-4 inline-block text-sm font-bold text-[#062e67]">Watch video <span aria-hidden="true">↗</span></span></a>)}</div> : <p className="mt-4 text-slate-600">Video gallery content will appear when approved by RCU.</p>}</div></section></main>;
}
