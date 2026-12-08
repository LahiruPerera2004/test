import Link from "next/link";
import HomeEditorialShowcase from "../../components/HomeEditorialShowcase";
import HomeScrollStory from "../../components/HomeScrollStory";
import HeroMembershipCard from "../../components/HeroMembershipCard";
import OfferScrollScene from "../../components/OfferScrollScene";
import OffersCarousel from "../../components/OffersCarousel";
import ParallaxHero from "../../components/ParallaxHero";
import Reveal from "../../components/Reveal";
import ActionIcon from "../../components/ActionIcon";
import {
  getEmagazines,
  getEvents,
  getHomepage,
  getOffers,
  getPosts,
  getProjects,
  getSponsors,
  type CmsEvent,
} from "../../lib/content";

export const dynamic = "force-dynamic";

function isUpcomingEvent(event: CmsEvent) {
  const end = new Date(event.endDate || event.startDate);
  end.setHours(23, 59, 59, 999);
  return end >= new Date();
}

function splitHeroTitle(title: string) {
  const words = title.trim().split(/\s+/);

  if (words.length < 2) {
    return { lead: title, accent: "" };
  }

  const accentStart = Math.max(1, Math.ceil(words.length * 0.6));
  return {
    lead: words.slice(0, accentStart).join(" "),
    accent: words.slice(accentStart).join(" "),
  };
}

