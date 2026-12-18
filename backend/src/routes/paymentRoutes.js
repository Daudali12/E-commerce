import { Router } from 'express';
import { createCheckoutSession, verifySession } from '../controllers/paymentController.js';
const router = Router();
// Wrap async handlers so rejected promises always reach the JSON error handler
// instead of leaving the request hanging.
const wrap = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
router.post('/create-checkout-session', wrap(createCheckoutSession));
router.get('/verify-session/:sessionId', wrap(verifySession));
export default router;
