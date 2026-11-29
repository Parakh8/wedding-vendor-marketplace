import mongoose from 'mongoose';

const ServiceItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String, default: '' },
  duration: { type: String, default: '' },
});

const VendorSchema = new mongoose.Schema({
  _id: {
    type: mongoose.Schema.Types.Mixed,
  },
  user: {
    type: mongoose.Schema.Types.Mixed,
    ref: 'User',
    required: true,
  },
  businessName: {
    type: String,
    required: [true, 'Please provide business name'],
    trim: true,
  },
  slug: {
    type: String,
    unique: true,
    sparse: true,
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: [
      'Wedding Photographers',
      'Wedding Venues',
      'Makeup Artists',
      'Caterers',
      'Wedding Planners',
      'Decorators',
      'DJs and Entertainment',
      'Bridal Wear',
      'Mehndi Artists',
      'Wedding Videographers'
    ],
  },
  shortDescription: {
    type: String,
    required: true,
    maxlength: 220,
  },
  description: {
    type: String,
    required: true,
  },
  location: {
    address: { type: String, default: '' },
    city: { type: String, required: true },
    state: { type: String, default: '' },
    zip: { type: String, default: '' },
  },
  startingPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  priceRange: {
    type: String,
    enum: ['$', '$$', '$$$', '$$$$'],
    default: '$$',
  },
  coverImage: {
    type: String,
    required: true,
  },
  portfolio: [{
    type: String,
  }],
  services: [ServiceItemSchema],
  contact: {
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    website: { type: String, default: '' },
    instagram: { type: String, default: '' },
  },
  rating: {
    type: Number,
    default: 5.0,
    min: 0,
    max: 5,
  },
  reviewCount: {
    type: Number,
    default: 0,
  },
  isApproved: {
    type: Boolean,
    default: true,
  },
  featured: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Vendor || mongoose.model('Vendor', VendorSchema);
