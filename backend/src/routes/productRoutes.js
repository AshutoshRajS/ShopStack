import { Router } from 'express';
import { getProducts, getProductById, createProduct, replaceProduct, patchProduct, deleteProduct } from '../controllers/productController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();
router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', authenticate, authorize('admin', 'manager'), createProduct);
router.put('/:id', authenticate, authorize('admin', 'manager'), replaceProduct);
router.patch('/:id', authenticate, authorize('admin', 'manager'), patchProduct);
router.delete('/:id', authenticate, authorize('admin'), deleteProduct);
export default router;
