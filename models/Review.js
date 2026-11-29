import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema({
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
  booking: {
    type: mongoose.Schema.Types.Mixed,
    ref: 'Booking',
    required: true,
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: 1,
    max: 5,
  },
  comment: {
    type: String,
    required: [true, 'Review comment is required'],
    maxlength: 1000,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Ensure one review per booking
ReviewSchema.index({ booking: 1 }, { unique: true });

export default mongoose.models.Review || mongoose.model('Review', ReviewSchema);
