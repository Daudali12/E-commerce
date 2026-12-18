'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api } from '../../../lib/api';
import { useCartStore } from '../../../store/useCartStore';
import { ConfirmationReveal } from '../../../components/shared/MotionUI';

type Receipt = { paymentStatus: 'Paid' | 'Unpaid' | 'Failed'; orderNumber: string; order: {
  paymentCurrency: string; paymentAmountMinor: number;
  items: { name?: string; shirtColor: string; size: string; side: string; qty: number; customText: string }[];
} };
function Success() {
  const params = useSearchParams(), sessionId = params.get('session_id');
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [error, setError] = useState(''), [busy, setBusy] = useState(true), [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setBusy(true); setError(''); setReceipt(null);
    if (!sessionId) { setError('Missing payment session. Return to checkout to try again.'); setBusy(false); return; }
    api<Receipt>(`/payments/verify-session/${encodeURIComponent(sessionId)}`, { signal: controller.signal, cache: 'no-store' })
      .then(data => {
        if (controller.signal.aborted) return;
        setReceipt(data);
        if (data.paymentStatus === 'Paid') {
          // Avoid clearing a newly created cart when an old receipt is revisited.
          const key = `stripe-receipt-cleared:${sessionId}`;
          if (typeof window !== 'undefined' && !localStorage.getItem(key)) { useCartStore.getState().clear(); localStorage.setItem(key, 'true'); }
        }
      }).catch(err => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Payment verification failed.'); })
      .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, [sessionId, retry]);
  return <main className="content-section page">
    {busy ? <p role="status">Verifying your payment...</p> : error ? <><h1>CHECK PAYMENT.</h1><p className="error" role="alert">{error}</p><button className="button" onClick={() => setRetry(v => v + 1)}>Retry verification</button></> : receipt && <ConfirmationReveal>
      <h1>{receipt.paymentStatus === 'Paid' ? 'PAYMENT CONFIRMED.' : 'PAYMENT NOT CONFIRMED.'}</h1>
      <p>Order <strong>{receipt.orderNumber}</strong> <span className={`payment-badge payment-${receipt.paymentStatus.toLowerCase()}`}>{receipt.paymentStatus}</span></p>
      {receipt.paymentStatus === 'Paid' ? <p>Thank you! Your custom tees are ordered.</p> : <><p>Your cart is still saved. If you completed payment, check again before starting another checkout.</p><button className="button" onClick={() => setRetry(v => v + 1)}>Check payment again</button></>}
      <p>{new Intl.NumberFormat('en', { style: 'currency', currency: receipt.order.paymentCurrency }).format(receipt.order.paymentAmountMinor / 100)}</p>
      {receipt.order.items.map((item, index) => <article className="order-item" key={index}><b>{item.name || item.customText || 'Custom tee'}</b><p>{item.shirtColor} / {item.size} / {item.side} / Quantity {item.qty}</p></article>)}
    </ConfirmationReveal>}
    <Link className="button primary" href={receipt?.paymentStatus === 'Paid' ? '/store' : '/checkout'}>{receipt?.paymentStatus === 'Paid' ? 'Continue shopping' : 'Back to checkout'}</Link>
  </main>;
}
export default function SuccessPage() { return <Suspense fallback={<main className="content-section">Loading payment...</main>}><Success/></Suspense>; }
