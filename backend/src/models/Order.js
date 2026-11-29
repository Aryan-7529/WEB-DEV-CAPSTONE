import mongoose from 'mongoose';

export const ITEM_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
export const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  imageUrl: { type: String, default: '' },
  itemStatus: {
    type: String,
    enum: ITEM_STATUSES,
    default: 'Pending',
  },
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: 'Order must contain at least one item',
      },
    },
    shippingAddress: {
      fullName: { type: String, required: true, trim: true },
      street: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      postalCode: { type: String, required: true, trim: true },
      country: { type: String, required: true, trim: true, default: 'India' },
      phone: { type: String, required: true, trim: true },
    },
    paymentMethod: {
      type: String,
      enum: ['COD', 'Card', 'UPI'],
      default: 'COD',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Refunded'],
      default: 'Pending',
    },
    subtotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, required: true, min: 0, default: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.pre('save', async function assignOrderNumber(next) {
  if (!this.orderNumber) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = `ORD-${1001 + count}`;
  }
  next();
});

/**
 * Derives the aggregate order status from the individual vendor item statuses.
 */
orderSchema.methods.syncOverallStatus = function syncOverallStatus() {
  const statuses = this.items.map((item) => item.itemStatus);
  if (statuses.every((s) => s === 'Cancelled')) {
    this.status = 'Cancelled';
  } else if (statuses.every((s) => s === 'Delivered' || s === 'Cancelled')) {
    this.status = 'Delivered';
  } else if (statuses.some((s) => s === 'Shipped' || s === 'Delivered')) {
    this.status = 'Shipped';
  } else if (statuses.some((s) => s === 'Confirmed')) {
    this.status = 'Processing';
  } else {
    this.status = 'Pending';
  }
};

export const Order = mongoose.model('Order', orderSchema);
