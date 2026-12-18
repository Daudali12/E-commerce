import Stripe from 'stripe';
import Order from '../models/Order.js';
import { buildOrder } from './orderController.js';
import { isAllowedOrigin } from '../config/origins.js';

const fail = (message, status = 400) => Object.assign(new Error(message), { status, expose: true });
function stripeClient() {
  if (!process.env.STRIPE_SECRET_KEY) throw fail('Card payments are not configured', 503);
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}
// Return the browser origin when it is trusted so Stripe redirects back to the
// exact host the customer is using (localhost, 127.0.0.1, LAN, configured domain).
function clientOrigin(req) {
  const forwardedHost = req.headers['x-forwarded-host'];
  const forwardedProto = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
  const host = forwardedHost || req.headers.host;
  const candidates = [req.headers.origin, host ? `${forwardedProto}://${host}` : ''];
  for (const candidate of candidates) {
    try {
      const origin = new URL(candidate).origin;
      if (isAllowedOrigin(origin)) return origin;
    } catch { /* try next candidate */ }
  }
  return new URL(process.env.CLIENT_URL || 'http://localhost:3000').origin;
}

export async function createCheckoutSession(req, res, next) {
  let order;
  try {
    const stripe = stripeClient();
    const embedded = req.body?.uiMode === 'embedded';
    const currency = (process.env.STRIPE_CURRENCY || 'pkr').toLowerCase();
    if (!['pkr', 'usd'].includes(currency)) throw fail('Unsupported payment currency', 503);
    const usdPrice = Number(process.env.STRIPE_USD_UNIT_AMOUNT);
    if (currency === 'usd' && (!Number.isSafeInteger(usdPrice) || usdPrice < 50)) throw fail('USD pricing is not configured', 503);
    const client = clientOrigin(req);
    order = await buildOrder(req.body, 'Card');
    const amounts = order.items.map(item => currency === 'pkr' ? Math.round(item.unitPrice * 100) : usdPrice);
    order.paymentCurrency = currency;
    order.paymentAmountMinor = order.items.reduce((sum, item, i) => sum + item.qty * amounts[i], 0);
    await order.save();
    const session = await stripe.checkout.sessions.create({
      mode: 'payment', allowed_payment_method_types: ['card'], customer_email: order.customer.email,
      line_items: order.items.map((item, i) => ({ quantity: item.qty, price_data: {
        currency, unit_amount: amounts[i], product_data: { name: item.name ? `${item.name} - ${item.shirtColor} / ${item.size}` : `Custom tee - ${item.shirtColor} / ${item.size}`, description: `${item.side} - ${item.printStyle}${item.customText ? ` - "${item.customText.slice(0, 60)}"` : ''}` }
      } })),
      metadata: { orderId: order._id.toString(), orderNumber: order.orderNumber },
      ...(embedded ? {
        ui_mode: 'embedded_page',
        return_url: `${client}/checkout/success?session_id={CHECKOUT_SESSION_ID}`
      } : {
        success_url: `${client}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${client}/checkout?canceled=true`
      })
    }, { idempotencyKey: `checkout-${order._id}` });
    if (embedded ? !session.client_secret : !session.url) throw fail('Checkout is unavailable. Please try again.', 502);
    order.stripeSessionId = session.id;
    await order.save();
    res.set('Cache-Control', 'no-store');
    res.status(201).json({ url: session.url, ...(embedded ? { clientSecret: session.client_secret } : {}), sessionId: session.id, orderNumber: order.orderNumber });
  } catch (error) {
    // Keep an auditable failed attempt without overwriting a concurrent paid webhook.
    if (order) await Order.updateOne({ _id: order._id, paymentStatus: 'Unpaid' }, { $set: { paymentStatus: 'Failed' } }).catch(() => {});
    next(error);
  }
}

export async function reconcileSession(session, failed = false) {
  if (!/^[a-fA-F0-9]{24}$/.test(session.metadata?.orderId || '')) throw fail('Session is not associated with a studio order', 404);
  const order = await Order.findOne({ _id: session.metadata?.orderId, paymentMethod: 'Card' });
  if (!order) throw fail('Order not found', 404);
  if (session.metadata?.orderNumber !== order.orderNumber || (order.stripeSessionId && order.stripeSessionId !== session.id) || session.amount_total !== order.paymentAmountMinor || session.currency !== order.paymentCurrency) throw fail('Payment does not match the order', 409);
  const paymentStatus = session.payment_status === 'paid' ? 'Paid' : failed || session.status === 'expired' ? 'Failed' : 'Unpaid';
  const filter = { _id: order._id };
  if (paymentStatus !== 'Paid') filter.paymentStatus = { $ne: 'Paid' };
  await Order.updateOne(filter, { $set: { stripeSessionId: session.id, paymentStatus } });
  return Order.findById(order._id);
}

export async function webhook(req, res, next) {
  if (!process.env.STRIPE_WEBHOOK_SECRET) return res.status(503).json({ message: 'Webhook is not configured' });
  let event;
  try { event = stripeClient().webhooks.constructEvent(req.body, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET); }
  catch { return res.status(400).json({ message: 'Invalid webhook signature' }); }
  try {
    if (['checkout.session.completed', 'checkout.session.async_payment_succeeded', 'checkout.session.async_payment_failed', 'checkout.session.expired'].includes(event.type)) {
      await reconcileSession(event.data.object, event.type === 'checkout.session.async_payment_failed');
    }
    res.json({ received: true });
  } catch (error) { next(error); }
}

export async function verifySession(req, res, next) {
  try {
    if (!/^cs_(test_|live_)?[a-zA-Z0-9]+$/.test(req.params.sessionId)) throw fail('Invalid checkout session');
    const session = await stripeClient().checkout.sessions.retrieve(req.params.sessionId);
    const order = await reconcileSession(session);
    res.set('Cache-Control', 'no-store');
    // Session IDs are bearer credentials: expose only the receipt, never customer contact details.
    res.json({ paymentStatus: order.paymentStatus, orderNumber: order.orderNumber, order: {
      orderNumber: order.orderNumber, paymentMethod: order.paymentMethod, paymentStatus: order.paymentStatus,
      paymentCurrency: order.paymentCurrency, paymentAmountMinor: order.paymentAmountMinor, totalAmount: order.totalAmount,
      items: order.items.map(({ name, shirtColor, size, side, qty, customText }) => ({ name, shirtColor, size, side, qty, customText }))
    } });
  } catch (error) { if (error.code === 'resource_missing') return res.status(404).json({ message: 'Checkout session not found' }); next(error); }
}
