import Link from "next/link";
import type { CmsEmagazine, CmsEvent, CmsProject } from "../lib/content";
import ActionIcon from "./ActionIcon";
import Reveal from "./Reveal";

type HomeEditorialShowcaseProps = {
  event?: CmsEvent;
  publication?: CmsEmagazine;
  project?: CmsProject;
};

const eventDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const publicationDateFormatter = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
});

const projectCategoryLabels: Record<CmsProject["category"], string> = {
  infrastructure: "Infrastructure",
  service: "Service project",
  social: "Social service",
};

const editorialLinkClass =
  "mt-5 inline-flex min-h-11 shrink-0 items-center border-b-2 border-[#e5b634] pb-1 text-sm font-bold text-[#062e67] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#b58b18]";

function formatEventDate(event: CmsEvent) {
  const start = new Date(event.startDate);
  if (!event.endDate) return eventDateFormatter.format(start);

  const end = new Date(event.endDate);
  return start.getMonth() === end.getMonth()
    ? `${start.toLocaleDateString("en-GB", { day: "numeric" })}–${eventDateFormatter.format(end)}`
    : `${eventDateFormatter.format(start)} – ${eventDateFormatter.format(end)}`;
}

function EditorialVisual({
  alt,
  image,
  kind,
}: {
  alt: string;
  image?: string;
  kind: "event" | "publication" | "project";
}) {
  return (
    <div className={`home-editorial-visual home-editorial-visual--${kind}`}>
      {image ? (
        <img src={image} alt={alt} loading="lazy" decoding="async" />
      ) : (
        <div
          className={`home-editorial-placeholder home-editorial-placeholder--${kind}`}
          role="img"
          aria-label={alt}
        >
          <span aria-hidden="true">RCU</span>
        </div>
      )}
    </div>
  );
}

export default function HomeEditorialShowcase({
  event,
  publication,
  project,
}: HomeEditorialShowcaseProps) {
  return (
    <div className="home-editorial-sequence">
      {event && (
        <section
          data-scroll-section="events"
          className="home-editorial home-editorial--events"
          aria-labelledby="home-events-title"
        >
          <div className="home-editorial-shell home-editorial-shell--events">
            <Reveal className="home-editorial-media" repeat>
              <EditorialVisual
                kind="event"
                image={event.image}
                alt={event.title}
              />
            </Reveal>

            <Reveal delay={0.08} className="home-editorial-copy" repeat>
              <p className="section-label">Events</p>
              <h2
                id="home-events-title"
                className="home-section-heading home-editorial-title"
              >
                <span>Events for</span>{" "}
                <strong>Royalists</strong>
              </h2>
              <p className="home-editorial-intro">
                Find reunions, forums and other RCU events.
              </p>

              <div className="home-editorial-card home-editorial-card--dark">
                <p className="home-editorial-card-label">Upcoming event</p>
                <h3>{event.title}</h3>
                <p>{formatEventDate(event)} · {event.location}</p>
              </div>

              <Link
                className={editorialLinkClass}
                href="/events"
              >
                View all events <ActionIcon name="arrow-right" />
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      {publication && (
        <section
          data-scroll-section="magazine"
          className="home-editorial home-editorial--publications"
          aria-labelledby="home-publications-title"
        >
          <div className="home-editorial-shell home-editorial-shell--publications">
            <Reveal className="home-editorial-copy" repeat>
              <p className="section-label">Publications</p>
              <h2
                id="home-publications-title"
                className="home-section-heading home-editorial-title"
              >
                <span>RCU</span>{" "}
                <strong>publications</strong>
              </h2>
              <p className="home-editorial-intro">
                Read RCU magazines, reports and stories from Royal College.
              </p>

              <div className="home-editorial-card home-editorial-card--light">
                <p className="home-editorial-card-label">Latest publication</p>
                <h3>{publication.title}</h3>
                <p>Published {publicationDateFormatter.format(new Date(publication.issueDate))}</p>
              </div>

              <Link className={editorialLinkClass} href="/publications">
                View all publications <ActionIcon name="arrow-right" />
              </Link>
            </Reveal>

            <Reveal delay={0.08} className="home-editorial-media" repeat>
              <EditorialVisual
                kind="publication"
                image={publication.coverImage}
                alt={`${publication.title} cover`}
              />
            </Reveal>
          </div>
        </section>
      )}

      {project && (
        <section
          data-scroll-section="projects"
          className="home-editorial home-editorial--projects"
          aria-labelledby="home-projects-title"
        >
          <div className="home-editorial-shell home-editorial-shell--projects">
            <Reveal className="home-editorial-media" repeat>
              <EditorialVisual
                kind="project"
                image={project.image}
                alt={project.title}
              />
            </Reveal>

            <Reveal delay={0.08} className="home-editorial-copy" repeat>
              <p className="section-label">Projects</p>
              <h2
                id="home-projects-title"
                className="home-section-heading home-editorial-title"
              >
                <span>RCU</span>{" "}
                <strong>projects</strong>
              </h2>
              <p className="home-editorial-intro">
                See how Royalists support the College and the wider community.
              </p>

              <div className="home-editorial-card home-editorial-card--project">
                <p className="home-editorial-card-label">
                  {projectCategoryLabels[project.category]}{project.projectYear ? ` · ${project.projectYear}` : ""}
                </p>
                <h3>{project.title}</h3>
                {project.summary && <p>{project.summary}</p>}
              </div>

              <Link
                className={editorialLinkClass}
                href="/projects"
              >
                View all projects <ActionIcon name="arrow-right" />
              </Link>
            </Reveal>
          </div>
        </section>
      )}
    </div>
  );
}
