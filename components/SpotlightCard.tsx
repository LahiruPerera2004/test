'use client';

import { useRef, type ComponentPropsWithoutRef, type CSSProperties, type PointerEventHandler } from 'react';

type SpotlightCardProps = ComponentPropsWithoutRef<'article'> & {
  spotlightColor?: string;
};

/**
 * Adapted from React Bits' Spotlight Card: a lightweight, CSS-variable-driven
 * spotlight that follows a mouse pointer without triggering React re-renders.
 */
export default function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(229, 182, 52, 0.32)',
  onPointerMove,
  style,
  ...props
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLElement>(null);

  const handlePointerMove: PointerEventHandler<HTMLElement> = (event) => {
    onPointerMove?.(event);

    if (event.pointerType !== 'mouse' || !cardRef.current) return;

    const bounds = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty('--mouse-x', `${event.clientX - bounds.left}px`);
    cardRef.current.style.setProperty('--mouse-y', `${event.clientY - bounds.top}px`);
  };

  return (
    <article
      {...props}
      ref={cardRef}
      className={`card-spotlight ${className}`}
      onPointerMove={handlePointerMove}
      style={{ '--spotlight-color': spotlightColor, ...style } as CSSProperties}
    >
      {children}
    </article>
  );
}
