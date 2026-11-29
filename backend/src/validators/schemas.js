import { z } from 'zod';
import { PRODUCT_CATEGORIES } from '../models/Product.js';
import { ITEM_STATUSES, ORDER_STATUSES } from '../models/Order.js';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  role: z.enum(['customer', 'seller']).default('customer'),
  phone: z.string().trim().optional().default(''),
  storeName: z.string().trim().optional().default(''),
  storeDescription: z.string().trim().optional().default(''),
  gstNumber: z.string().trim().optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(20).optional(),
  address: z
    .object({
      street: z.string().trim().optional(),
      city: z.string().trim().optional(),
      state: z.string().trim().optional(),
      postalCode: z.string().trim().optional(),
      country: z.string().trim().optional(),
    })
    .optional(),
  sellerProfile: z
    .object({
      storeName: z.string().trim().min(2).max(100).optional(),
      storeDescription: z.string().trim().max(500).optional(),
      gstNumber: z.string().trim().max(30).optional(),
    })
    .optional(),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(140),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(2000),
  price: z.coerce.number().positive('Price must be greater than 0'),
  compareAtPrice: z.coerce.number().nonnegative().nullable().optional(),
  category: z.enum(PRODUCT_CATEGORIES),
  stock: z.coerce.number().int().nonnegative('Stock cannot be negative'),
  imageUrl: z.string().trim().url('Image URL must be a valid URL').optional().or(z.literal('')),
  isPublished: z.boolean().optional().default(true),
});

export const updateProductSchema = productSchema.partial();

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(3, 'Comment must be at least 3 characters').max(600),
});

export const placeOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1, 'productId is required'),
        quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1'),
      })
    )
    .min(1, 'Order must contain at least one item'),
  shippingAddress: z.object({
    fullName: z.string().trim().min(2, 'Full name is required'),
    street: z.string().trim().min(3, 'Street address is required'),
    city: z.string().trim().min(2, 'City is required'),
    state: z.string().trim().min(2, 'State is required'),
    postalCode: z.string().trim().min(3, 'Postal code is required'),
    country: z.string().trim().min(2).default('India'),
    phone: z.string().trim().min(6, 'Phone number is required'),
  }),
  paymentMethod: z.enum(['COD', 'Card', 'UPI']).default('COD'),
});

export const updateSellerItemStatusSchema = z.object({
  itemStatus: z.enum(ITEM_STATUSES),
});

export const adminUpdateUserStatusSchema = z.object({
  isActive: z.boolean(),
});

export const adminApproveSellerSchema = z.object({
  isApproved: z.boolean(),
});

export const adminUpdateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  paymentStatus: z.enum(['Pending', 'Paid', 'Refunded']).optional(),
});
