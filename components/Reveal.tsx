'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useState, type ReactNode } from 'react';

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  repeat?: boolean;
};

export default function Reveal({ children, className, delay = 0, repeat = false }: RevealProps) {
  const shouldReduceMotion = useReducedMotion();
  const [isInView, setIsInView] = useState(false);
  const hidden = { opacity: 0, y: 28 };
  const visible = { opacity: 1, y: 0 };

  return (
    <motion.div
      className={className}
      initial={shouldReduceMotion ? false : hidden}
      animate={repeat && !shouldReduceMotion ? (isInView ? visible : hidden) : undefined}
      whileInView={repeat || shouldReduceMotion ? undefined : visible}
      viewport={{ amount: 0.2, once: !repeat }}
      onViewportEnter={repeat ? () => setIsInView(true) : undefined}
      onViewportLeave={repeat ? () => setIsInView(false) : undefined}
      transition={{ delay, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
