import mongoose from 'mongoose';

const BookingSchema = new mongoose.Schema({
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
  eventDate: {
    type: String, // Stored as YYYY-MM-DD for easy string comparison and calendar matching
    required: [true, 'Event date is required'],
  },
  serviceName: {
    type: String,
    required: [true, 'Service selection is required'],
  },
  budget: {
    type: Number,
    required: [true, 'Budget is required'],
  },
  guestCount: {
    type: Number,
    default: 100,
  },
  notes: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'cancelled', 'completed'],
    default: 'pending',
  },
  vendorNotes: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Booking || mongoose.model('Booking', BookingSchema);
