'use client';

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useRef, type ReactNode } from 'react';

type ParallaxHeroProps = {
  image?: string;
  children: ReactNode;
};

export default function ParallaxHero({ image, children }: ParallaxHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const parallaxOffset = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const y = useSpring(parallaxOffset, { damping: 32, stiffness: 105, mass: 0.42 });

  return (
    <section ref={sectionRef} className="hero hero--parallax flex items-center">
      <motion.div
        aria-hidden="true"
        className="hero-media"
        style={{
          backgroundImage: image ? `url("${image}")` : undefined,
          scale: shouldReduceMotion ? 1 : 1.08,
          y: shouldReduceMotion ? 0 : y,
        }}
      />
      <div className="hero-content max-w-7xl mx-auto px-5 w-full">{children}</div>
    </section>
  );
}
