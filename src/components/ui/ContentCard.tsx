'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ContentCardProps {
  as?: 'div' | 'li';
  kind?: 'information' | 'publication';
  hoverShadow?: boolean;
  className: string;
  children: ReactNode;
}

const publicationMotion = {
  initial: { opacity: 0, y: 8 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.32, ease: 'easeOut' },
} as const;

export default function ContentCard({
  as = 'div', kind = 'information', hoverShadow = true, className, children,
}: ContentCardProps) {
  const Element = as === 'li' ? motion.li : motion.div;
  const isPublication = kind === 'publication';

  return (
    <Element
      {...(isPublication ? publicationMotion : {})}
      className={cn(
        isPublication || hoverShadow
          ? 'transition-[border-color,box-shadow,translate] duration-[300ms,200ms,200ms] ease-[ease-in-out,cubic-bezier(0,0,0.2,1),cubic-bezier(0,0,0.2,1)]'
          : 'transition-[border-color] duration-300 ease-in-out',
        'hover:border-accent/60 focus-within:border-accent/60 motion-reduce:transition-none',
        hoverShadow && 'hover:shadow-md',
        isPublication && 'motion-safe:hover:-translate-y-0.5 motion-reduce:[opacity:1]! motion-reduce:[transform:none]! print:[opacity:1]! print:[transform:none]!',
        className,
      )}
    >
      {children}
    </Element>
  );
}
