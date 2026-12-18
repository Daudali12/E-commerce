'use client';
import { motion, useReducedMotion } from 'framer-motion';

type Props = { onPrint: () => void; onAdd: () => void; onBuy: () => void; onSave: () => void; onDownload: () => void; onReset: () => void; busy: boolean };
export default function StudioActions({ onPrint, onAdd, onBuy, onSave, onDownload, onReset, busy }: Props) {
  const reduced = useReducedMotion();
  const hover = reduced ? undefined : { y: -2, scale: 1.015 };
  const tap = reduced ? undefined : { scale: .97 };
  return <div className="action-stack"><div className="action-topline"><button className="text-link reset-top" disabled={busy} onClick={onReset}>Reset design</button></div><motion.button className="button primary full glow-button" disabled={busy} onClick={onPrint} whileHover={hover} whileTap={tap}>Print on T-Shirt</motion.button>
    <div className="action-grid">{[['Add to cart', onAdd], ['Buy now', onBuy], ['Save design', onSave], ['Download preview', onDownload]].map(([label, action]) => <motion.button key={String(label)} className="button outline" disabled={busy} onClick={action as () => void} whileHover={hover} whileTap={tap}>{String(label)}</motion.button>)}</div>
    <p className="fine-print">Cart and checkout include the currently selected side only.</p>{busy && <p role="status">Preparing preview...</p>}
  </div>;
}
