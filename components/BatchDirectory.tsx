'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { CmsBatch } from '../lib/content';
import ActionIcon from './ActionIcon';

export function BatchDirectory({ batches }: { batches: CmsBatch[] }) {
  const [term, setTerm] = useState('');
  const visibleBatches = useMemo(() => {
    const query = term.trim();
    return !query ? batches : batches.filter((batch) => `${batch.year} ${batch.displayName}`.includes(query));
  }, [batches, term]);

  return (
    <main>
      <section className="page-hero py-24 text-white md:py-32">
        <div className="mx-auto max-w-7xl px-5">
          <h1 className="mt-3 text-5xl md:text-6xl">Batch Directory</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-200">Find Royalists by year and discover the people and projects that keep each batch connected.</p>
        </div>
      </section>
      <section className="py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-5">
        <label className="mt-9 block max-w-lg">
          <span className="text-sm font-bold text-[#062e67]">Find a batch year</span>
          <input value={term} onChange={(event) => setTerm(event.target.value.replace(/\D/g, ''))} inputMode="numeric" type="search" placeholder="For example, 1998" className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base outline-none transition focus:ring-4 focus:ring-[#e5b634]/30" />
        </label>
        <p className="mt-5 text-sm text-slate-500" aria-live="polite">{visibleBatches.length} {visibleBatches.length === 1 ? 'batch' : 'batches'} found</p>
        {visibleBatches.length ? <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleBatches.map((batch) => <Link key={batch._id} href={`/batches/${batch.year}`} className="group rounded-[var(--radius-card)] border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-[#e5b634] hover:shadow-lg focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#b58b18]">
            <p className="section-label">Batch</p>
            <h2 className="mt-2 text-3xl text-[#062e67]">{batch.displayName}</h2>
            <p className="mt-3 text-sm text-slate-600">Explore batch contacts, achievements and approved projects.</p>
            <span className="mt-5 inline-block text-sm font-bold text-[#062e67] group-hover:text-[#b58b18]">View batch <ActionIcon name="arrow-right" /></span>
          </Link>)}
        </div> : <div className="mt-6 rounded-[var(--radius-card)] border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center"><h2 className="text-xl text-[#062e67]">No batch matches “{term}”.</h2><p className="mt-2 text-slate-600">Try a four-digit year, or clear the search to browse every available batch.</p></div>}
      </div>
      </section>
    </main>
  );
}
