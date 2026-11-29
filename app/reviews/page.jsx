'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Star, MessageSquare, Quote, Sparkles, ArrowRight } from 'lucide-react';
import RatingStars from '../../components/ui/RatingStars';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAllReviews() {
      try {
        setLoading(true);
        const res = await fetch('/api/reviews');
        if (res.ok) {
          const data = await res.json();
          setReviews(data.reviews || []);
        }
      } catch (e) {
        console.error('Failed to load reviews', e);
      } finally {
        setLoading(false);
      }
    }
    fetchAllReviews();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-rose-50 via-white to-amber-50 rounded-3xl p-6 sm:p-10 border border-rose-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-rose-600 block mb-1">
            Community Love & Feedback
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
            Real Couple Reviews & Ratings
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            100% verified experiences from couples who booked their wedding vendors through Wedding Vendor Marketplace.
          </p>
        </div>

        <Link
          href="/vendors"
          className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-rose-600 text-white text-xs font-semibold shadow-sm transition-all self-start sm:self-auto"
        >
          Explore Top Vendors
        </Link>
      </div>

      {/* Reviews List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reviews.map((rev) => {
          const vendor = rev.vendor || {};
          const customer = rev.customer || {};

          return (
            <div
              key={rev._id}
              className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <RatingStars rating={rev.rating} size="sm" />
                  <span className="text-[11px] text-stone-400">
                    {new Date(rev.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed italic">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                {/* Reviewer info */}
                <div className="flex items-center gap-2.5">
                  <img
                    src={customer.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                    alt={customer.name || 'Couple'}
                    className="w-9 h-9 rounded-full object-cover border border-rose-200"
                  />
                  <div>
                    <h4 className="font-serif font-bold text-xs text-stone-900">{customer.name || 'Verified Couple'}</h4>
                    <span className="text-[10px] text-emerald-600 font-semibold">✓ Verified Booking</span>
                  </div>
                </div>

                {/* Vendor tag */}
                {vendor._id && (
                  <Link
                    href={`/vendors/${vendor._id}`}
                    className="text-xs font-bold text-rose-600 hover:text-rose-700 text-right max-w-[130px] truncate"
                  >
                    {vendor.businessName}
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
