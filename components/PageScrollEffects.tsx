'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

type MotionFamily = 'editorial' | 'gallery' | 'institutional' | 'directory' | 'personal' | 'default';

type RevealPreset = {
  autoAlpha: number;
  clipPath?: string;
  filter?: string;
  rotate?: number;
  rotateX?: number;
  scale?: number;
  x?: number;
  y?: number;
};

const familyForPath = (pathname: string): MotionFamily => {
  if (pathname.startsWith('/gallery')) return 'gallery';
  if (pathname.startsWith('/news') || pathname.startsWith('/event') || pathname.startsWith('/publications')) return 'editorial';
  if (pathname.startsWith('/about') || pathname.startsWith('/organisations')) return 'institutional';
  if (pathname.startsWith('/projects') || pathname.startsWith('/services') || pathname.startsWith('/batches')) return 'directory';
  if (pathname.startsWith('/contact') || pathname.startsWith('/member') || pathname.startsWith('/contributions')) return 'personal';
  return 'default';
};

const sectionPreset = (family: MotionFamily, index: number): RevealPreset => {
  const direction = index % 2 === 0 ? -1 : 1;

  switch (family) {
    case 'gallery':
      return { autoAlpha: 0, clipPath: 'inset(0 0 100% 0 round 18px)', scale: 1.025, y: 24 };
    case 'editorial':
      return { autoAlpha: 0, rotateX: 4, scale: 0.985, y: 42 };
    case 'institutional':
      return { autoAlpha: 0, filter: 'blur(7px)', x: 42 * direction, y: 12 };
    case 'directory':
      return { autoAlpha: 0, rotate: 0.6 * direction, x: 30 * direction, y: 26 };
    case 'personal':
      return { autoAlpha: 0, filter: 'blur(9px)', scale: 0.96, y: 24 };
    default:
      return { autoAlpha: 0, scale: 0.985, y: 30 };
  }
};

export default function PageScrollEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const stage = document.querySelector<HTMLElement>('.site-scroll-stage');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!stage || reduceMotion.matches) return;

    let cancelled = false;
    let revert: (() => void) | undefined;

    const initialise = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);

      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);
      const family = familyForPath(pathname);
      const context = gsap.context(() => {
        const reveal = (
          target: Element,
          from: RevealPreset,
          options: { delay?: number; duration?: number; start?: string } = {},
        ) => {
          gsap.fromTo(target, from, {
            autoAlpha: 1,
            clipPath: 'inset(0 0 0% 0 round 0px)',
            filter: 'blur(0px)',
            rotate: 0,
            rotateX: 0,
            scale: 1,
            x: 0,
            y: 0,
            clearProps: 'clipPath,filter,transform,visibility,willChange',
            delay: options.delay ?? 0,
            duration: options.duration ?? 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: target,
              start: options.start ?? 'top 88%',
              once: true,
            },
          });
        };

        const heroCopy = stage.querySelectorAll<HTMLElement>(
          '.page-hero > div:not(.page-hero-web-shell) > *, .events-hero > div > *, .detail-hero > div > *',
        );
        heroCopy.forEach((element, index) => {
          reveal(element, { autoAlpha: 0, filter: 'blur(6px)', y: 26 }, {
            delay: Math.min(index, 4) * 0.07,
            duration: 0.68,
            start: 'top 96%',
          });
        });

        const sections = Array.from(stage.querySelectorAll<HTMLElement>('main section, main > article'))
          .filter((section) => !section.matches('.page-hero, .events-hero, .hero--parallax, .detail-hero, [data-scroll-section]'));

        sections.forEach((section, index) => {
          const content = section.tagName === 'ARTICLE'
            ? section
            : section.querySelector<HTMLElement>(':scope > div') ?? section;
          if (content.closest('[data-scroll-section]')) return;

          reveal(content, sectionPreset(family, index), {
            duration: family === 'personal' ? 0.85 : 0.74,
          });
        });

        const cards = Array.from(stage.querySelectorAll<HTMLElement>(
          'main [class*="grid"] > article, main [class*="grid"] > a, main [class*="grid"] > figure',
        )).filter((card) => (
          !card.matches('.news-card, [data-scroll-story-card]')
          && !card.closest('.detail-hero, [data-scroll-section], [role="dialog"]')
        ));

        cards.forEach((card, index) => {
          const column = index % 4;
          const cardPreset: RevealPreset = family === 'gallery'
            ? { autoAlpha: 0, clipPath: 'inset(0 0 100% 0 round 16px)', scale: 1.04, y: 18 }
            : { autoAlpha: 0, rotate: column % 2 === 0 ? -0.45 : 0.45, scale: 0.96, y: 32 };

          reveal(card, cardPreset, {
            delay: column * 0.045,
            duration: 0.58,
            start: 'top 91%',
          });
        });

        const editorialImages = stage.querySelectorAll<HTMLElement>(
          'main > article > img, main article > figure, main section > figure',
        );
        editorialImages.forEach((image) => {
          if (image.closest('[data-scroll-section]')) return;
          reveal(image, {
            autoAlpha: 0,
            clipPath: 'inset(0 0 100% 0 round 20px)',
            scale: 1.035,
            y: 18,
          }, { duration: 0.9, start: 'top 90%' });
        });
      }, stage);

      requestAnimationFrame(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });

      revert = () => context.revert();
    };

    void initialise();

    return () => {
      cancelled = true;
      revert?.();
    };
  }, [pathname]);

  return null;
}
