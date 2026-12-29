'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';

const links = [['/store', 'Store'], ['/studio', 'Studio'], ['/templates', 'Inspiration'], ['/saved', 'Saved']];
export default function Navbar() {
  const setOpen = useCartStore(s => s.setOpen);
  const user = useAuthStore(s => s.user);
  const [menu, setMenu] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const accountLabel = user ? user.name.split(' ')[0] : 'Account';
  const isAdminPath = pathname.startsWith('/admin');
  return <header className="header motion-header bg-white/75 backdrop-blur-xl" onKeyDown={e => { if (e.key === 'Escape') { setMenu(false); toggle.current?.focus(); } }}>
    <Link className="brand" href="/" onClick={() => setMenu(false)}>THREAD<span> / </span>STUDIO</Link>
    <nav className="desktop-nav" aria-label="Main navigation">{links.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>{label}</Link>)}</nav>
    <div className="header-actions">
      <Link className={`nav-pill-btn${pathname === '/account' ? ' active' : ''}`} href="/account" onClick={() => setMenu(false)}>{accountLabel}</Link>
      <Link className={`nav-pill-btn nav-admin-btn${isAdminPath ? ' active' : ''}`} href="/admin" onClick={() => setMenu(false)}>Admin</Link>
      <motion.button className="cart-trigger" whileTap={reduced ? undefined : { scale: .92 }} onClick={() => { setMenu(false); setOpen(true); }} aria-label="Open cart"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 8h16l-1 13H5L4 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg><span>Cart</span></motion.button>
      <button ref={toggle} type="button" className="menu-toggle" aria-expanded={menu} aria-controls="mobile-menu" onClick={() => setMenu(!menu)}>{menu ? 'Close' : 'Menu'}</button>
    </div>
    <AnimatePresence>{menu && <motion.nav id="mobile-menu" className="mobile-nav" aria-label="Mobile navigation" initial={{ opacity: 0, y: reduced ? 0 : -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -8 }} transition={{ type: 'spring', stiffness: 280, damping: 27, duration: reduced ? 0 : undefined }}>
      {links.map(([href, label]) => <Link key={href} href={href} onClick={() => setMenu(false)} aria-current={pathname === href ? 'page' : undefined}>{label}</Link>)}
      <Link href="/account" onClick={() => setMenu(false)} aria-current={pathname === '/account' ? 'page' : undefined}>{user ? `Account (${accountLabel})` : 'Create account / Sign in'}</Link>
      <Link href="/admin" onClick={() => setMenu(false)} aria-current={isAdminPath ? 'page' : undefined}>Admin</Link>
    </motion.nav>}</AnimatePresence>
  </header>;
}
