import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { mkdir } from 'node:fs/promises';
import connectDB from './config/db.js';
import { uploadDir } from './middleware/upload.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import uploadRoutes from './routes/uploadRoutes.js';
import templateRoutes from './routes/templateRoutes.js';
import designRoutes from './routes/designRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import authRoutes from './routes/authRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import { webhook } from './controllers/paymentController.js';
const app = express();
const allowedOrigins = new Set();
for (const value of [process.env.CLIENT_URL || 'http://localhost:3000', ...(process.env.CLIENT_URLS || '').split(',')]) {
  try { if (value.trim()) allowedOrigins.add(new URL(value.trim()).origin); } catch { /* ignore malformed entries */ }
}
const localOrigin = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;
const lanOrigin = /^https?:\/\/(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i;
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    if (process.env.NODE_ENV !== 'production' && (localOrigin.test(origin) || lanOrigin.test(origin))) return callback(null, true);
    return callback(null, false);
  },
  credentials: true,
}));
app.use(morgan('combined'));
app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), webhook);
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(uploadDir, { index: false, fallthrough: false, setHeaders: res => res.setHeader('X-Content-Type-Options', 'nosniff') }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', message: 'Custom Tee Studio API is running' }));
app.use('/api/upload', uploadRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/designs', designRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/auth', authRoutes);
app.use(notFound);
app.use(errorHandler);
async function start() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required');
  await mkdir(uploadDir, { recursive: true });
  await connectDB();
  app.listen(process.env.PORT || 5000, () => console.log(`API listening on port ${process.env.PORT || 5000}`));
}
start().catch(error => { console.error('Unable to start API:', error.message); process.exitCode = 1; });
