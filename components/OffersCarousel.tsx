'use client';

import { useEffect, useState } from 'react';
import type { CmsOffer } from '../lib/content';
import SpotlightCard from './SpotlightCard';

type OffersCarouselProps = {
  offers: CmsOffer[];
};

type CardPosition = 'active' | 'previous' | 'next' | 'hidden';

function getCardPosition(index: number, activeIndex: number, total: number): CardPosition {
  if (index === activeIndex) return 'active';
  if (total === 2 && index === (activeIndex + 1) % total) return 'next';
  if (total > 2 && index === (activeIndex - 1 + total) % total) return 'previous';
  if (total > 2 && index === (activeIndex + 1) % total) return 'next';
  return 'hidden';
}

function ArrowIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d={direction === 'left' ? 'M15 5 8 12l7 7' : 'm9 5 7 7-7 7'} />
    </svg>
  );
}

function ExternalArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

export default function OffersCarousel({ offers }: OffersCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const hasMultipleOffers = offers.length > 1;

  useEffect(() => {
    if (!hasMultipleOffers || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const interval = window.setInterval(() => {
      setActiveIndex((currentIndex) => (currentIndex + 1) % offers.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [hasMultipleOffers, offers.length, paused]);

  useEffect(() => {
    if (activeIndex >= offers.length) setActiveIndex(0);
  }, [activeIndex, offers.length]);

  if (!offers.length) return null;

  const previous = () => setActiveIndex((currentIndex) => (currentIndex - 1 + offers.length) % offers.length);
  const next = () => setActiveIndex((currentIndex) => (currentIndex + 1) % offers.length);

  return (
    <div
      aria-label="Royalty Plus offers"
      aria-roledescription="carousel"
      className="offers-coverflow"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="offers-coverflow-stage">
        {offers.map((offer, index) => {
          const position = getCardPosition(index, activeIndex, offers.length);
          const isActive = position === 'active';

          return (
            <SpotlightCard
              key={offer._id}
              className={`offer-coverflow-card is-${position}`}
              aria-hidden={!isActive}
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${offers.length}`}
              spotlightColor="rgba(239, 215, 127, 0.34)"
            >
              {offer.image ? (
                <img
                  data-rcu-source-image={index === 0 || undefined}
                  className="offer-coverflow-image"
                  src={offer.image}
                  alt={offer.title}
                  loading={index === 0 ? 'eager' : 'lazy'}
                />
              ) : (
                <div className="offer-coverflow-fallback" aria-hidden="true">RCU</div>
              )}
              <div className="offer-coverflow-shade" aria-hidden="true" />
              {isActive && hasMultipleOffers && (
                <>
                  <button type="button" className="offer-coverflow-card-arrow is-left" onClick={previous} aria-label="Previous offer">
                    <ArrowIcon direction="left" />
                  </button>
                  <button type="button" className="offer-coverflow-card-arrow is-right" onClick={next} aria-label="Next offer">
                    <ArrowIcon direction="right" />
                  </button>
                </>
              )}
              <div className="offer-coverflow-content">
                {offer.partner && <p className="offer-coverflow-partner"><span aria-hidden="true" />{offer.partner}</p>}
                <h3>{offer.title}</h3>
                {offer.summary && <p className="offer-coverflow-summary">{offer.summary}</p>}
                {offer.url && (
                  <a
                    className="offer-coverflow-action"
                    href={offer.url}
                    target="_blank"
                    rel="noreferrer"
                    tabIndex={isActive ? 0 : -1}
                  >
                    <span className="offer-coverflow-action-icon"><ExternalArrowIcon /></span>
                    View offer
                  </a>
                )}
              </div>
            </SpotlightCard>
          );
        })}
      </div>

    </div>
  );
}
