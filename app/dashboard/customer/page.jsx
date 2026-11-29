'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../components/context/AuthContext';
import { useWishlist } from '../../../components/context/WishlistContext';
import {
  Calendar,
  IndianRupee,
  Heart,
  Sparkles,
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import Badge from '../../../components/ui/Badge';
import ReviewModal from '../../../components/review/ReviewModal';
import { formatINR } from '../../../lib/currency';

export default function CustomerDashboardPage() {
  const { user, isCustomer } = useAuth();
  const { wishlistCount } = useWishlist();

  const [bookings, setBookings] = useState([]);
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewBooking, setReviewBooking] = useState(null);

  useEffect(() => {
    async function loadCustomerDashboard() {
      try {
        setLoading(true);
        const [bRes, budRes] = await Promise.all([
          fetch('/api/bookings'),
          fetch('/api/budget'),
        ]);

        if (bRes.ok) {
          const bData = await bRes.json();
          setBookings(bData.bookings || []);
        }
        if (budRes.ok) {
          const budData = await budRes.json();
          setBudget(budData.budget || null);
        }
      } catch (err) {
        console.error('Error loading dashboard data', err);
      } finally {
        setLoading(false);
      }
    }
    loadCustomerDashboard();
  }, []);

  const totalSpent = budget?.expenses?.reduce((sum, e) => sum + (e.actualCost || 0), 0) || 0;
  const totalBudget = budget?.totalBudget || 3500000;
  const confirmedBookings = bookings.filter((b) => b.status === 'accepted' || b.status === 'completed');
  const pendingBookings = bookings.filter((b) => b.status === 'pending');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-rose-50 via-white to-amber-50 rounded-3xl p-6 sm:p-10 border border-rose-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
            <Sparkles className="w-3.5 h-3.5" />
            Couple Planning Suite
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
            Welcome, {user?.name || 'Couple'}
          </h1>
          <p className="text-xs sm:text-sm text-stone-600">
            {user?.weddingDate ? (
              <>Wedding Date: <strong>{new Date(user.weddingDate).toLocaleDateString(undefined, { dateStyle: 'long' })}</strong></>
            ) : (
              'Manage your vendor inquiries, contracts, and wedding budget effortlessly.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/budget"
            className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-rose-600 text-white text-xs font-semibold shadow-sm transition-all"
          >
            Open Budget Planner
          </Link>
          <Link
            href="/vendors"
            className="px-5 py-2.5 rounded-xl border border-stone-200 hover:border-rose-300 text-stone-800 text-xs font-semibold bg-white transition-all"
          >
            Explore Vendors
          </Link>
        </div>
      </div>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-stone-500">Confirmed Vendors</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <h3 className="font-serif text-2xl font-bold text-stone-900">{confirmedBookings.length}</h3>
          <p className="text-[11px] text-stone-400 mt-1">Booked for your big day</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-stone-500">Pending Requests</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <h3 className="font-serif text-2xl font-bold text-stone-900">{pendingBookings.length}</h3>
          <p className="text-[11px] text-stone-400 mt-1">Awaiting vendor review</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-stone-500">Total Spent</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <h3 className="font-serif text-2xl font-bold text-stone-900">{formatINR(totalSpent)}</h3>
          <p className="text-[11px] text-stone-400 mt-1">of {formatINR(totalBudget)} allocated</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-stone-500">Saved Wishlist</span>
            <div className="w-8 h-8 rounded-xl bg-pink-50 text-rose-500 flex items-center justify-center">
              <Heart className="w-4 h-4 fill-rose-500" />
            </div>
          </div>
          <h3 className="font-serif text-2xl font-bold text-stone-900">{wishlistCount}</h3>
          <p className="text-[11px] text-stone-400 mt-1">Vendors saved to compare</p>
        </div>
      </div>

      {/* Bookings Section */}
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-stone-100 flex items-center justify-between">
          <div>
            <h3 className="font-serif text-xl font-bold text-stone-900">Your Booking Inquiries</h3>
            <p className="text-xs text-stone-500">Track status, event dates, and vendor responses</p>
          </div>
          <Link
            href="/bookings"
            className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1"
          >
            All Bookings <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {bookings.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <Calendar className="w-10 h-10 text-stone-300 mx-auto" />
            <h4 className="font-serif font-bold text-base text-stone-800">No booking requests submitted yet</h4>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              Find wedding photographers, venues, and caterers, check their calendar, and submit a booking request.
            </p>
            <Link
              href="/vendors"
              className="inline-flex px-5 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-rose-600 transition-colors"
            >
              Discover Vendors
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {bookings.slice(0, 5).map((booking) => {
              const vendor = booking.vendor || {};
              const isEligibleForReview = booking.status === 'completed' || booking.status === 'accepted';

              return (
                <div
                  key={booking._id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-stone-50/50 transition-colors"
                >
                  <div className="flex items-start gap-3.5">
                    <img
                      src={vendor.coverImage || 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=200&q=80'}
                      alt={vendor.businessName || 'Vendor'}
                      className="w-14 h-14 rounded-xl object-cover border border-stone-200 shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-serif font-bold text-sm text-stone-900">
                          {vendor.businessName || 'Wedding Vendor'}
                        </h4>
                        <Badge status={booking.status} />
                      </div>
                      <p className="text-xs text-stone-500">
                        {booking.serviceName} • Event Date: <strong>{booking.eventDate}</strong>
                      </p>
                      {booking.vendorNotes && (
                        <p className="text-xs text-stone-600 bg-amber-50/80 p-2 rounded-lg border border-amber-100 italic">
                          &ldquo;{booking.vendorNotes}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                    <span className="font-bold text-stone-900 text-sm">
                      {formatINR(booking.budget)}
                    </span>

                    {isEligibleForReview && (
                      <button
                        type="button"
                        onClick={() => setReviewBooking(booking)}
                        className="px-3 py-1.5 rounded-xl border border-amber-300 text-amber-800 bg-amber-50 hover:bg-amber-100 text-xs font-semibold flex items-center gap-1 transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Write Review
                      </button>
                    )}

                    <Link
                      href={`/vendors/${vendor._id}`}
                      className="px-3.5 py-1.5 rounded-xl border border-stone-200 hover:border-rose-300 text-stone-700 text-xs font-semibold hover:bg-white transition-colors"
                    >
                      View Vendor
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {reviewBooking && (
        <ReviewModal
          isOpen={!!reviewBooking}
          onClose={() => setReviewBooking(null)}
          booking={reviewBooking}
        />
      )}
    </div>
  );
}
