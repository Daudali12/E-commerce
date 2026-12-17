'use client';
import { motion, useReducedMotion } from 'framer-motion';
import type { ShirtColor } from '../../types';

export const glowColors: Record<ShirtColor, string> = { Black: '#52627b', White: '#b7bdc8', 'Forest Green': '#268052', Red: '#dc263a' };
export default function AmbientGlow({ color }: { color: ShirtColor }) {
  const reduced = useReducedMotion();
  return <div className="ambient-glows" aria-hidden="true" data-html2canvas-ignore="true">{(Object.keys(glowColors) as ShirtColor[]).map(name => <motion.div key={name} className="ambient-glow" style={{ background: `radial-gradient(ellipse at center, ${glowColors[name]}80, transparent 68%)` }} initial={false} animate={{ opacity: color === name ? 1 : 0 }} transition={{ duration: reduced ? 0 : .65 }} />)}</div>;
}
