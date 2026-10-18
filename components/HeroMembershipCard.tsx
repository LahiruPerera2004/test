'use client';

import Link from 'next/link';
import { useRef, type PointerEventHandler } from 'react';
import ActionIcon from './ActionIcon';

export default function HeroMembershipCard() {
  const cardRef = useRef<HTMLElement>(null);

  const handlePointerMove: PointerEventHandler<HTMLElement> = (event) => {
    if (event.pointerType !== 'mouse' || !cardRef.current) return;

    const bounds = cardRef.current.getBoundingClientRect();
    const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
    const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;

    cardRef.current.style.transform = `perspective(900px) rotateX(${(-vertical * 7).toFixed(2)}deg) rotateY(${(horizontal * 8).toFixed(2)}deg)`;
  };

  const resetTilt = () => {
    cardRef.current?.style.removeProperty('transform');
  };

  return (
    <aside
      ref={cardRef}
      className="hero-membership hero-membership--tilt"
      aria-label="Royal College Union membership benefits"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
    >
      <p className="hero-membership-eyebrow">Membership</p>
      <h2>Join the RCU</h2>
      <p className="hero-membership-intro">Stay connected to a lifelong Royalist community and the causes that shape Royal College.</p>
      <ul className="hero-membership-benefits">
        <li><ActionIcon name="sparkles" /> Royalty Plus member offers</li>
        <li><ActionIcon name="sparkles" /> Events, news and community connections</li>
        <li><ActionIcon name="sparkles" /> Support for College initiatives</li>
      </ul>
      <Link href="/member" className="hero-membership-link">Explore membership <ActionIcon name="arrow-right" /></Link>
    </aside>
  );
}
