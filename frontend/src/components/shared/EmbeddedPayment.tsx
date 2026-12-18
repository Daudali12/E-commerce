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
        const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
        if (!key?.startsWith('pk_')) throw new Error('Card payments are not configured. Add the Stripe publishable key and restart the frontend.');
        const stripe = await loadStripe(key);
        if (!stripe) throw new Error('Secure payment form could not load. Please check your connection.');
        if (disposed) return;
        checkout = await stripe.createEmbeddedCheckoutPage({ clientSecret });
        if (disposed) { checkout.destroy(); return; }
        if (container.current) checkout.mount(container.current);
        setLoading(false);
      } catch { if (!disposed) { setError('Unable to load the secure payment form. Check your connection and Stripe publishable key, then try again.'); setLoading(false); } }
    }
    void mount();
    return () => { disposed = true; checkout?.destroy(); };
  }, [clientSecret, attempt]);
  return <section className="form-panel" aria-label="Secure card payment">
    <h2>Pay by card</h2><p className="muted">Enter your card details securely below to complete your order.</p>
    {loading && <p role="status">Loading secure payment form...</p>}
    {error && <div role="alert"><p className="error">{error}</p><button className="button" onClick={() => setAttempt(v => v + 1)}>Retry</button></div>}
    <div ref={container} style={{ background: '#fff', borderRadius: 12, overflow: 'hidden', margin: '20px 0' }}/>
    <button type="button" className="button" onClick={onBack}>Back to shipping / Cash on Delivery</button>
  </section>;
}
