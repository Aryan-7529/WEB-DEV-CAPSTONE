import express from 'express';
import {
  cancelMyOrder,
  getMyOrders,
  getOrderById,
  placeOrder,
} from '../controllers/orderController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { placeOrderSchema } from '../validators/schemas.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('customer'), validateBody(placeOrderSchema), placeOrder);
router.get('/my-orders', authorize('customer'), getMyOrders);
router.get('/:id', getOrderById);
router.patch('/:id/cancel', authorize('customer'), cancelMyOrder);

export default router;
