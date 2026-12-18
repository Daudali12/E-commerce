'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCartStore } from '../../store/useCartStore';

export default function CartDrawer() {
  const { open, setOpen, items, remove } = useCartStore();
  const reduced = useReducedMotion();
  const dialog = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.focus();
    function keyboard(event: KeyboardEvent) {
      if (event.key === 'Escape') { event.preventDefault(); setOpen(false); }
      if (event.key !== 'Tab') return;
      const nodes = dialog.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex="0"]');
      if (!nodes?.length) { event.preventDefault(); return; }
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    document.addEventListener('keydown', keyboard);
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', keyboard); previous?.focus(); };
  }, [open, setOpen]);
  return <AnimatePresence>{open && <motion.div className="drawer-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .2 }} onClick={() => setOpen(false)}>
    <motion.aside ref={dialog} tabIndex={-1} className="drawer" role="dialog" aria-modal="true" aria-labelledby="cart-heading" onClick={e => e.stopPropagation()} initial={{ x: reduced ? 0 : '100%' }} animate={{ x: 0 }} exit={{ x: reduced ? 0 : '100%' }} transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 310, damping: 32 }}>
      <div className="row"><h2 id="cart-heading">Your cart</h2><button className="text-link" onClick={() => setOpen(false)}>Close</button></div>
      {items.length === 0 ? <p className="muted">Your cart is empty.</p> : <AnimatePresence initial={false}>{items.map(item => <motion.div className="drawer-item" key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .15 }}><div><b>{item.design.name || item.design.customText || 'Custom tee'}</b><p className="muted">{item.design.shirtColor} · {item.design.size} · Qty {item.qty}</p></div><button className="text-link" onClick={() => remove(item.id)}>Remove</button></motion.div>)}</AnimatePresence>}
      <Link className="button primary full glow-button" href="/cart" onClick={() => setOpen(false)}>View cart</Link>
    </motion.aside>
  </motion.div>}</AnimatePresence>;
}
