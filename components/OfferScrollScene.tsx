'use client';

import { type ReactNode } from 'react';

type OfferScrollSceneProps = {
  copy: ReactNode;
  visual: ReactNode;
};

export default function OfferScrollScene({ copy, visual }: OfferScrollSceneProps) {
  return (
    <section data-scroll-section="offers" className="offer-scene py-20">
      <div aria-hidden="true" data-scroll-offer-rings className="scroll-ornament scroll-ornament--offer-rings" />
      <div aria-hidden="true" data-scroll-offer-stripes className="scroll-ornament scroll-ornament--offer-stripes" />
      <div className="max-w-7xl mx-auto px-5 grid lg:grid-cols-2 gap-14 items-center">
        <div>{copy}</div>
        <div data-scroll-offer-visual className="offer-scene-visual relative">
          {visual}
        </div>
      </div>
    </section>
  );
}
