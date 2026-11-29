'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../components/context/AuthContext';
import { useToast } from '../../components/context/ToastContext';
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Sparkles,
  ArrowRight,
  Filter,
  IndianRupee
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import ReviewModal from '../../components/review/ReviewModal';
import { formatINR } from '../../lib/currency';

export default function BookingsManagementPage() {
  const { user, isVendor } = useAuth();
  const toast = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all'); // all | pending | accepted | completed | cancelled | rejected
  const [reviewBooking, setReviewBooking] = useState(null);

  const loadBookings = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/bookings');
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
      }
    } catch (err) {
      console.error('Error fetching bookings', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleUpdateStatus = async (bookingId, status) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update booking');
      }
      toast.success(`Booking ${status}`);
      loadBookings();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (activeFilter === 'all') return true;
    return b.status === activeFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-rose-50 via-white to-amber-50 rounded-3xl p-6 sm:p-10 border border-rose-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-rose-600 block mb-1">
            {isVendor ? 'Vendor Client Bookings' : 'Couple Inquiries & Reservations'}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
            Booking Management
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Track confirmed dates, client inquiries, and wedding milestone agreements.
          </p>
        </div>

        <Link
          href="/vendors"
          className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-rose-600 text-white text-xs font-semibold shadow-sm transition-all self-start sm:self-auto"
        >
          Explore More Vendors
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-stone-200">
        {[
          { id: 'all', label: `All (${bookings.length})` },
          { id: 'pending', label: `Pending (${bookings.filter((b) => b.status === 'pending').length})` },
          { id: 'accepted', label: `Confirmed (${bookings.filter((b) => b.status === 'accepted').length})` },
          { id: 'completed', label: `Completed (${bookings.filter((b) => b.status === 'completed').length})` },
          { id: 'rejected', label: `Declined (${bookings.filter((b) => b.status === 'rejected').length})` },
          { id: 'cancelled', label: `Cancelled (${bookings.filter((b) => b.status === 'cancelled').length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
              activeFilter === tab.id
                ? 'bg-rose-500 text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {filteredBookings.length === 0 ? (
          <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center space-y-3">
            <Calendar className="w-10 h-10 text-stone-300 mx-auto" />
            <h4 className="font-serif font-bold text-lg text-stone-800">
              No bookings under &ldquo;{activeFilter}&rdquo;
            </h4>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              Any wedding inquiries or confirmed events in this status will appear right here.
            </p>
          </div>
        ) : (
          filteredBookings.map((b) => {
            const vendor = b.vendor || {};
            const customer = b.customer || {};
            const isCompletedOrAccepted = b.status === 'completed' || b.status === 'accepted';

            return (
              <div
                key={b._id}
                className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={vendor.coverImage || 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=200&q=80'}
                    alt={vendor.businessName || 'Vendor'}
                    className="w-16 h-16 rounded-2xl object-cover border border-stone-200 shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif font-bold text-base text-stone-900">
                        {isVendor ? customer.name : vendor.businessName}
                      </h3>
                      <Badge status={b.status} />
                    </div>

                    <p className="text-xs text-stone-600">
                      <strong>{b.serviceName}</strong> • Wedding Event: <strong className="text-rose-600">{b.eventDate}</strong> • Guests: {b.guestCount || 100}
                    </p>

                    {b.notes && (
                      <p className="text-xs text-stone-500 bg-stone-50 p-2 rounded-lg italic">
                        &ldquo;{b.notes}&rdquo;
                      </p>
                    )}

                    {b.vendorNotes && (
                      <p className="text-xs text-amber-900 bg-amber-50 p-2 rounded-lg border border-amber-100">
                        <strong>Vendor Message:</strong> &ldquo;{b.vendorNotes}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between md:justify-end gap-3 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-stone-100">
                  <div className="text-left md:text-right mr-2">
                    <span className="text-[10px] uppercase font-bold text-stone-400 block">Agreed Budget</span>
                    <span className="text-base font-bold text-stone-900">{formatINR(b.budget)}</span>
                  </div>

                  {/* Actions for Vendor */}
                  {isVendor && b.status === 'pending' && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(b._id, 'rejected')}
                        className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100 text-xs font-semibold"
                      >
                        Decline
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(b._id, 'accepted')}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm"
                      >
                        Confirm Date
                      </button>
                    </div>
                  )}

                  {/* Actions for Customer */}
                  {!isVendor && b.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(b._id, 'cancelled')}
                      className="px-3 py-1.5 rounded-xl border border-stone-200 text-stone-600 hover:text-rose-600 text-xs font-semibold"
                    >
                      Cancel Request
                    </button>
                  )}

                  {!isVendor && isCompletedOrAccepted && (
                    <button
                      type="button"
                      onClick={() => setReviewBooking(b)}
                      className="px-3 py-1.5 rounded-xl border border-amber-300 text-amber-800 bg-amber-50 hover:bg-amber-100 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Write Review
                    </button>
                  )}

                  {vendor._id && (
                    <Link
                      href={`/vendors/${vendor._id}`}
                      className="px-3.5 py-1.5 rounded-xl border border-stone-200 hover:border-rose-300 text-stone-700 text-xs font-semibold"
                    >
                      View Profile
                    </Link>
                  )}
                </div>
              </div>
            );
          })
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
