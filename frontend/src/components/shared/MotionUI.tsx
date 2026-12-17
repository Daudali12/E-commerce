'use client';

import { motion, MotionConfig, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function PageEntrance({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  return <motion.div key={pathname} initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3 }}>{children}</motion.div>;
}

export function TiltCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0), y = useMotionValue(0);
  const rotateX = useSpring(x, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(y, { stiffness: 220, damping: 24 });
  return <motion.div className={`tilt-card ${className}`} style={{ rotateX: reduced ? 0 : rotateX, rotateY: reduced ? 0 : rotateY, transformPerspective: 900 }}
    onPointerMove={event => { if (reduced || event.pointerType !== 'mouse') return; const rect = event.currentTarget.getBoundingClientRect(); x.set(-(event.clientY - rect.top - rect.height / 2) / rect.height * 7); y.set((event.clientX - rect.left - rect.width / 2) / rect.width * 7); }}
    onPointerLeave={() => { x.set(0); y.set(0); }} whileHover={reduced ? undefined : { y: -5 }} transition={{ type: 'spring', stiffness: 250, damping: 24 }}>{children}</motion.div>;
}

export function ConfirmationReveal({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return <motion.section className="confirmation" initial={reduced ? false : { opacity: 0, y: 20, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 180, damping: 23 }}>{children}</motion.section>;
}
