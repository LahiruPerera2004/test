'use client';

import { useEffect, type ReactNode } from 'react';
import type Lenis from 'lenis';

type SmoothScrollProps = {
  children: ReactNode;
};

export default function SmoothScroll({ children }: SmoothScrollProps) {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduceMotion.matches) return;

    let cancelled = false;
    let lenis: Lenis | null = null;
    let cleanupTicker: (() => void) | undefined;

    const initialise = async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
        import('lenis'),
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);

      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);
      lenis = new Lenis({
        autoRaf: false,
        anchors: true,
        lerp: 0.075,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.9,
      });

      const updateScrollTrigger = () => ScrollTrigger.update();
      const tick = (time: number) => lenis?.raf(time * 1000);

      lenis.on('scroll', updateScrollTrigger);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      ScrollTrigger.refresh();

      cleanupTicker = () => {
        lenis?.off('scroll', updateScrollTrigger);
        gsap.ticker.remove(tick);
        lenis?.destroy();
      };
    };

    void initialise();

    return () => {
      cancelled = true;
      cleanupTicker?.();
    };
  }, []);

  return <>{children}</>;
}
