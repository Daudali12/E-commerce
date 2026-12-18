import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Stripe from 'stripe';
import Order from '../models/Order.js';
import { buildOrder } from './orderController.js';
import { reconcileSession, webhook } from './paymentController.js';

test('checkout validation and server pricing ignore supplied totals', async () => {
  await assert.rejects(buildOrder({ items: [] }), { status: 400 });
  const save = Order.prototype.save;
  const counter = mongoose.models.Counter.findByIdAndUpdate;
  Order.prototype.save = async function () { return this; };
  mongoose.models.Counter.findByIdAndUpdate = async () => ({ seq: 1 });
  try {
    const order = await buildOrder({ totalAmount: 1, paymentStatus: 'Paid', customer: { fullName: 'Test Customer', phone: '03001234567', email: 'test@example.com', address: '123 Test Road', city: 'Lahore' }, items: [{ shirtColor: 'Black', size: 'M', side: 'front', printStyle: 'Classic Clean', qty: 2, unitPrice: 1 }] });
    assert.equal(order.totalAmount, 4998);
    assert.equal(order.paymentStatus, 'Unpaid');
    assert.equal(order.paymentMethod, 'COD');
    assert.equal(order.orderNumber, 'TEE-1001');
  } finally { Order.prototype.save = save; mongoose.models.Counter.findByIdAndUpdate = counter; }
});

test('payment matching, duplicates and late failure cannot downgrade paid order', async () => {
  const original = { findOne: Order.findOne, updateOne: Order.updateOne, findById: Order.findById };
  const order = { _id: '0123456789abcdef01234567', orderNumber: 'TEE-1001', paymentCurrency: 'pkr', paymentAmountMinor: 249900, paymentStatus: 'Unpaid', stripeSessionId: 'cs_test_123' };
  Order.findOne = async () => order;
  Order.findById = async () => order;
  Order.updateOne = async (filter, update) => { if (filter.paymentStatus && order.paymentStatus === 'Paid') return; Object.assign(order, update.$set); };
  const session = { id: 'cs_test_123', metadata: { orderId: order._id, orderNumber: order.orderNumber }, amount_total: 249900, currency: 'pkr', payment_status: 'unpaid' };
  try {
    await assert.rejects(reconcileSession({ ...session, metadata: {} }), { status: 404 });
    await assert.rejects(reconcileSession({ ...session, amount_total: 1 }), { status: 409 });
    await reconcileSession(session); assert.equal(order.paymentStatus, 'Unpaid');
    await reconcileSession({ ...session, payment_status: 'paid' });
    await reconcileSession({ ...session, payment_status: 'paid' });
    await reconcileSession(session, true);
    assert.equal(order.paymentStatus, 'Paid');
  } finally { Object.assign(Order, original); }
});

test('webhook accepts signed raw bytes and rejects tampering', async () => {
  process.env.STRIPE_SECRET_KEY = 'sk_test_example';
  process.env.STRIPE_WEBHOOK_SECRET = 'whsec_example';
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const payload = JSON.stringify({ id: 'evt_test', type: 'unhandled.event', data: { object: {} } });
  const signature = stripe.webhooks.generateTestHeaderString({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET });
  let status = 200, body;
  const res = { status(value) { status = value; return this; }, json(value) { body = value; return this; } };
  await webhook({ body: Buffer.from(payload), headers: { 'stripe-signature': signature } }, res, error => { throw error; });
  assert.deepEqual(body, { received: true });
  await webhook({ body: Buffer.from(payload + ' '), headers: { 'stripe-signature': signature } }, res, error => { throw error; });
  assert.equal(status, 400);
});
