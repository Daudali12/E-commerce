'use client';
import { useEffect, useRef, useState } from 'react';
import { loadStripe, type StripeEmbeddedCheckout } from '@stripe/stripe-js';

export default function EmbeddedPayment({ clientSecret, onBack }: { clientSecret: string; onBack: () => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true), [error, setError] = useState(''), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let disposed = false;
    let checkout: StripeEmbeddedCheckout | undefined;
    setLoading(true); setError('');
    async function mount() {
      try {
        const stripe = await loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);
        if (!stripe) throw new Error('Stripe could not load');
        if (disposed) return;
        checkout = await stripe.createEmbeddedCheckoutPage({ clientSecret });
        if (disposed) { checkout.destroy(); return; }
        if (container.current) checkout.mount(container.current);
        setLoading(false);
      } catch {
        if (!disposed) { setError('Secure payment form could not load. Check your connection and try again, or go back to choose Cash on Delivery.'); setLoading(false); }
      }
    }
    void mount();
    return () => { disposed = true; checkout?.destroy(); };
  }, [clientSecret, attempt]);
  return <section className="form-panel" aria-label="Secure card payment">
    <h2>Pay securely by card</h2>
    {loading && <p role="status">Loading secure payment form...</p>}
    {error && <div role="alert"><p className="error">{error}</p><button className="button" onClick={() => setAttempt(v => v + 1)}>Retry</button></div>}
    <div ref={container} style={{ background: '#fff', borderRadius: 12, overflow: 'hidden', margin: '20px 0' }}/>
    <button type="button" className="button" onClick={onBack}>Back to shipping / Cash on Delivery</button>
  </section>;
}
