import { Product } from '../models/Product.js';
import { Review } from '../models/Review.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/products
 * Public catalog browsing with keyword search, category/price filters, sorting, and pagination.
 */
export const getProducts = asyncHandler(async (req, res) => {
  const {
    q,
    category,
    minPrice,
    maxPrice,
    sellerId,
    sort = 'newest',
    page = '1',
    limit = '12',
  } = req.query;

  const filter = { isPublished: true };

  if (q && q.trim()) {
    const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
  }

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (sellerId) {
    filter.seller = sellerId;
  }

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { ratingsAverage: -1, ratingsCount: -1 },
  };
  const sortOrder = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('seller', 'name sellerProfile.storeName sellerProfile.isApproved')
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    message: 'Products retrieved successfully.',
    data: {
      products,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum) || 1,
      },
    },
  });
});

/**
 * GET /api/products/:id
 * Public endpoint returning full product details and customer reviews.
 */
export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate(
    'seller',
    'name email sellerProfile.storeName sellerProfile.storeDescription'
  );

  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const reviews = await Review.find({ product: product._id })
    .populate('customer', 'name')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    message: 'Product details retrieved successfully.',
    data: {
      product,
      reviews,
    },
  });
});

/**
 * POST /api/products
 * Approved Seller (or Admin) creates a new product listing.
 */
export const createProduct = asyncHandler(async (req, res) => {
  const payload = { ...req.body, seller: req.user._id };
  if (!payload.imageUrl) {
    delete payload.imageUrl;
  }

  const product = await Product.create(payload);

  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    data: product,
  });
});

/**
 * PUT /api/products/:id
 * Seller owner (or Admin) updates a product listing.
 */
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const isOwner = product.seller.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to update this product.', 403);
  }

  Object.assign(product, req.body);
  await product.save();

  res.status(200).json({
    success: true,
    message: 'Product updated successfully.',
    data: product,
  });
});

/**
 * DELETE /api/products/:id
 * Seller owner (or Admin) deletes a product listing.
 */
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const isOwner = product.seller.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to delete this product.', 403);
  }

  await Review.deleteMany({ product: product._id });
  await product.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully.',
    data: { id: req.params.id },
  });
});

/**
 * POST /api/products/:id/reviews
 * Customer adds or updates a review for a product.
 */
export const addProductReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const { rating, comment } = req.body;

  let review = await Review.findOne({
    product: product._id,
    customer: req.user._id,
  });

  if (review) {
    review.rating = rating;
    review.comment = comment;
    await review.save();
  } else {
    review = await Review.create({
      product: product._id,
      customer: req.user._id,
      rating,
      comment,
    });
  }

  const populated = await review.populate('customer', 'name');

  res.status(201).json({
    success: true,
    message: 'Review submitted successfully.',
    data: populated,
  });
});
