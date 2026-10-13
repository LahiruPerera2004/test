'use client';

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

type ParallaxHeroProps = {
  image?: string;
  images?: string[];
  mediaType?: 'image' | 'slideshow' | 'video';
  video?: string;
  children: ReactNode;
};

export default function ParallaxHero({ image, images = [], mediaType = 'image', video, children }: ParallaxHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [desktopViewport, setDesktopViewport] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)');
    const updateViewport = () => setDesktopViewport(media.matches);
    updateViewport();
    media.addEventListener('change', updateViewport);
    return () => media.removeEventListener('change', updateViewport);
  }, []);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const parallaxOffset = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const y = useSpring(parallaxOffset, { damping: 32, stiffness: 105, mass: 0.42 });
  const hasSlideshow = mediaType === 'slideshow' && images.length > 0;
  const shouldPlayVideo = mediaType === 'video' && Boolean(video) && desktopViewport && !shouldReduceMotion;

  useEffect(() => {
    setActiveSlide(0);
    if (!hasSlideshow || images.length < 2 || shouldReduceMotion) return;
    const interval = window.setInterval(() => setActiveSlide((current) => (current + 1) % images.length), 5500);
    return () => window.clearInterval(interval);
  }, [hasSlideshow, images, shouldReduceMotion]);

  return (
    <section ref={sectionRef} className="hero hero--parallax flex items-center">
      <motion.div
        aria-hidden="true"
        className="hero-media"
        style={{
          backgroundImage: !hasSlideshow && image ? `url("${image}")` : undefined,
          scale: shouldReduceMotion ? 1 : 1.08,
          y: shouldReduceMotion ? 0 : y,
        }}
      >
        {hasSlideshow && (
          <div className="hero-slideshow" aria-hidden="true">
            {images.map((slide, index) => (
              <div
                key={slide}
                className={`hero-slideshow-slide${index === activeSlide ? ' is-active' : ''}`}
                style={{ backgroundImage: `url("${slide}")` }}
              />
            ))}
          </div>
        )}
        {shouldPlayVideo && <video className="hero-video" autoPlay muted loop playsInline preload="metadata" poster={image} aria-hidden="true" tabIndex={-1}><source src={video} type="video/mp4" /></video>}
      </motion.div>
      <div className="hero-content max-w-7xl mx-auto px-5 w-full">{children}</div>
    </section>
  );
}
