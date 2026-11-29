import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Review } from '../models/Review.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/admin/stats
 * Returns platform-wide metrics for the Admin Console.
 */
export const getPlatformStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalCustomers,
    totalSellers,
    pendingSellers,
    totalProducts,
    orders,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'seller' }),
    User.countDocuments({ role: 'seller', 'sellerProfile.isApproved': false }),
    Product.countDocuments(),
    Order.find().select('totalAmount status'),
  ]);

  const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
  const totalGMV = activeOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  res.status(200).json({
    success: true,
    message: 'Platform statistics retrieved successfully.',
    data: {
      totalUsers,
      totalCustomers,
      totalSellers,
      pendingSellers,
      totalProducts,
      totalOrders: orders.length,
      totalGMV: Math.round(totalGMV * 100) / 100,
    },
  });
});

/**
 * GET /api/admin/users
 * Lists all registered users with optional role filter.
 */
export const getAllUsers = asyncHandler(async (req, res) => {
  const { role } = req.query;
  const filter = role && role !== 'all' ? { role } : {};
  const users = await User.find(filter).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    message: 'Users retrieved successfully.',
    data: users.map((u) => u.toSafeObject()),
  });
});

/**
 * PATCH /api/admin/users/:id/status
 * Activates or suspends a user account.
 */
export const updateUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if (user._id.toString() === req.user._id.toString()) {
    throw new AppError('Administrators cannot suspend their own account.', 400);
  }

  user.isActive = isActive;
  await user.save();

  res.status(200).json({
    success: true,
    message: `User account ${isActive ? 'activated' : 'suspended'} successfully.`,
    data: user.toSafeObject(),
  });
});

/**
 * PATCH /api/admin/sellers/:id/approve
 * Approves or revokes approval for a Seller account.
 */
export const approveSeller = asyncHandler(async (req, res) => {
  const { isApproved } = req.body;
  const seller = await User.findById(req.params.id);

  if (!seller || seller.role !== 'seller') {
    throw new AppError('Seller account not found.', 404);
  }

  seller.sellerProfile.isApproved = isApproved;
  await seller.save();

  res.status(200).json({
    success: true,
    message: `Seller ${isApproved ? 'approved' : 'unapproved'} successfully.`,
    data: seller.toSafeObject(),
  });
});

/**
 * GET /api/admin/orders
 * Retrieves all platform orders for oversight.
 */
export const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate('customer', 'name email')
    .populate('items.seller', 'name sellerProfile.storeName')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    message: 'All platform orders retrieved successfully.',
    data: orders,
  });
});

/**
 * PATCH /api/admin/orders/:id/status
 * Admin overrides overall order and payment status.
 */
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, paymentStatus } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  order.status = status;
  if (paymentStatus) {
    order.paymentStatus = paymentStatus;
  }
  await order.save();

  res.status(200).json({
    success: true,
    message: 'Order status updated by Admin.',
    data: order,
  });
});

/**
 * DELETE /api/admin/products/:id
 * Admin removes any product from the marketplace.
 */
export const adminDeleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  await Review.deleteMany({ product: product._id });
  await product.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Product removed by Admin.',
    data: { id: req.params.id },
  });
});
