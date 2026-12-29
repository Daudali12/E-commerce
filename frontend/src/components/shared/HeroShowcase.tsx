'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { shirtPhoto, shirtSlugs } from '../../lib/printStyles';
import type { ShirtColor } from '../../types';
import AmbientGlow from './AmbientGlow';

const colorNames = Object.keys(shirtSlugs) as ShirtColor[];

export default function HeroShowcase() {
  const reduced = useReducedMotion();
  const [color, setColor] = useState<ShirtColor>('Black');
  const [paused, setPaused] = useState(false);
  const x = useMotionValue(0), y = useMotionValue(0);
  const rotateX = useSpring(x, { stiffness: 95, damping: 20 });
  const rotateY = useSpring(y, { stiffness: 95, damping: 20 });
  useEffect(() => {
    if (reduced || paused) return;
    const timer = setInterval(() => { if (!document.hidden) setColor(c => colorNames[(colorNames.indexOf(c) + 1) % colorNames.length]); }, 4200);
    return () => clearInterval(timer);
  }, [paused, reduced]);
  return <div className="hero-art interactive-hero" onPointerMove={event => { if (reduced || event.pointerType !== 'mouse') return; const rect = event.currentTarget.getBoundingClientRect(); x.set(-(event.clientY - rect.top - rect.height / 2) / rect.height * 15); y.set((event.clientX - rect.left - rect.width / 2) / rect.width * 22); }} onPointerLeave={() => { x.set(0); y.set(0); }}>
    <AmbientGlow color={color} />
    <div className="art-label">YOUR CANVAS<br/><b>YOUR CALL.</b></div>
    <div className="hero-ground-shadow" aria-hidden="true" />
    <motion.div className="hero-parallax" style={{ rotateX: reduced ? 0 : rotateX, rotateY: reduced ? 0 : rotateY, transformPerspective: 1200 }}>
      <motion.div style={{ transformStyle: 'preserve-3d' }} animate={reduced || paused ? { y: 0, rotateZ: 0, rotateY: 0 } : { y: [0, -12, 0], rotateZ: [-1.5, 1.5, -1.5], rotateY: [-7, 7, -7] }} transition={reduced || paused ? { duration: 0 } : { duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
        <div className="hero-tee" role="img" aria-label={`${color} custom T-shirt preview`}>
          {colorNames.map(name => <motion.img key={name} className="hero-tee-img" src={shirtPhoto('front', name)} alt="" draggable={false} initial={false} animate={{ opacity: color === name ? 1 : 0 }} transition={{ duration: reduced ? 0 : .7 }} />)}
          <div className={`hero-tee-print${color === 'White' ? ' light' : ''}`} aria-hidden="true"><span>MAKE IT</span><b>PERSONAL.</b></div>
        </div>
      </motion.div>
    </motion.div>
    <div className="hero-color-controls"><div className="hero-colors" aria-label="Showcase color">{colorNames.map(name => <button key={name} title={name} aria-label={`Preview ${name}`} aria-pressed={color === name} style={{ background: { Black: '#202020', White: '#f3f2ed', 'Forest Green': '#14532d', Red: '#a8242e' }[name] }} onClick={() => { setColor(name); setPaused(true); }} />)}</div><span>{color}</span><button className="motion-toggle" onClick={() => setPaused(!paused)} disabled={!!reduced}>{reduced ? 'Motion off' : paused ? 'Play animation' : 'Pause animation'}</button></div>
  </div>;
}
