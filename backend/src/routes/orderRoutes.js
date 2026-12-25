import { Router } from 'express';
import { createOrder, getMyOrders, getAllOrders, updateOrderStatus } from '../controllers/orderController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();
router.use(authenticate);
router.post('/', createOrder);
router.get('/my-orders', getMyOrders);
router.get('/', authorize('admin', 'manager'), getAllOrders);
router.patch('/:id/status', authorize('admin', 'manager'), updateOrderStatus);
export default router;
