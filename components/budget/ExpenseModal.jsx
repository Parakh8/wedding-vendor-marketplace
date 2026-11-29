'use client';

import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { useToast } from '../context/ToastContext';
import { IndianRupee, Tag, Calendar, FileText, CheckSquare, Square } from 'lucide-react';

const CATEGORIES = [
  'Venue',
  'Photography',
  'Catering',
  'Decoration',
  'Makeup',
  'Clothing',
  'Entertainment',
  'Miscellaneous'
];

export default function ExpenseModal({
  isOpen,
  onClose,
  expenseToEdit = null,
  onSuccess,
}) {
  const toast = useToast();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Venue');
  const [estimatedCost, setEstimatedCost] = useState('');
  const [actualCost, setActualCost] = useState('');
  const [paid, setPaid] = useState(false);
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (expenseToEdit) {
      setTitle(expenseToEdit.title || '');
      setCategory(expenseToEdit.category || 'Venue');
      setEstimatedCost(expenseToEdit.estimatedCost || '');
      setActualCost(expenseToEdit.actualCost || '');
      setPaid(Boolean(expenseToEdit.paid));
      setDate(expenseToEdit.date || '');
      setNotes(expenseToEdit.notes || '');
    } else {
      setTitle('');
      setCategory('Venue');
      setEstimatedCost('');
      setActualCost('');
      setPaid(false);
      setDate('');
      setNotes('');
    }
  }, [expenseToEdit, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Expense title is required');
      return;
    }

    try {
      setLoading(true);
      const isEdit = !!expenseToEdit;
      const url = isEdit
        ? `/api/budget/expenses/${expenseToEdit.id || expenseToEdit._id}`
        : '/api/budget/expenses';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          category,
          estimatedCost: Number(estimatedCost || 0),
          actualCost: Number(actualCost || 0),
          paid,
          date,
          notes: notes.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save expense');
      }

      toast.success(isEdit ? 'Expense updated!' : 'Expense added!');
      if (onSuccess) onSuccess(data.budget);
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={expenseToEdit ? 'Edit Budget Expense' : 'Add New Budget Expense'}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
            Expense Item Title *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Palace Mandap Advance, Sabyasachi Bridal Lehenga, Halwai Chaat Counter..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        {/* Category & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
              Category *
            </label>
            <div className="relative">
              <Tag className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
              Due / Payment Date
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>
        </div>

        {/* Estimated vs Actual Cost */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
              Estimated Cost (₹ INR)
            </label>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="number"
                min="0"
                step="500"
                placeholder="0"
                value={estimatedCost}
                onChange={(e) => setEstimatedCost(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
              Actual / Contract Cost (₹ INR)
            </label>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="number"
                min="0"
                step="500"
                placeholder="0"
                value={actualCost}
                onChange={(e) => setActualCost(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>
        </div>

        {/* Paid Checkbox */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setPaid(!paid)}
            className="flex items-center gap-2 text-sm text-stone-800 font-medium cursor-pointer"
          >
            {paid ? (
              <CheckSquare className="w-5 h-5 text-emerald-600" />
            ) : (
              <Square className="w-5 h-5 text-stone-400" />
            )}
            <span>Marked as Paid to Vendor</span>
          </button>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
            Notes / Vendor Details
          </label>
          <div className="relative">
            <FileText className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
            <textarea
              rows="2"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Token advance paid via UPI / NEFT, remainder due before Sangeet..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-rose-500 hover:bg-rose-600 text-white shadow-md transition-all disabled:opacity-50"
          >
            {loading ? 'Saving...' : expenseToEdit ? 'Save Changes' : 'Add Expense'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
