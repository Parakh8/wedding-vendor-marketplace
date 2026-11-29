import mongoose from 'mongoose';

const WishlistSchema = new mongoose.Schema({
  _id: {
    type: mongoose.Schema.Types.Mixed,
  },
  customer: {
    type: mongoose.Schema.Types.Mixed,
    ref: 'User',
    required: true,
  },
  vendor: {
    type: mongoose.Schema.Types.Mixed,
    ref: 'Vendor',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

WishlistSchema.index({ customer: 1, vendor: 1 }, { unique: true });

export default mongoose.models.Wishlist || mongoose.model('Wishlist', WishlistSchema);
