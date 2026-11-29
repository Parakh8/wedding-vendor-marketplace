import mongoose from 'mongoose';

const ExpenseItemSchema = new mongoose.Schema({
  _id: {
    type: mongoose.Schema.Types.Mixed,
  },
  title: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
    enum: [
      'Venue',
      'Photography',
      'Catering',
      'Decoration',
      'Makeup',
      'Clothing',
      'Entertainment',
      'Miscellaneous'
    ],
  },
  estimatedCost: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  actualCost: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  paid: {
    type: Boolean,
    default: false,
  },
  notes: {
    type: String,
    default: '',
  },
  date: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const BudgetSchema = new mongoose.Schema({
  _id: {
    type: mongoose.Schema.Types.Mixed,
  },
  customer: {
    type: mongoose.Schema.Types.Mixed,
    ref: 'User',
    required: true,
    unique: true,
  },
  totalBudget: {
    type: Number,
    required: true,
    default: 3500000,
  },
  expenses: [ExpenseItemSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Budget || mongoose.model('Budget', BudgetSchema);
