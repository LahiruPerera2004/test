'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import type Lenis from 'lenis';
import PageScrollEffects from './PageScrollEffects';
import ScrollRibbonBackground from './ScrollRibbonBackground';

type SmoothScrollProps = {
  children: ReactNode;
};

export default function SmoothScroll({ children }: SmoothScrollProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduceMotion.matches) return;

    let cancelled = false;
    let lenis: Lenis | null = null;
    let cleanupTicker: (() => void) | undefined;
    let navigationObserver: MutationObserver | undefined;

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
      lenisRef.current = lenis;

      const updateScrollTrigger = () => ScrollTrigger.update();
      const tick = (time: number) => lenis?.raf(time * 1000);
      const syncNavigationScroll = () => {
        if (document.body.classList.contains('has-open-navigation') || document.body.classList.contains('has-open-modal')) {
          lenis?.stop();
        } else {
          lenis?.start();
        }
      };

      lenis.on('scroll', updateScrollTrigger);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      navigationObserver = new MutationObserver(syncNavigationScroll);
      navigationObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      syncNavigationScroll();
      ScrollTrigger.refresh();

      cleanupTicker = () => {
        navigationObserver?.disconnect();
        lenis?.off('scroll', updateScrollTrigger);
        gsap.ticker.remove(tick);
        lenis?.destroy();
        lenisRef.current = null;
      };
    };

    void initialise();

    return () => {
      cancelled = true;
      cleanupTicker?.();
    };
  }, []);

  useEffect(() => {
    const resetScroll = () => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true, force: true });
        return;
      }

      window.scrollTo(0, 0);
    };

    const frame = requestAnimationFrame(resetScroll);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    const stage = stageRef.current;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!stage || reduceMotion.matches) return;

    let cancelled = false;
    let revert: (() => void) | undefined;
    let removeHeroPointerListeners: (() => void) | undefined;

    const initialisePageMotion = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);

      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);
      stage.classList.add('is-scroll-motion-ready');

      const context = gsap.context(() => {
        const ribbon = stage.querySelector<HTMLElement>('[data-scroll-ribbon]');
        if (ribbon) {
          const farLayer = ribbon.querySelector<SVGGElement>('[data-scroll-ribbon-far]');
          const midLayer = ribbon.querySelector<SVGGElement>('[data-scroll-ribbon-mid]');
          const nearLayer = ribbon.querySelector<SVGGElement>('[data-scroll-ribbon-near]');
          const ribbonTimeline = gsap.timeline({
            defaults: { ease: 'none', force3D: true },
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: 'max',
              scrub: 1.25,
              invalidateOnRefresh: true,
            },
          });

          if (farLayer) {
            ribbonTimeline.fromTo(farLayer, {
              xPercent: -3,
              yPercent: -2,
            }, {
              xPercent: 3,
              yPercent: 2,
              duration: 1,
            }, 0);
          }

          if (midLayer) {
            ribbonTimeline.fromTo(midLayer, {
              xPercent: 5,
              yPercent: 3,
            }, {
              xPercent: -5,
              yPercent: -3,
              duration: 1,
            }, 0);
          }

          if (nearLayer) {
            ribbonTimeline.fromTo(nearLayer, {
              xPercent: -8,
              yPercent: 4,
            }, {
              xPercent: 8,
              yPercent: -4,
              duration: 1,
            }, 0);
          }
        }

        const pageHeroes = stage.querySelectorAll<HTMLElement>('.page-hero, .events-hero');
        pageHeroes.forEach((hero) => {
          gsap.fromTo(hero, {
            '--page-hero-shift': '-34px',
          }, {
            '--page-hero-shift': '48px',
            ease: 'none',
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: 1.1,
              invalidateOnRefresh: true,
            },
          });
        });

        const detailHeroes = stage.querySelectorAll<HTMLElement>('.detail-hero');
        detailHeroes.forEach((hero) => {
          const waves = hero.querySelector<SVGSVGElement>('.detail-hero-waves');
          if (!waves) return;

          gsap.fromTo(waves, {
            xPercent: -1.5,
            yPercent: -5,
            scale: 1.02,
          }, {
            xPercent: 2,
            yPercent: 15,
            scale: 1.075,
            ease: 'none',
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: 1.1,
              invalidateOnRefresh: true,
            },
          });
        });

        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          const cleanups = Array.from(pageHeroes).map((hero) => {
            const onPointerMove = (event: PointerEvent) => {
              const bounds = hero.getBoundingClientRect();
              const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 32;
              const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 22;

              hero.style.setProperty('--hero-pointer-x', `${x.toFixed(2)}px`);
              hero.style.setProperty('--hero-pointer-y', `${y.toFixed(2)}px`);
            };
            const onPointerLeave = () => {
              gsap.to(hero, { '--hero-pointer-x': '0px', '--hero-pointer-y': '0px', duration: 0.7, ease: 'power3.out', overwrite: true });
            };

            hero.addEventListener('pointermove', onPointerMove, { passive: true });
            hero.addEventListener('pointerleave', onPointerLeave);

            return () => {
              hero.removeEventListener('pointermove', onPointerMove);
              hero.removeEventListener('pointerleave', onPointerLeave);
              gsap.killTweensOf(hero);
              hero.style.removeProperty('--hero-pointer-x');
              hero.style.removeProperty('--hero-pointer-y');
            };
          });

          removeHeroPointerListeners = () => cleanups.forEach((cleanup) => cleanup());
        }

      }, stage);

      requestAnimationFrame(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });

      revert = () => {
        removeHeroPointerListeners?.();
        removeHeroPointerListeners = undefined;
        context.revert();
        stage.classList.remove('is-scroll-motion-ready');
      };
    };

    void initialisePageMotion();

    return () => {
      cancelled = true;
      revert?.();
      stage.classList.remove('is-scroll-motion-ready');
    };
  }, [pathname]);

  return (
    <div ref={stageRef} className="site-scroll-stage">
      <ScrollRibbonBackground className="scroll-ribbon--viewport" />
      {children}
      <PageScrollEffects />
    </div>
  );
}
