import mongoose from 'mongoose';
import { Product } from './Product.js';

const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
      maxlength: [600, 'Comment cannot exceed 600 characters'],
    },
  },
  {
    timestamps: true,
  }
);

reviewSchema.index({ product: 1, customer: 1 }, { unique: true });

reviewSchema.statics.calcAverageRatings = async function calcAverageRatings(productId) {
  const stats = await this.aggregate([
    { $match: { product: productId } },
    {
      $group: {
        _id: '$product',
        ratingsCount: { $sum: 1 },
        ratingsAverage: { $avg: '$rating' },
      },
    },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      ratingsCount: stats[0].ratingsCount,
      ratingsAverage: stats[0].ratingsAverage,
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      ratingsCount: 0,
      ratingsAverage: 0,
    });
  }
};

reviewSchema.post('save', async function updateRatingsAfterSave() {
  await this.constructor.calcAverageRatings(this.product);
});

reviewSchema.post('findOneAndDelete', async function updateRatingsAfterDelete(doc) {
  if (doc) {
    await doc.constructor.calcAverageRatings(doc.product);
  }
});

export const Review = mongoose.model('Review', reviewSchema);
