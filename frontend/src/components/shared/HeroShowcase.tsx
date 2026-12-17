'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { colors } from '../../lib/printStyles';
import type { ShirtColor } from '../../types';
import AmbientGlow from './AmbientGlow';

const colorNames = Object.keys(colors) as ShirtColor[];
const silhouette = 'M122 42 77 57 25 120 80 161 99 139 97 393 Q200 416 303 393 L301 139 320 161 375 120 323 57 278 42 Q262 72 200 72 Q138 72 122 42Z';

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
    <motion.div className="hero-parallax" style={{ rotateX: reduced ? 0 : rotateX, rotateY: reduced ? 0 : rotateY, transformPerspective: 1000 }}>
      <motion.div style={{ transformStyle: 'preserve-3d' }} animate={reduced || paused ? { y: 0, rotateZ: 0, rotateY: 0 } : { y: [0, -12, 0], rotateZ: [-1.5, 1.5, -1.5], rotateY: [-7, 7, -7] }} transition={reduced || paused ? { duration: 0 } : { duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
        <svg viewBox="0 0 400 440" role="img" aria-label={`${color} custom T-shirt showcase`}>
          <defs><linearGradient id="tee-sheen" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#fff" stopOpacity=".2"/><stop offset=".45" stopColor="#fff" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".35"/></linearGradient></defs>
          {colorNames.map(name => <motion.path key={name} d={silhouette} fill={colors[name]} stroke="#777" strokeWidth="1.5" initial={false} animate={{ opacity: color === name ? 1 : 0 }} transition={{ duration: reduced ? 0 : .7 }} />)}
          <path d={silhouette} fill="url(#tee-sheen)"/>
          <path d="M150 45 Q160 94 200 94 Q240 94 250 45" fill="none" stroke="#000" strokeOpacity=".4" strokeWidth="10"/>
          <path d="M102 143 111 382M298 143 289 382M113 382Q200 398 287 382" fill="none" stroke="#888" strokeOpacity=".25"/>
          <rect x="118" y="168" width="164" height="101" rx="2" fill="#101010"/>
          <text x="200" y="210" textAnchor="middle" fill="#ef4444" fontSize="31" fontWeight="900">MAKE IT</text>
          <text x="200" y="246" textAnchor="middle" fill="#f8f7f0" fontSize="28" fontWeight="900">PERSONAL.</text>
        </svg>
      </motion.div>
    </motion.div>
    <div className="hero-color-controls"><div className="hero-colors" aria-label="Showcase color">{colorNames.map(name => <button key={name} title={name} aria-label={`Preview ${name}`} aria-pressed={color === name} style={{ background: colors[name] }} onClick={() => { setColor(name); setPaused(true); }} />)}</div><span>{color}</span><button className="motion-toggle" onClick={() => setPaused(!paused)} disabled={!!reduced}>{reduced ? 'Motion off' : paused ? 'Play animation' : 'Pause animation'}</button></div>
  </div>;
}
