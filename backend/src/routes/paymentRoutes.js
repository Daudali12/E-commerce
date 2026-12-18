import { Router } from 'express';
import { createCheckoutSession, verifySession } from '../controllers/paymentController.js';
const router = Router();
router.post('/create-checkout-session', createCheckoutSession);
router.get('/verify-session/:sessionId', verifySession);
export default router;
