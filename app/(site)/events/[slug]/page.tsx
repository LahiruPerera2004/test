import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getEvent } from "../../../../lib/content";
import ActionIcon from "../../../../components/ActionIcon";
import PageHeroBackground from "../../../../components/PageHeroBackground";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const event = await getEvent((await params).slug);
  return event
    ? {
        title: `${event.title} | RCU Events`,
        description: event.description,
        alternates: { canonical: `/events/${event.slug}` },
      }
    : {};
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const event = await getEvent((await params).slug);
  if (!event) notFound();

  const date = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(event.startDate));

  return (
    <main>
      <section
        className="page-hero py-24 text-white md:py-32"
        style={
          event.image
            ? {
                backgroundImage: `linear-gradient(rgba(3,27,61,.78),rgba(3,27,61,.82)), url(${event.image})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
      >
        <PageHeroBackground />
        <div className="mx-auto max-w-4xl px-5">
          <h1 className="mt-3 text-5xl md:text-6xl">{event.title}</h1>
        </div>
      </section>
      <section className="mx-auto grid max-w-5xl gap-12 px-5 py-16 md:grid-cols-[.7fr_1.3fr]">
        <aside className="rounded-2xl bg-slate-50 p-6">
          <h2 className="text-xl text-[#062e67]">Event details</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div>
              <dt className="font-bold text-[#062e67]">Date</dt>
              <dd className="mt-1 text-slate-600">{date}</dd>
            </div>
            {event.startTime && (
              <div>
                <dt className="font-bold text-[#062e67]">Time</dt>
                <dd className="mt-1 text-slate-600">
                  {event.startTime}
                  {event.endTime ? ` – ${event.endTime}` : ""}
                </dd>
              </div>
            )}
            <div>
              <dt className="font-bold text-[#062e67]">Location</dt>
              <dd className="mt-1 text-slate-600">{event.location}</dd>
            </div>
            {event.organiser && (
              <div>
                <dt className="font-bold text-[#062e67]">Organiser</dt>
                <dd className="mt-1 text-slate-600">{event.organiser}</dd>
              </div>
            )}
          </dl>
          <a href={`/events/${event.slug}/calendar.ics`} className="btn-primary mt-7">
            Add to calendar <ActionIcon name="arrow-down" />
          </a>
        </aside>
        <article>
          <p className="whitespace-pre-line text-lg leading-9 text-slate-700">
            {event.description}
          </p>
          {event.eventUrl && (
            <a
              href={event.eventUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-primary mt-8"
            >
              Event registration <ActionIcon name="external-link" />
            </a>
          )}
          <p className="mt-10">
            <Link href="/events" className="font-bold text-[#062e67] underline">
              Back to all events
            </Link>
          </p>
        </article>
      </section>
    </main>
  );
}
