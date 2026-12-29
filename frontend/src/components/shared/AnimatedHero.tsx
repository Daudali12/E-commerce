'use client';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import HeroShowcase from './HeroShowcase';

export default function AnimatedHero() {
  const reduced = useReducedMotion();
  const item = { hidden: { opacity: reduced ? 1 : 0, y: reduced ? 0 : 22 }, visible: { opacity: 1, y: 0 } };
  return <section className="hero"><motion.div className="hero-copy" initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: reduced ? 0 : .11 } } }}>
    <motion.div variants={item} className="eyebrow">THE PERSONAL EDIT / PRINT STUDIO</motion.div>
    <motion.h1 variants={item}>A blank tee.<br/><span>Endless you.</span></motion.h1>
    <motion.p variants={item}>Turn what&apos;s in your head into something you can wear. Create, preview, and make it yours.</motion.p>
    <motion.div variants={item} className="hero-actions"><motion.div whileHover={reduced ? undefined : { scale: 1.04, y: -2 }} whileTap={reduced ? undefined : { scale: .97 }}><Link className="button primary glow-button" href="/studio">Start creating</Link></motion.div><motion.a variants={item} className="button outline" href="#how" whileHover={reduced ? undefined : { y: -2 }} whileTap={reduced ? undefined : { scale: .98 }}>How it works</motion.a></motion.div>
    <motion.div variants={item} className="hero-note">FREE TO DESIGN · NO ACCOUNT NEEDED · BUY ONLY IF YOU LOVE IT</motion.div>
  </motion.div><HeroShowcase/></section>;
}
