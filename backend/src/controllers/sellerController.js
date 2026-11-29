import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/seller/dashboard
 * Returns KPI summary for the authenticated Seller.
 */
export const getSellerDashboard = asyncHandler(async (req, res) => {
  const sellerId = req.user._id;

  const [products, orders] = await Promise.all([
    Product.find({ seller: sellerId }).sort({ createdAt: -1 }),
    Order.find({ 'items.seller': sellerId }).sort({ createdAt: -1 }),
  ]);

  let totalRevenue = 0;
  let totalUnitsSold = 0;
  let pendingFulfillments = 0;

  for (const order of orders) {
    for (const item of order.items) {
      if (item.seller.toString() === sellerId.toString()) {
        if (item.itemStatus !== 'Cancelled') {
          totalRevenue += item.price * item.quantity;
          totalUnitsSold += item.quantity;
        }
        if (item.itemStatus === 'Pending' || item.itemStatus === 'Confirmed') {
          pendingFulfillments += 1;
        }
      }
    }
  }

  const lowStockProducts = products.filter((p) => p.stock <= 5);

  res.status(200).json({
    success: true,
    message: 'Seller dashboard metrics retrieved successfully.',
    data: {
      isApproved: Boolean(req.user.sellerProfile?.isApproved),
      storeName: req.user.sellerProfile?.storeName || req.user.name,
      stats: {
        totalProducts: products.length,
        totalOrders: orders.length,
        totalUnitsSold,
        pendingFulfillments,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        lowStockCount: lowStockProducts.length,
      },
      lowStockProducts,
    },
  });
});

/**
 * GET /api/seller/products
 * Lists all products owned by the authenticated Seller (including unpublished).
 */
export const getSellerProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ seller: req.user._id }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    message: 'Seller products retrieved successfully.',
    data: products,
  });
});

/**
 * GET /api/seller/orders
 * Lists orders containing at least one product belonging to the authenticated Seller.
 */
export const getSellerOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ 'items.seller': req.user._id })
    .populate('customer', 'name email')
    .sort({ createdAt: -1 });

  const scopedOrders = orders.map((order) => {
    const sellerItems = order.items.filter(
      (item) => item.seller.toString() === req.user._id.toString()
    );
    const sellerSubtotal = sellerItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    return {
      _id: order._id,
      orderNumber: order.orderNumber,
      customer: order.customer,
      shippingAddress: order.shippingAddress,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      status: order.status,
      createdAt: order.createdAt,
      items: sellerItems,
      sellerSubtotal: Math.round(sellerSubtotal * 100) / 100,
    };
  });

  res.status(200).json({
    success: true,
    message: 'Seller orders retrieved successfully.',
    data: scopedOrders,
  });
});

/**
 * PATCH /api/seller/orders/:orderId/items/:itemId
 * Seller updates fulfillment status for their own line item inside an order.
 */
export const updateSellerOrderItemStatus = asyncHandler(async (req, res) => {
  const { orderId, itemId } = req.params;
  const { itemStatus } = req.body;

  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const targetItem = order.items.id(itemId);
  if (!targetItem) {
    throw new AppError('Order item not found.', 404);
  }

  if (targetItem.seller.toString() !== req.user._id.toString()) {
    throw new AppError('You can only update fulfillment for your own products.', 403);
  }

  if (targetItem.itemStatus === 'Cancelled') {
    throw new AppError('Cancelled items cannot be updated.', 400);
  }

  targetItem.itemStatus = itemStatus;
  if (itemStatus === 'Cancelled') {
    await Product.findByIdAndUpdate(targetItem.product, {
      $inc: { stock: targetItem.quantity },
    });
  }

  order.syncOverallStatus();
  if (order.status === 'Delivered') {
    order.paymentStatus = 'Paid';
  }
  await order.save();

  res.status(200).json({
    success: true,
    message: `Item status updated to ${itemStatus}.`,
    data: order,
  });
});
