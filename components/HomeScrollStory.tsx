'use client';

import { useEffect, useRef, type ReactNode } from 'react';

type HomeScrollStoryProps = {
  children: ReactNode;
};

export default function HomeScrollStory({ children }: HomeScrollStoryProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktopViewport = window.matchMedia('(min-width: 768px)').matches;
    if (reducedMotion || !desktopViewport || !rootRef.current) return;

    let cancelled = false;
    let revert: (() => void) | undefined;

    const initialise = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);

      if (cancelled || !rootRef.current) return;

      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.context(() => {
        const scene = (selector: string, animation: gsap.TweenVars) => {
          const targets = rootRef.current?.querySelectorAll<HTMLElement>(selector) ?? [];

          targets.forEach((target) => {
            const section = target.closest<HTMLElement>('[data-scroll-section]');
            if (!section) return;

            gsap.fromTo(target, animation.from as gsap.TweenVars, {
              ...animation.to as gsap.TweenVars,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.1,
              },
            });
          });
        };

        scene('[data-scroll-offer-visual]', {
          from: { rotate: 1.2, scale: 0.94, y: 76 },
          to: { rotate: -0.6, scale: 1, y: -28 },
        });
        scene('[data-scroll-offer-rings]', {
          from: { x: 34, y: 70, rotate: -8 },
          to: { x: -28, y: -84, rotate: 9 },
        });
        scene('[data-scroll-offer-stripes]', {
          from: { xPercent: 10, y: 90, rotate: -7 },
          to: { xPercent: -12, y: -90, rotate: 6 },
        });
        scene('[data-scroll-stories-orb]', {
          from: { x: 62, y: 92, rotate: -12 },
          to: { x: -54, y: -104, rotate: 10 },
        });
        scene('[data-scroll-story-image]', {
          from: { yPercent: 8, scale: 1.12 },
          to: { yPercent: -8, scale: 1.03 },
        });

        const storiesSection = rootRef.current?.querySelector<HTMLElement>('[data-scroll-section="stories"]');
        const storyCards = storiesSection?.querySelectorAll<HTMLElement>('[data-scroll-story-card]') ?? [];

        if (storiesSection && storyCards.length) {
          const storiesTimeline = gsap.timeline({
            defaults: { ease: 'sine.inOut' },
            scrollTrigger: {
              trigger: storiesSection,
              // Keep the pinned headline clear of the floating fixed header.
              start: 'top top+=104',
              end: () => `+=${storyCards.length * window.innerHeight * 0.85}`,
              pin: true,
              pinSpacing: true,
              anticipatePin: 2,
              invalidateOnRefresh: true,
              scrub: 1.2,
            },
          });

          storiesTimeline.fromTo(storyCards, {
            autoAlpha: 0,
            y: 116,
            rotateX: 6,
            transformOrigin: '50% 100%',
          }, {
            autoAlpha: 1,
            y: 0,
            rotateX: 0,
            duration: 1,
            stagger: 1.05,
          }, 0.18);
        }

        scene('[data-scroll-magazine-orbit]', {
          from: { x: 76, y: 92, rotate: -13, scale: 0.9 },
          to: { x: -68, y: -116, rotate: 14, scale: 1.08 },
        });
        scene('[data-scroll-magazine-rays]', {
          from: { xPercent: 12, y: 84, rotate: -8 },
          to: { xPercent: -10, y: -100, rotate: 7 },
        });
        scene('[data-scroll-magazine-cover]', {
          from: { y: 68, rotate: -5, scale: 0.92 },
          to: { y: -42, rotate: 0.5, scale: 1.03 },
        });
        scene('[data-scroll-magazine-shine]', {
          from: { xPercent: -120, rotate: 12 },
          to: { xPercent: 120, rotate: 12 },
        });
      }, rootRef);

      ScrollTrigger.refresh();
      revert = () => context.revert();
    };

    void initialise();

    return () => {
      cancelled = true;
      revert?.();
    };
  }, []);

  return <div ref={rootRef} className="home-scroll-story">{children}</div>;
}
