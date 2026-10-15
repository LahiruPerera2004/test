import Link from 'next/link';
import HomeScrollStory from '../../components/HomeScrollStory';
import OfferScrollScene from '../../components/OfferScrollScene';
import OffersCarousel from '../../components/OffersCarousel';
import ParallaxHero from '../../components/ParallaxHero';
import Reveal from '../../components/Reveal';
import { getBatches, getEmagazines, getEvents, getHomepage, getOffers, getPosts, getProjects, getSponsors } from '../../lib/content';

export const dynamic = 'force-dynamic';

export default async function HomeContent() {
  const [homepage, offers, posts, emagazines, events, batches, projects, sponsors] = await Promise.all([getHomepage(), getOffers(), getPosts(), getEmagazines(), getEvents(), getBatches(), getProjects(), getSponsors()]);
  const heroImage = homepage?.heroImage;
  const heroVideo = homepage?.heroVideo;
  const heroMediaType = homepage?.heroMediaType;
  const heroImages = homepage?.heroImages;
  const latestEmagazine = emagazines[0];
  const upcomingEvents = events.filter((event) => new Date(event.endDate || event.startDate) >= new Date()).slice(0, 3);
  return (
    <main className="home-main">
<HomeScrollStory>
<ParallaxHero image={heroImage} images={heroImages} mediaType={heroMediaType} video={heroVideo}>
<div className="hero-layout text-white">
<div className="max-w-2xl">
<span className="gold-rule">
</span>
<p className="mt-5 text-xs uppercase tracking-[.25em] text-[#efd77f] font-bold">{homepage?.heroLabel || 'Welcome · To the official website of the'}</p>
<h1 className="text-5xl md:text-7xl leading-[.98] mt-5">{homepage?.heroTitle || 'Royal College Union'}</h1>
<p className="text-lg leading-relaxed mt-7 text-slate-200 max-w-xl">{homepage?.heroText || 'The Royal College Union (RCU) is the Official Alumni Association of the past pupils of Royal College and was established in 1891. The Union played its part in no small measure to make Royal College what it is today…'}</p>
<div className="mt-9 flex flex-wrap gap-3">
<Link className="btn-primary" href="/about">Read more <span>→</span>
</Link>
</div>
</div>
<aside className="hero-membership" aria-label="Royal College Union membership benefits">
<p className="hero-membership-eyebrow">Membership</p>
<h2>Join the RCU</h2>
<p className="hero-membership-intro">Stay connected to a lifelong Royalist community and the causes that shape Royal College.</p>
<ul className="hero-membership-benefits">
<li><span aria-hidden="true">✦</span> Royalty Plus member offers</li>
<li><span aria-hidden="true">✦</span> Events, news and community connections</li>
<li><span aria-hidden="true">✦</span> Support for College initiatives</li>
</ul>
<Link href="/member" className="hero-membership-link">Explore membership <span>→</span></Link>
</aside>
</div>
</ParallaxHero>
<OfferScrollScene
  copy={<>
<p className="section-label">Member benefits</p>
<h2 className="text-4xl mt-2">RCU Royalty Plus Offers</h2>
<Link href="/services" className="mt-5 inline-flex text-sm font-bold text-[#062e67] border-b-2 border-[#e5b634] pb-1">Explore more offers →</Link>
  </>}
  visual={<OffersCarousel offers={offers} />}
/>
{posts.length > 0 && <section data-scroll-section="stories" className="home-stories bg-[#f5f7fa] py-20">
<div aria-hidden="true" data-scroll-stories-orb className="scroll-ornament scroll-ornament--stories-orb" />
<div data-scroll-stories-content className="max-w-7xl mx-auto px-5">
<Reveal className="stories-heading flex flex-wrap justify-between items-end mb-10">
<div>
<p className="section-label">News</p>
<h2 className="text-4xl mt-2">Insights, Updates, and Perspectives from the Royal College Community.</h2>
</div>
<Link href="/news" className="mt-5 inline-flex text-sm font-bold text-[#062e67] border-b-2 border-[#e5b634] pb-1">View all news →</Link>
</Reveal>
<div className="stories-card-deck grid md:grid-cols-3 gap-7">
{posts.slice(0, 3).map((post) => <article key={post._id} data-scroll-story-card className="story-news-card news-card bg-white">
<div className="image-zoom h-52 bg-[#062e67]">
{post.image && <img data-scroll-story-image className="w-full h-full object-cover" src={post.image} alt={post.title} />}
</div>
<div className="p-6">
<p className="section-label">{post.publishedAt ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(post.publishedAt)) : 'RCU News'}</p>
<h3 className="text-2xl mt-3 leading-snug">{post.title}</h3>
<Link href={`/news/${post.slug}`} className="inline-block mt-5 text-sm font-bold text-[#062e67]">Read story →</Link>
</div>
</article>)}
<Link href="/news" data-scroll-story-card data-story-mobile-only className="stories-see-all-card" aria-label="View all news stories">
<span className="stories-see-all-copy">
<span className="stories-see-all-action">View all news <span aria-hidden="true">→</span></span>
</span>
</Link>
</div>
</div>
</section>}

{latestEmagazine && <section data-scroll-section="magazine" className="home-magazine py-20">
<div aria-hidden="true" data-scroll-magazine-orbit className="scroll-ornament scroll-ornament--magazine-orbit" />
<div aria-hidden="true" data-scroll-magazine-rays className="scroll-ornament scroll-ornament--magazine-rays" />
<div className="max-w-7xl mx-auto px-5">
<Reveal className="max-w-2xl">
<p className="section-label">RCU &amp; ORGACO</p>
<h2 className="text-4xl mt-2">SERVE eMagazine</h2>
</Reveal>
<Reveal delay={0.08} className="emagazine-feature mt-10">
<a className="emagazine-cover" href={latestEmagazine.readingUrl} target="_blank" rel="noreferrer" aria-label={`Read ${latestEmagazine.title}`}>
<img data-scroll-magazine-cover src={latestEmagazine.coverImage} alt={`${latestEmagazine.title} cover`} />
<span aria-hidden="true" data-scroll-magazine-shine className="magazine-cover-shine" />
</a>
<div className="emagazine-copy">
<p className="section-label">Latest edition · {new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(new Date(latestEmagazine.issueDate))}</p>
<h3 className="text-4xl md:text-5xl leading-tight mt-3">{latestEmagazine.title}</h3>
{latestEmagazine.summary && <p className="mt-6 max-w-xl leading-8 text-slate-600">{latestEmagazine.summary}</p>}
<div className="mt-8 flex flex-wrap items-center gap-5">
<a className="btn-primary" href={latestEmagazine.readingUrl} target="_blank" rel="noreferrer">View latest magazine <span>↗</span></a>
<Link href="/publications" className="emagazine-archive-link">View all editions <span>→</span></Link>
</div>
</div>
</Reveal>
</div>
</section>}
{sponsors.length > 0 && <section className="bg-[#f5f7fa] py-14"><div className="mx-auto max-w-7xl px-5"><p className="section-label text-center">Community partners</p><div className="mt-7 flex flex-wrap items-center justify-center gap-8">{sponsors.map((sponsor) => <a key={sponsor._id} href={sponsor.url} target="_blank" rel="noreferrer" className="rounded-xl bg-white p-4 shadow-sm transition hover:shadow-md"><img src={sponsor.logo} alt={sponsor.name} className="h-12 w-32 object-contain" /></a>)}</div></div></section>}
</HomeScrollStory>
</main>
  );
}

