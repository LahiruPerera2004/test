import Reveal from '../../../components/Reveal';
import { getEmagazines } from '../../../lib/content';

export const dynamic = 'force-dynamic';

function issueDate(value: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-GB', options).format(new Date(value));
}

export default async function GalleryContent() {
  const emagazines = await getEmagazines();
  const latestEmagazine = emagazines[0];

  return (
    <main>
      <section className="emagazine-archive-hero py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-5 grid lg:grid-cols-[1.05fr_.95fr] gap-12 items-center">
          <Reveal>
            <p className="section-label text-[#e5c24a]">RCU &amp; ORGACO</p>
            <h1 className="text-5xl md:text-6xl leading-[1.02] mt-4 text-white">SERVE<br />eMagazine</h1>
            <p className="mt-6 max-w-xl text-slate-200 leading-8">The RCU and ORGACO e-Bulletin brings the people, projects, stories, and service of the global Royalist community together in one place.</p>
            {latestEmagazine && <a className="btn-primary mt-8" href={latestEmagazine.readingUrl} target="_blank" rel="noreferrer">Read the latest issue <span>↗</span></a>}
          </Reveal>
          {latestEmagazine && <Reveal delay={0.1} className="emagazine-latest-cover">
            <a href={latestEmagazine.readingUrl} target="_blank" rel="noreferrer" aria-label={`Read ${latestEmagazine.title}`}>
              <img src={latestEmagazine.coverImage} alt={`${latestEmagazine.title} cover`} />
            </a>
            <p>{issueDate(latestEmagazine.issueDate, { month: 'long', year: 'numeric' })} edition</p>
          </Reveal>}
        </div>
      </section>

      <section className="emagazine-archive py-20">
        <div className="max-w-7xl mx-auto px-5">
          <Reveal className="flex flex-wrap items-end justify-between gap-5 mb-10">
            <div>
              <p className="section-label">The archive</p>
              <h2 className="text-4xl mt-2">Read every edition of SERVE.</h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-slate-600">A growing record of Royalist news, achievements, community work, and the people behind it.</p>
          </Reveal>
          {emagazines.length > 0 ? <div className="emagazine-edition-grid">
            {emagazines.map((emagazine, index) => (
              <Reveal key={emagazine._id} delay={Math.min(index * 0.04, 0.2)}>
                <a className="emagazine-edition" href={emagazine.readingUrl} target="_blank" rel="noreferrer">
                  <span className="emagazine-edition-number">{String(index + 1).padStart(2, '0')}</span>
                  <span className="emagazine-edition-year">{issueDate(emagazine.issueDate, { year: 'numeric' })}</span>
                  <h3>{emagazine.title}</h3>
                  <span className="emagazine-edition-action">Read issue <span>↗</span></span>
                </a>
              </Reveal>
            ))}
          </div> : <p className="text-slate-600">SERVE editions will appear here when they are published in the CMS.</p>}
        </div>
      </section>
    </main>
  );
}
