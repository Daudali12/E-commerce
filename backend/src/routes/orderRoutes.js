import { Router } from 'express';
import auth from '../middleware/auth.js';
import { createOrder, listOrders, updateStatus } from '../controllers/orderController.js';
const router = Router(); router.post('/', createOrder); router.get('/', auth, listOrders); router.patch('/:id/status', auth, updateStatus); export default router;
