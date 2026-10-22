import Link from "next/link";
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
  type CmsProject,
} from "../../lib/content";

export const dynamic = "force-dynamic";

const eventDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function formatEventDate(event: CmsEvent) {
  const start = new Date(event.startDate);
  if (!event.endDate) return eventDateFormatter.format(start);

  const end = new Date(event.endDate);
  return start.getMonth() === end.getMonth()
    ? `${start.toLocaleDateString("en-GB", { day: "numeric" })}–${eventDateFormatter.format(end)}`
    : `${eventDateFormatter.format(start)} – ${eventDateFormatter.format(end)}`;
}

function isUpcomingEvent(event: CmsEvent) {
  const end = new Date(event.endDate || event.startDate);
  end.setHours(23, 59, 59, 999);
  return end >= new Date();
}

const projectCategoryLabels: Record<CmsProject["category"], string> = {
  infrastructure: "Infrastructure",
  service: "Service project",
  social: "Social service",
};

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
  const latestEmagazine = emagazines[0];
  const upcomingEvents = events
    .filter(isUpcomingEvent)
    .sort(
      (first, second) =>
        new Date(first.startDate).getTime() -
        new Date(second.startDate).getTime(),
    )
    .slice(0, 3);
  const featuredProjects = projects.slice(0, 3);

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
            <div className="max-w-2xl">
              <p className="home-hero-label mt-5 text-sm text-[#efd77f] font-bold">
                {homepage?.heroLabel ||
                  "Welcome To the official website of the"}
              </p>
              <h1 className="text-5xl md:text-7xl leading-[.98] mt-5">
                {homepage?.heroTitle || "Royal College Union"}
              </h1>
              <p className="text-lg leading-relaxed mt-7 text-slate-200 max-w-xl">
                {homepage?.heroText ||
                  "The Royal College Union (RCU) is the Official Alumni Association of the past pupils of Royal College and was established in 1891. The Union played its part in no small measure to make Royal College what it is today…"}
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link className="btn-primary" href="/about">
                  Read more <ActionIcon name="arrow-right" />
                </Link>
              </div>
            </div>
            <HeroMembershipCard />
          </div>
        </ParallaxHero>
        <OfferScrollScene
          copy={
            <>
              <div className="w-full min-w-0 md:w-auto md:flex-1 lg:max-w-5xl">
                <p className="section-label">Member benefits</p>
                <h2 className="mt-2 text-4xl">RCU Royalty Plus Offers</h2>
              </div>
              <Link
                href="/services"
                className="mt-5 inline-flex shrink-0 border-b-2 border-[#e5b634] pb-1 text-sm font-bold text-[#062e67] md:ml-auto md:mt-0"
              >
                Explore more offers <ActionIcon name="arrow-right" />
              </Link>
            </>
          }
          visual={<OffersCarousel offers={offers} />}
        />
        {posts.length > 0 && (
          <section
            data-scroll-section="stories"
            className="home-stories bg-[#f5f7fa] py-20"
          >
            <div data-scroll-stories-content className="max-w-7xl mx-auto px-5">
              <Reveal className="stories-heading mb-10 flex flex-wrap items-end justify-between gap-5">
                <div className="min-w-0 flex-1 lg:max-w-5xl">
                  <p className="section-label">News</p>
                  <h2 className="text-4xl mt-2">
                    Insights, Updates, and Perspectives from the Royal College
                    Community.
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

        {latestEmagazine && (
          <section
            data-scroll-section="magazine"
            className="home-magazine py-20"
          >
            <div
              aria-hidden="true"
              data-scroll-magazine-rays
              className="scroll-ornament scroll-ornament--magazine-rays"
            />
            <div className="max-w-7xl mx-auto px-5">
              <Reveal className="max-w-2xl">
                <p className="section-label">RCU &amp; ORGACO</p>
                <h2 className="text-4xl mt-2">SERVE eMagazine</h2>
              </Reveal>
              <Reveal delay={0.08} className="emagazine-feature mt-10">
                <a
                  className="emagazine-cover"
                  href={latestEmagazine.readingUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Read ${latestEmagazine.title}`}
                >
                  <span className="emagazine-cover-motion">
                    <img
                      data-scroll-magazine-cover
                      src={latestEmagazine.coverImage}
                      alt={`${latestEmagazine.title} cover`}
                    />
                  </span>
                  <span
                    aria-hidden="true"
                    data-scroll-magazine-shine
                    className="magazine-cover-shine"
                  />
                </a>
                <div className="emagazine-copy">
                  <p className="section-label">
                    Latest edition ·{" "}
                    {new Intl.DateTimeFormat("en-GB", {
                      month: "long",
                      year: "numeric",
                    }).format(new Date(latestEmagazine.issueDate))}
                  </p>
                  <h3 className="text-4xl md:text-5xl leading-tight mt-3">
                    {latestEmagazine.title}
                  </h3>
                  {latestEmagazine.summary && (
                    <p className="mt-6 max-w-xl leading-8 text-slate-600">
                      {latestEmagazine.summary}
                    </p>
                  )}
                  <div className="mt-8 flex flex-wrap items-center gap-5">
                    <a
                      className="btn-primary"
                      href={latestEmagazine.readingUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View latest magazine <ActionIcon name="external-link" />
                    </a>
                    <Link
                      href="/publications"
                      className="emagazine-archive-link"
                    >
                      View all editions <ActionIcon name="arrow-right" />
                    </Link>
                  </div>
                </div>
              </Reveal>
            </div>
          </section>
        )}

        {upcomingEvents.length > 0 && (
          <section data-scroll-section="events" className="home-events py-20">
            <div className="mx-auto max-w-7xl px-5">
              <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-5">
                <div>
                  <p className="section-label">Coming up</p>
                  <h2 className="mt-2 text-4xl">Upcoming events</h2>
                </div>
                <Link
                  href="/events"
                  className="inline-flex border-b-2 border-[#e5b634] pb-1 text-sm font-bold text-[#062e67]"
                >
                  View all events <ActionIcon name="arrow-right" />
                </Link>
              </Reveal>

              <div className="grid gap-5 md:grid-cols-3">
                {upcomingEvents.map((event) => (
                  <article
                    key={event._id}
                    className="events-card overflow-hidden border transition hover:-translate-y-1 hover:border-[#e5b634] hover:shadow-xl"
                  >
                    {event.image && (
                      <img
                        className="h-48 w-full object-cover"
                        src={event.image}
                        alt={event.title}
                      />
                    )}
                    <div className="p-6">
                      <p className="text-sm font-extrabold uppercase tracking-[.12em] text-[#b58b18]">
                        {formatEventDate(event)}
                      </p>
                      <h3 className="events-heading mt-4 text-2xl leading-tight">
                        {event.title}
                      </h3>
                      <p className="mt-3 text-sm font-bold text-slate-500">
                        {event.location}
                      </p>
                      <p className="mt-4 line-clamp-3 leading-7 text-slate-600">
                        {event.description}
                      </p>
                      <Link
                        className="mt-5 inline-flex text-sm font-bold text-[#062e67] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b58b18]"
                        href={`/events/${event.slug}`}
                      >
                        Event details
                        <ActionIcon name="arrow-right" className="ml-2" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {featuredProjects.length > 0 && (
          <section
            data-scroll-section="projects"
            className="home-projects py-20"
          >
            <div className="mx-auto max-w-7xl px-5">
              <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-5">
                <div>
                  <p className="section-label">Community impact</p>
                  <h2 className="mt-2 text-4xl">Projects</h2>
                </div>
                <Link
                  href="/projects"
                  className="inline-flex border-b-2 border-[#e5b634] pb-1 text-sm font-bold text-[#062e67]"
                >
                  View all projects <ActionIcon name="arrow-right" />
                </Link>
              </Reveal>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featuredProjects.map((project) => (
                  <Link
                    key={project._id}
                    href={`/projects/${encodeURIComponent(project.slug)}`}
                    className="overflow-hidden rounded-[var(--radius-card)] border border-slate-200 bg-white transition hover:-translate-y-1 hover:border-[#e5b634] hover:shadow-lg focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#b58b18]"
                  >
                    {project.image && (
                      <img
                        src={project.image}
                        alt=""
                        className="h-48 w-full object-cover"
                      />
                    )}
                    <div className="p-6">
                      <p className="section-label">
                        {projectCategoryLabels[project.category]}
                        {project.projectYear && ` · ${project.projectYear}`}
                      </p>
                      <h3 className="mt-3 text-2xl text-[#062e67]">
                        {project.title}
                      </h3>
                      <p className="mt-3 line-clamp-3 leading-7 text-slate-600">
                        {project.summary}
                      </p>
                      <span className="mt-5 inline-block text-sm font-bold text-[#062e67]">
                        View project <ActionIcon name="arrow-right" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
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
