'use client';

import { useEffect, useState } from 'react';
import type { CmsOffer } from '../lib/content';

type OffersCarouselProps = {
  offers: CmsOffer[];
};

export default function OffersCarousel({ offers }: OffersCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const hasMultipleOffers = offers.length > 1;

  useEffect(() => {
    if (!hasMultipleOffers || paused) return;

    const interval = window.setInterval(() => {
      setActiveIndex((currentIndex) => (currentIndex + 1) % offers.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [hasMultipleOffers, offers.length, paused]);

  if (!offers.length) return null;

  const previous = () => setActiveIndex((currentIndex) => (currentIndex - 1 + offers.length) % offers.length);
  const next = () => setActiveIndex((currentIndex) => (currentIndex + 1) % offers.length);

  return (
    <div
      aria-label="Royalty Plus offers"
      aria-roledescription="carousel"
      className="relative mx-auto max-w-[420px] lg:mr-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="overflow-hidden rounded-2xl">
        <div
          className="flex transition-transform duration-700 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {offers.map((offer, index) => (
            <article key={offer._id} className="w-full shrink-0" aria-hidden={index !== activeIndex}>
              <div className="relative aspect-square overflow-hidden bg-slate-100">
                {offer.image ? (
                  <img
                    data-rcu-source-image={index === 0 || undefined}
                    className="h-full w-full scale-[1.03] object-cover"
                    src={offer.image}
                    alt={offer.title}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-[#062e67] px-8 text-center text-3xl text-white">
                    {offer.title}
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#031637]/90 via-[#031637]/35 to-transparent p-6 pt-20 text-white">
                  {offer.partner && <p className="text-xs font-bold uppercase tracking-[.18em] text-[#efd77f]">{offer.partner}</p>}
                  <h3 className="mt-2 text-2xl font-serif">{offer.title}</h3>
                  {offer.url && <a className="mt-4 inline-block text-sm font-bold text-white underline underline-offset-4" href={offer.url} target="_blank" rel="noreferrer">View offer</a>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {hasMultipleOffers && (
        <>
          <button type="button" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-[#031637]/75 px-3 py-2 text-lg text-white transition hover:bg-[#031637] focus:outline-2 focus:outline-offset-2 focus:outline-[#e5b634]" onClick={previous} aria-label="Previous offer">‹</button>
          <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-[#031637]/75 px-3 py-2 text-lg text-white transition hover:bg-[#031637] focus:outline-2 focus:outline-offset-2 focus:outline-[#e5b634]" onClick={next} aria-label="Next offer">›</button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2" aria-label="Choose offer">
            {offers.map((offer, index) => (
              <button
                key={offer._id}
                type="button"
                className={`h-2.5 rounded-full transition ${index === activeIndex ? 'w-6 bg-[#e5b634]' : 'w-2.5 bg-white/75 hover:bg-white'}`}
                onClick={() => setActiveIndex(index)}
                aria-label={`Show offer ${index + 1}: ${offer.title}`}
                aria-current={index === activeIndex ? 'true' : undefined}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
