'use client';

import React, { useState } from 'react';
import Modal from '../ui/Modal';
import RatingStars from '../ui/RatingStars';
import { useToast } from '../context/ToastContext';
import { MessageSquare, AlertCircle } from 'lucide-react';

export default function ReviewModal({
  isOpen,
  onClose,
  booking,
  onReviewSubmitted,
}) {
  const toast = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!comment.trim()) {
      setErrorMsg('Please write a review comment sharing your experience.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendorId: booking?.vendor?._id || booking?.vendor,
          bookingId: booking?._id,
          rating,
          comment: comment.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit review');
      }

      toast.success('Your review was published!');
      if (onReviewSubmitted) onReviewSubmitted(data.review);
      onClose();
    } catch (err) {
      setErrorMsg(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const vendorName = booking?.vendor?.businessName || 'the vendor';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Review ${vendorName}`} maxWidth="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="text-center py-2">
          <p className="text-xs text-stone-500 mb-2 font-medium">How was your wedding experience?</p>
          <div className="flex justify-center">
            <RatingStars rating={rating} interactive={true} onChange={setRating} size="lg" />
          </div>
          <p className="text-xs font-semibold text-amber-600 mt-1">
            {rating === 5 ? 'Exceptional! (5 Stars)' : rating === 4 ? 'Great (4 Stars)' : rating === 3 ? 'Good (3 Stars)' : rating === 2 ? 'Fair (2 Stars)' : 'Poor (1 Star)'}
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
            Your Feedback *
          </label>
          <div className="relative">
            <MessageSquare className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
            <textarea
              rows="4"
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What made this vendor special? Would you recommend them to other wedding couples?"
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>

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
            {loading ? 'Submitting...' : 'Post Review'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
