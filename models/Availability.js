import mongoose from 'mongoose';

const AvailabilitySchema = new mongoose.Schema({
  _id: {
    type: mongoose.Schema.Types.Mixed,
  },
  vendor: {
    type: mongoose.Schema.Types.Mixed,
    ref: 'Vendor',
    required: true,
  },
  date: {
    type: String, // YYYY-MM-DD
    required: true,
  },
  status: {
    type: String,
    enum: ['blocked', 'booked'],
    default: 'blocked',
  },
  reason: {
    type: String,
    default: 'Unavailable',
  },
  booking: {
    type: mongoose.Schema.Types.Mixed,
    ref: 'Booking',
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

AvailabilitySchema.index({ vendor: 1, date: 1 }, { unique: true });

export default mongoose.models.Availability || mongoose.model('Availability', AvailabilitySchema);
