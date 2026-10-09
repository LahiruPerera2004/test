'use client';

import { useMemo, useState } from 'react';

type EventItem = {
  title: string;
  startDate: string;
  endDate?: string;
  location: string;
  description: string;
};

const events: EventItem[] = [
  {
    title: 'Edex Mid Year Expo 2026',
    startDate: '2026-09-05',
    endDate: '2026-09-06',
    location: 'BMICH, Colombo',
    description: 'The RCU’s EDEX Mid Year Expo bringing students, parents and education partners together.',
  },
  {
    title: '80th Bradby Shield',
    startDate: '2026-07-25',
    location: 'Kandy',
    description: 'The second leg of the annual Royal–Trinity rugby encounter.',
  },
  {
    title: '80th Bradby Shield',
    startDate: '2026-07-11',
    location: 'Colombo',
    description: 'The first leg of the annual Royal–Trinity rugby encounter.',
  },
];

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

function eventDate(event: EventItem) {
  const start = new Date(`${event.startDate}T00:00:00`);
  if (!event.endDate) return dateFormat.format(start);

  const end = new Date(`${event.endDate}T00:00:00`);
  return start.getMonth() === end.getMonth()
    ? `${start.toLocaleDateString('en-GB', { day: 'numeric' })}–${dateFormat.format(end)}`
    : `${dateFormat.format(start)} – ${dateFormat.format(end)}`;
}

function isUpcoming(event: EventItem) {
  return new Date(`${event.endDate || event.startDate}T23:59:59`) >= new Date();
}

export function EventsScreen() {
  const [view, setView] = useState<'upcoming' | 'past'>('upcoming');
  const [query, setQuery] = useState('');
  const matchingEvents = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return events.filter((event) => {
      const matchesView = view === 'upcoming' ? isUpcoming(event) : !isUpcoming(event);
      return matchesView && (!term || `${event.title} ${event.location} ${event.description}`.toLocaleLowerCase().includes(term));
    });
  }, [query, view]);

  return <main>
    <section className="events-hero py-24 text-white md:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <p className="section-label text-[#efd77f]">Royal College Union</p>
        <h1 className="mt-3 text-5xl md:text-6xl">Events</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-200">Discover the occasions, traditions and community gatherings that bring the Royal College family together.</p>
      </div>
    </section>

    <section className="events-content py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-5">
        <div className="events-search-panel rounded-2xl border p-5 md:flex md:items-end md:justify-between md:gap-8 md:p-7">
          <div>
            <p className="section-label">Find an event</p>
            <h2 className="mt-2 text-3xl text-[#062e67]">Events search and views</h2>
          </div>
          <label className="mt-5 block w-full md:mt-0 md:max-w-md">
            <span className="sr-only">Search events</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} type="search" placeholder="Search by event or location" className="events-search w-full rounded-xl border px-4 py-3 outline-none transition focus:ring-4 focus:ring-[#e5b634]/20" />
          </label>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-300 pb-5">
          <div className="events-tabs inline-flex rounded-xl p-1" aria-label="Event view">
            <button type="button" onClick={() => setView('upcoming')} aria-pressed={view === 'upcoming'} className={`events-tab rounded-lg px-5 py-2 text-sm font-bold transition ${view === 'upcoming' ? 'is-active' : ''}`}>Upcoming</button>
            <button type="button" onClick={() => setView('past')} aria-pressed={view === 'past'} className={`events-tab rounded-lg px-5 py-2 text-sm font-bold transition ${view === 'past' ? 'is-active' : ''}`}>Past events</button>
          </div>
          <p className="text-sm text-slate-500">{matchingEvents.length} {matchingEvents.length === 1 ? 'event' : 'events'} found</p>
        </div>

        <div className="mt-10">
          <p className="section-label">{view === 'upcoming' ? 'Coming up' : 'Our recent gatherings'}</p>
          <h2 className="events-heading mt-2 text-4xl">{view === 'upcoming' ? 'Upcoming events' : 'Latest past events'}</h2>
          {matchingEvents.length ? <div className="mt-8 grid gap-5 md:grid-cols-3">{matchingEvents.map((event) => <article key={`${event.title}-${event.startDate}`} className="events-card border p-6 transition hover:-translate-y-1 hover:border-[#e5b634] hover:shadow-xl"><p className="text-sm font-extrabold uppercase tracking-[.12em] text-[#b58b18]">{eventDate(event)}</p><h3 className="events-heading mt-4 text-2xl leading-tight">{event.title}</h3><p className="mt-3 text-sm font-bold text-slate-500">{event.location}</p><p className="mt-4 leading-7 text-slate-600">{event.description}</p></article>)}</div> : <div className="events-empty mt-8 border border-dashed px-6 py-14 text-center"><p className="events-heading text-xl font-bold">{view === 'upcoming' ? 'There are no upcoming events.' : 'No past events match your search.'}</p><p className="mt-2 text-slate-600">Please check back soon for the next RCU gathering.</p></div>}
        </div>
      </div>
    </section>
  </main>;
}