export default async function HomeContent() {
  const [homepage, offers, posts, emagazines, events, projects, sponsors] =
    await Promise.all([
      getHomepage(),
      getOffers(),
      getPosts(),
      getEmagazines(),
      getEvents(),
      getProjects(),
      getSponsors(),
    ]);
  const heroImage = homepage?.heroImage;
  const heroVideo = homepage?.heroVideo;
  const heroMediaType = homepage?.heroMediaType;
  const heroImages = homepage?.heroImages;
  const heroTitle = homepage?.heroTitle || "Royal College Union";
  const heroTitleParts = splitHeroTitle(heroTitle);
  const latestEmagazine = emagazines[0];
  const featuredEvent = events
    .filter(isUpcomingEvent)
    .sort(
      (first, second) =>
        new Date(first.startDate).getTime() -
        new Date(second.startDate).getTime(),
    )[0];
  const featuredProject = projects[0];

  return (
    <main className="home-main">
      <HomeScrollStory>
        <ParallaxHero
          image={heroImage}
          images={heroImages}
          mediaType={heroMediaType}
          video={heroVideo}
        >
          <div className="hero-layout text-white">
            <div className="home-hero-copy">
              <div
                className="home-hero-heritage"
                role="img"
                aria-label="Royal College Union, established 1891"
              >
                <span className="home-hero-heritage-line" aria-hidden="true" />
                <span className="home-hero-crest" aria-hidden="true">
                  <img
                    src="/Logo.png"
                    alt=""
                    width={74}
                    height={100}
                  />
                </span>
                <span className="home-hero-heritage-line" aria-hidden="true" />
                <span className="home-hero-founded">Est. 1891</span>
              </div>
              {homepage?.heroLabel && (
                <p className="home-hero-label">{homepage.heroLabel}</p>
              )}
              <h1 className="home-hero-title">
                <span>{heroTitleParts.lead}</span>
                {heroTitleParts.accent && (
                  <strong>{heroTitleParts.accent}</strong>
                )}
              </h1>
              <p className="home-hero-description">
                {homepage?.heroText ||
                  "Founded in 1891, the Royal College Union brings past pupils together to support Royal College and its students."}
              </p>
              <div className="home-hero-actions">
                <Link className="home-hero-cta" href="/about">
                  About the Union <ActionIcon name="arrow-right" />
                </Link>
              </div>
            </div>
            <HeroMembershipCard />
          </div>
        </ParallaxHero>
        {offers.length > 0 && (
          <OfferScrollScene
            copy={
              <>
                <div className="w-full min-w-0 md:w-auto md:flex-1 lg:max-w-5xl">
                  <p className="section-label">Member benefits</p>
                  <h2 className="home-section-heading home-section-heading--single-line mt-2">
                    <span>RCU Royalty Plus</span>{" "}
                    <strong>Offers</strong>
                  </h2>
                </div>
                <Link
                  href="/services"
                  className="mt-5 inline-flex shrink-0 border-b-2 border-[#e5b634] pb-1 text-sm font-bold text-[#062e67] md:ml-auto md:mt-0"
                >
                  View all offers <ActionIcon name="arrow-right" />
                </Link>
              </>
            }
            visual={<OffersCarousel offers={offers} />}
          />
        )}
        {posts.length > 0 && (
          <section
            data-scroll-section="stories"
            className="home-stories bg-[#f5f7fa] py-20"
          >
            <div data-scroll-stories-content className="max-w-7xl mx-auto px-5">
              <Reveal className="stories-heading mb-10 flex flex-wrap items-end justify-between gap-5">
                <div className="min-w-0 flex-1 lg:max-w-5xl">
                  <p className="section-label">News</p>
                  <h2 className="home-section-heading home-section-heading--single-line mt-2">
                    <span>News from</span>{" "}
                    <strong>the RCU</strong>
                  </h2>
                </div>
                <Link
                  href="/news"
                  className="stories-heading-link ml-auto mt-5 inline-flex shrink-0 border-b-2 border-[#e5b634] pb-1 text-sm font-bold text-[#062e67] md:mt-0"
                >
                  View all news <ActionIcon name="arrow-right" />
                </Link>
              </Reveal>
              <div className="stories-card-deck grid md:grid-cols-3 gap-7">
                {posts.slice(0, 3).map((post) => (
                  <article
                    key={post._id}
                    data-scroll-story-card
                    className="story-news-card news-card bg-white"
                  >
                    <div className="image-zoom h-52 bg-[#062e67]">
                      {post.image && (
                        <img
                          data-scroll-story-image
                          className="w-full h-full object-cover"
                          src={post.image}
                          alt={post.title}
                        />
                      )}
                    </div>
                    <div className="p-6">
                      <p className="section-label">
                        {post.publishedAt
                          ? new Intl.DateTimeFormat("en-GB", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            }).format(new Date(post.publishedAt))
                          : "RCU News"}
                      </p>
                      <h3 className="text-2xl mt-3 leading-snug">
                        {post.title}
                      </h3>
                      <Link
                        href={`/news/${post.slug}`}
                        className="inline-block mt-5 text-sm font-bold text-black"
                      >
                        Read story <ActionIcon name="arrow-right" />
                      </Link>
                    </div>
                  </article>
                ))}
                <Link
                  href="/news"
                  data-scroll-story-card
                  data-story-mobile-only
                  className="stories-see-all-card"
                  aria-label="View all news stories"
                >
                  <span className="stories-see-all-copy">
                    <span className="stories-see-all-action">
                      View all news <ActionIcon name="arrow-right" />
                    </span>
                  </span>
                </Link>
              </div>
            </div>
          </section>
        )}

        {(featuredEvent || latestEmagazine || featuredProject) && (
          <HomeEditorialShowcase
            event={featuredEvent}
            publication={latestEmagazine}
            project={featuredProject}
          />
        )}

        {sponsors.length > 0 && (
          <section className="home-sponsors py-14">
            <div className="mx-auto max-w-7xl px-5">
              <p className="section-label text-center">Community partners</p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-8">
                {sponsors.map((sponsor) => (
                  <a
                    key={sponsor._id}
                    href={sponsor.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl bg-white p-4 shadow-sm transition hover:shadow-md"
                  >
                    <img
                      src={sponsor.logo}
                      alt={sponsor.name}
                      className="h-12 w-32 object-contain"
                    />
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}
      </HomeScrollStory>
    </main>
  );
}
