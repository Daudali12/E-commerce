'use client';
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { useId } from 'react';
import type { Design, ShirtColor, Size } from '../../types';
import { colors } from '../../lib/printStyles';

export default function ShirtControls({ design, onChange }: { design: Design; onChange: (d: Design) => void }) {
  const id = useId(), reduced = useReducedMotion();
  return <LayoutGroup id={id}><div className="section-head"><div><span>01 / THE BASE</span><h2>Pick your tee.</h2></div></div><label>SHIRT COLOR <b>{design.shirtColor}</b></label>
    <div className="swatches motion-swatches">{(Object.keys(colors) as ShirtColor[]).map(color => <motion.button type="button" key={color} aria-label={color} aria-pressed={design.shirtColor === color} title={color} style={{ background: colors[color] }} whileTap={reduced ? undefined : { scale: .9 }} onClick={() => onChange({ ...design, shirtColor: color })}>{design.shirtColor === color && <motion.span layoutId="color-ring" className="swatch-ring" transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 28 }}/>}</motion.button>)}</div>
    <label>SIZE <b>{design.size}</b></label><div className="sizes">{(['S', 'M', 'L', 'XL', 'XXL'] as Size[]).map(size => <motion.button type="button" key={size} aria-pressed={design.size === size} whileTap={reduced ? undefined : { scale: .94 }} className={design.size === size ? 'selected' : ''} onClick={() => onChange({ ...design, size })}>{design.size === size && <motion.span layoutId="size-ring" className="size-ring" transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 360, damping: 28 }}/>}{size}</motion.button>)}</div>
  </LayoutGroup>;
}
