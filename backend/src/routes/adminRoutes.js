import express from 'express';
import {
  adminDeleteProduct,
  approveSeller,
  getAllOrders,
  getAllUsers,
  getPlatformStats,
  updateOrderStatus,
  updateUserStatus,
} from '../controllers/adminController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import {
  adminApproveSellerSchema,
  adminUpdateOrderStatusSchema,
  adminUpdateUserStatusSchema,
} from '../validators/schemas.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getPlatformStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/status', validateBody(adminUpdateUserStatusSchema), updateUserStatus);
router.patch('/sellers/:id/approve', validateBody(adminApproveSellerSchema), approveSeller);
router.get('/orders', getAllOrders);
router.patch('/orders/:id/status', validateBody(adminUpdateOrderStatusSchema), updateOrderStatus);
router.delete('/products/:id', adminDeleteProduct);

export default router;
