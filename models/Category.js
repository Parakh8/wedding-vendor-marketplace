import mongoose from 'mongoose';

const CategorySchema = new mongoose.Schema({
  _id: {
    type: mongoose.Schema.Types.Mixed,
  },
  name: {
    type: String,
    required: true,
    unique: true,
  },
  slug: {
    type: String,
    required: true,
    unique: true,
  },
  icon: {
    type: String,
    default: 'Sparkles',
  },
  description: {
    type: String,
    default: '',
  },
  image: {
    type: String,
    required: true,
  },
  vendorCount: {
    type: Number,
    default: 0,
  },
});

export default mongoose.models.Category || mongoose.model('Category', CategorySchema);
