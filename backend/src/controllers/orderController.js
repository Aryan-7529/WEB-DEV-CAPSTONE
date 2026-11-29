import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const FREE_SHIPPING_THRESHOLD = 999;
const FLAT_SHIPPING_FEE = 79;

/**
 * POST /api/orders
 * Customer places a multi-vendor order; validates inventory and deducts stock.
 */
export const placeOrder = asyncHandler(async (req, res) => {
  const { items: requestedItems, shippingAddress, paymentMethod } = req.body;

  const productIds = requestedItems.map((i) => i.productId);
  const products = await Product.find({ _id: { $in: productIds }, isPublished: true });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const orderItems = [];
  let subtotal = 0;

  for (const item of requestedItems) {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new AppError(`Product ${item.productId} was not found or is unavailable.`, 404);
    }
    if (product.stock < item.quantity) {
      throw new AppError(
        `Insufficient stock for "${product.name}". Available: ${product.stock}.`,
        400
      );
    }

    orderItems.push({
      product: product._id,
      seller: product.seller,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      imageUrl: product.imageUrl,
      itemStatus: 'Pending',
    });

    subtotal += product.price * item.quantity;
  }

  // Deduct stock after all items pass validation
  for (const item of requestedItems) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.productId, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );
    if (!updated) {
      throw new AppError('Stock changed during checkout. Please retry.', 409);
    }
  }

  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const totalAmount = Math.round((subtotal + shippingFee) * 100) / 100;

  const order = await Order.create({
    customer: req.user._id,
    items: orderItems,
    shippingAddress,
    paymentMethod,
    paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Paid',
    subtotal: Math.round(subtotal * 100) / 100,
    shippingFee,
    totalAmount,
  });

  res.status(201).json({
    success: true,
    message: 'Order placed successfully.',
    data: order,
  });
});

/**
 * GET /api/orders/my-orders
 * Customer retrieves their own order history.
 */
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ customer: req.user._id })
    .populate('items.seller', 'name sellerProfile.storeName')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    message: 'Personal orders retrieved successfully.',
    data: orders,
  });
});

/**
 * GET /api/orders/:id
 * Customer (owner), participating Seller, or Admin retrieves order details.
 */
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('customer', 'name email')
    .populate('items.seller', 'name sellerProfile.storeName');

  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const isCustomerOwner = order.customer._id.toString() === req.user._id.toString();
  const isSellerInOrder = order.items.some(
    (item) => item.seller._id.toString() === req.user._id.toString()
  );

  if (!isCustomerOwner && !isSellerInOrder && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to view this order.', 403);
  }

  res.status(200).json({
    success: true,
    message: 'Order retrieved successfully.',
    data: order,
  });
});

/**
 * PATCH /api/orders/:id/cancel
 * Customer cancels a Pending order and restores product stock.
 */
export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  if (order.customer.toString() !== req.user._id.toString()) {
    throw new AppError('You are not authorized to cancel this order.', 403);
  }

  if (order.status !== 'Pending') {
    throw new AppError(
      `Only Pending orders can be cancelled. Current status: ${order.status}.`,
      400
    );
  }

  for (const item of order.items) {
    item.itemStatus = 'Cancelled';
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
  }

  order.status = 'Cancelled';
  if (order.paymentStatus === 'Paid') {
    order.paymentStatus = 'Refunded';
  }
  await order.save();

  res.status(200).json({
    success: true,
    message: 'Order cancelled and inventory restored.',
    data: order,
  });
});
