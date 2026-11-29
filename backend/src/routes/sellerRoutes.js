import express from 'express';
import {
  getSellerDashboard,
  getSellerOrders,
  getSellerProducts,
  updateSellerOrderItemStatus,
} from '../controllers/sellerController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { updateSellerItemStatusSchema } from '../validators/schemas.js';

const router = express.Router();

router.use(protect, authorize('seller'));

router.get('/dashboard', getSellerDashboard);
router.get('/products', getSellerProducts);
router.get('/orders', getSellerOrders);
router.patch(
  '/orders/:orderId/items/:itemId',
  validateBody(updateSellerItemStatusSchema),
  updateSellerOrderItemStatus
);

export default router;
