'use client';

import { useEffect, useRef, type ReactNode } from 'react';

type HomeScrollStoryProps = {
  children: ReactNode;
};

export default function HomeScrollStory({ children }: HomeScrollStoryProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !root) return;

    let cancelled = false;
    let revert: (() => void) | undefined;

    const initialise = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);

      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);
      root.classList.add('is-scroll-motion-ready');
      let media: ReturnType<typeof gsap.matchMedia> | undefined;
      const context = gsap.context(() => {
        const scene = (selector: string, animation: gsap.TweenVars) => {
          const targets = root.querySelectorAll<HTMLElement>(selector);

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

        const storiesSection = root.querySelector<HTMLElement>('[data-scroll-section="stories"]');
        const storyCards = storiesSection?.querySelectorAll<HTMLElement>('[data-scroll-story-card]:not([data-story-mobile-only])') ?? [];
        const mobileStoryCards = storiesSection?.querySelectorAll<HTMLElement>('[data-scroll-story-card]') ?? [];
        const storyImages = storiesSection?.querySelectorAll<HTMLElement>('[data-scroll-story-image]') ?? [];
        const storiesDeck = storiesSection?.querySelector<HTMLElement>('.stories-card-deck');
        const storiesOrb = storiesSection?.querySelector<HTMLElement>('[data-scroll-stories-orb]');

        media = gsap.matchMedia();

        // Preserve the richer page-wide scenes for tablet and desktop only.
        media.add('(min-width: 768px)', () => {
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
        });

        // Phones build a four-card fan while the user scrolls through one short scene.
        media.add('(max-width: 767px)', () => {
          if (!storiesDeck || !mobileStoryCards.length) return;

          const fanX = [-28, -10, 10, 28];
          const fanY = [24, 12, 7, 18];
          const fanRotation = [-7, -2.5, 2.5, 7];
          const firstCard = mobileStoryCards[0];
          const cardSequenceDuration = 0.12 + Math.max(mobileStoryCards.length - 2, 0) * 0.78 + 0.9;
          const mobileTimeline = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: storiesSection,
              // Stop before the heading reaches the fixed mobile navbar.
              start: 'top top+=84',
              end: () => `+=${Math.round(Math.max(window.innerHeight * 2.2, mobileStoryCards.length * window.innerHeight * 0.55))}`,
              pin: storiesSection,
              pinSpacing: true,
              // Lenis already advances scrolling on GSAP's animation frame.
              // Do not pin early; let the smooth approach reach the stop point first.
              anticipatePin: 0,
              invalidateOnRefresh: true,
              scrub: 0.75,
            },
          });

          mobileStoryCards.forEach((card, index) => {
            gsap.set(card, {
              zIndex: index + 1,
              transformOrigin: '50% 92%',
            });

            if (index === 0) {
              gsap.set(card, {
                autoAlpha: 1,
                x: 0,
                y: 0,
                rotate: 0,
                scale: 1,
              });
              return;
            }

            mobileTimeline.fromTo(card, {
              autoAlpha: 0,
              x: 0,
              y: 168,
              rotate: index % 2 === 0 ? -1.5 : 1.5,
              scale: 0.88,
            }, {
              autoAlpha: 1,
              x: fanX[index] ?? 0,
              y: fanY[index] ?? 0,
              rotate: fanRotation[index] ?? 0,
              scale: index === mobileStoryCards.length - 1 ? 1 : 0.97,
              duration: 0.9,
            }, 0.12 + (index - 1) * 0.78);
          });

          if (firstCard) {
            mobileTimeline.to(firstCard, {
              x: fanX[0],
              y: fanY[0],
              rotate: fanRotation[0],
              scale: 0.97,
              duration: 0.9,
            }, 0.12);
          }

          if (storyImages.length) {
            mobileTimeline.fromTo(storyImages, {
              yPercent: 5,
              scale: 1.07,
            }, {
              yPercent: -5,
              scale: 1.02,
              duration: cardSequenceDuration,
            }, 0);
          }
        });

        // Tablets get a shorter, softer pinned sequence with no 3D rotation.
        media.add('(min-width: 768px) and (max-width: 1023px)', () => {
          if (!storiesSection || !storyCards.length) return;

          const tabletTimeline = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: storiesSection,
              start: 'top top+=88',
              end: () => `+=${Math.round(Math.max(window.innerHeight * 1.4, storyCards.length * window.innerHeight * 0.45))}`,
              pin: true,
              pinSpacing: true,
              anticipatePin: 0,
              invalidateOnRefresh: true,
              scrub: 0.8,
            },
          });

          tabletTimeline.fromTo(storyCards, {
            autoAlpha: 0,
            y: 34,
            scale: 0.985,
          }, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            stagger: 0.42,
          }, 0);

          if (storyImages.length) {
            tabletTimeline.fromTo(storyImages, {
              yPercent: 6,
              scale: 1.08,
            }, {
              yPercent: -6,
              scale: 1.02,
              duration: 2,
            }, 0);
          }

          if (storiesOrb) {
            tabletTimeline.fromTo(storiesOrb, {
              x: 20,
              y: 30,
              rotate: -4,
            }, {
              x: -18,
              y: -34,
              rotate: 4,
              duration: 2,
            }, 0);
          }
        });

        // Desktop retains the full immersive story treatment.
        media.add('(min-width: 1024px)', () => {
          scene('[data-scroll-stories-orb]', {
            from: { x: 62, y: 92, rotate: -12 },
            to: { x: -54, y: -104, rotate: 10 },
          });
          scene('[data-scroll-story-image]', {
            from: { yPercent: 8, scale: 1.12 },
            to: { yPercent: -8, scale: 1.03 },
          });

          if (!storiesSection || !storyCards.length) return;

          const [firstStoryCard, ...remainingStoryCards] = Array.from(storyCards);

          // Reveal and settle the lead story before the section reaches its pin point.
          gsap.fromTo(firstStoryCard, {
            autoAlpha: 0,
            y: 34,
            rotateX: 3,
            transformOrigin: '50% 100%',
          }, {
            autoAlpha: 1,
            y: 0,
            rotateX: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: storiesSection,
              start: 'top bottom-=80',
              end: 'top top+=160',
              scrub: 0.7,
              invalidateOnRefresh: true,
            },
          });

          if (!remainingStoryCards.length) return;

          const storiesTimeline = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: storiesSection,
              // The lead card is already settled when the fixed header clears the section.
              start: 'top top+=104',
              end: () => `+=${remainingStoryCards.length * window.innerHeight}`,
              pin: true,
              pinSpacing: true,
              anticipatePin: 0,
              invalidateOnRefresh: true,
              scrub: 1.1,
            },
          });

          storiesTimeline.fromTo(remainingStoryCards, {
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
          }, 0);
        });
      }, root);

      if (cancelled) {
        media?.revert();
        context.revert();
        root.classList.remove('is-scroll-motion-ready');
        return;
      }

      requestAnimationFrame(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
      revert = () => {
        media?.revert();
        context.revert();
        root.classList.remove('is-scroll-motion-ready');
      };
    };

    void initialise();

    return () => {
      cancelled = true;
      revert?.();
      root.classList.remove('is-scroll-motion-ready');
    };
  }, []);

  return <div ref={rootRef} className="home-scroll-story">{children}</div>;
}
