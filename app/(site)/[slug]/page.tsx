import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getContentPage } from '../../../lib/content';
import PageHeroBackground from '../../../components/PageHeroBackground';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = await getContentPage((await params).slug);
  return page ? { title: `${page.title} | Royal College Union`, description: page.seoDescription || page.body.slice(0, 160), robots: page.noIndex ? { index: false, follow: false } : undefined, alternates: { canonical: `/${page.slug}` } } : {};
}

export default async function ContentPage({ params }: { params: Promise<{ slug: string }> }) {
  const page = await getContentPage((await params).slug);
  if (!page) notFound();
  return <main><section className="page-hero py-24 text-white md:py-32" style={page.heroImage ? { backgroundImage: `linear-gradient(rgba(3,27,61,.78),rgba(3,27,61,.82)), url(${page.heroImage})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}><PageHeroBackground /><div className="mx-auto max-w-4xl px-5"><h1 className="mt-3 text-5xl md:text-6xl">{page.title}</h1></div></section><article className="mx-auto max-w-3xl px-5 py-16"><p className="whitespace-pre-line text-lg leading-9 text-slate-700">{page.body}</p></article></main>;
}
