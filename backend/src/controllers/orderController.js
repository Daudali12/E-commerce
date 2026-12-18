import mongoose from 'mongoose';
import Order from '../models/Order.js';
const statuses = ['Pending','Printing','Shipped','Delivered'];
const Counter = mongoose.models.Counter || mongoose.model('Counter', new mongoose.Schema({ _id: String, seq: { type: Number, required: true } }, { versionKey: false }));
const UNIT_PRICE = 2499;
export async function buildOrder(payload, paymentMethod = 'COD') {
    const { items, customer } = payload || {};
    if (!Array.isArray(items) || !items.length || items.length > 50 || items.some(item => !item || typeof item !== 'object' || !Number.isInteger(item.qty) || item.qty < 1 || item.qty > 100)) throw Object.assign(new Error('Provide 1-50 valid items with integer quantities from 1 to 100'), { status: 400 });
    const safeItems = items.map(({ name, shirtColor, size, side, customText, font, textColor, printStyle, uploadedImageUrl, previewSnapshotUrl, position, qty }) => ({ name, shirtColor, size, side, customText, font, textColor, printStyle, uploadedImageUrl, previewSnapshotUrl, position, qty, unitPrice: UNIT_PRICE }));
    const totalAmount = safeItems.reduce((sum, item) => sum + item.qty * UNIT_PRICE, 0);
    const order = new Order({ orderNumber: 'pending', items: safeItems, customer, paymentMethod, totalAmount });
    await order.validate();
    const counter = await Counter.findByIdAndUpdate('orders', { $inc: { seq: 1 } }, { upsert: true, new: true, setDefaultsOnInsert: true });
    order.orderNumber = `TEE-${1000 + counter.seq}`;
    await order.save();
    return order;
}
export async function createOrder(req, res, next) {
  try {
    if (req.body?.paymentMethod && req.body.paymentMethod !== 'COD') return res.status(400).json({ message: 'Use Stripe Checkout for card payments' });
    res.status(201).json(await buildOrder(req.body));
  } catch (error) { next(error); }
}
export async function listOrders(req, res, next) { try { const filter = {}; if (req.query.status !== undefined) { if (!statuses.includes(req.query.status)) return res.status(400).json({ message: 'Invalid order status' }); filter.status = req.query.status; } res.json(await Order.find(filter).sort({ createdAt: -1 })); } catch (error) { next(error); } }
export async function updateStatus(req, res, next) { try { if (!statuses.includes(req.body?.status)) return res.status(400).json({ message: 'Invalid order status' }); const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true }); if (!order) return res.status(404).json({ message: 'Order not found' }); res.json(order); } catch (error) { next(error); } }
