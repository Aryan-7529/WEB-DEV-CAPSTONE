import express from 'express';
import {
  addProductReview,
  createProduct,
  deleteProduct,
  getProductById,
  getProducts,
  updateProduct,
} from '../controllers/productController.js';
import {
  authorize,
  protect,
  requireApprovedSeller,
} from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import {
  productSchema,
  reviewSchema,
  updateProductSchema,
} from '../validators/schemas.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProductById);

router.post(
  '/',
  protect,
  authorize('seller', 'admin'),
  requireApprovedSeller,
  validateBody(productSchema),
  createProduct
);

router.put(
  '/:id',
  protect,
  authorize('seller', 'admin'),
  requireApprovedSeller,
  validateBody(updateProductSchema),
  updateProduct
);

router.delete(
  '/:id',
  protect,
  authorize('seller', 'admin'),
  deleteProduct
);

router.post(
  '/:id/reviews',
  protect,
  authorize('customer'),
  validateBody(reviewSchema),
  addProductReview
);

export default router;
