'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../components/context/AuthContext';
import { useToast } from '../../../components/context/ToastContext';
import {
  Briefcase,
  Check,
  X,
  Calendar,
  IndianRupee,
  Star,
  Users,
  MessageSquare,
  Sparkles,
  ArrowRight,
  Clock,
  ShieldCheck,
  Edit
} from 'lucide-react';
import Badge from '../../../components/ui/Badge';
import VendorCalendar from '../../../components/calendar/VendorCalendar';
import { formatINR } from '../../../lib/currency';

export default function VendorDashboardPage() {
  const { user, isVendor } = useAuth();
  const toast = useToast();

  const [vendor, setVendor] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    async function loadVendorDashboard() {
      try {
        setLoading(true);
        // Get current user profile and vendor details
        const uRes = await fetch('/api/users/profile');
        const uData = await uRes.json();
        const v = uData.vendor;
        setVendor(v);

        if (v?._id) {
          const [bRes, rRes] = await Promise.all([
            fetch('/api/bookings'),
            fetch(`/api/reviews?vendorId=${v._id}`),
          ]);
          if (bRes.ok) {
            const bData = await bRes.json();
            setBookings(bData.bookings || []);
          }
          if (rRes.ok) {
            const rData = await rRes.json();
            setReviews(rData.reviews || []);
          }
        }
      } catch (err) {
        console.error('Error fetching vendor dashboard data', err);
      } finally {
        setLoading(false);
      }
    }
    loadVendorDashboard();
  }, []);

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      setActionLoading(bookingId);
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update booking status');
      }
      toast.success(`Booking status changed to ${newStatus}`);
      // Refresh local bookings
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, status: newStatus } : b))
      );
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const pendingRequests = bookings.filter((b) => b.status === 'pending');
  const confirmedBookings = bookings.filter((b) => b.status === 'accepted');
  const totalRevenue = bookings
    .filter((b) => b.status === 'accepted' || b.status === 'completed')
    .reduce((sum, b) => sum + (b.budget || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Vendor Top Card */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-800 to-stone-950 text-white rounded-3xl p-6 sm:p-10 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
            <Briefcase className="w-3.5 h-3.5" />
            Vendor Business Suite
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight">
            {vendor?.businessName || user?.name || 'Wedding Partner'}
          </h1>
          <p className="text-xs sm:text-sm text-stone-300">
            {vendor?.category} • {vendor?.location?.city || 'Delhi NCR'} • Starting at {formatINR(vendor?.startingPrice)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {vendor?._id && (
            <Link
              href={`/vendors/${vendor._id}`}
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-sm transition-all"
            >
              Public Profile Preview
            </Link>
          )}
          <Link
            href="/profile"
            className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold shadow-md transition-all flex items-center gap-1.5"
          >
            <Edit className="w-3.5 h-3.5" />
            Edit Profile & Services
          </Link>
        </div>
      </div>

      {/* 4 Performance Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-stone-500">Incoming Requests</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <h3 className="font-serif text-2xl font-bold text-stone-900">{pendingRequests.length}</h3>
          <p className="text-[11px] text-stone-400 mt-1">Pending your response</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-stone-500">Confirmed Events</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <h3 className="font-serif text-2xl font-bold text-stone-900">{confirmedBookings.length}</h3>
          <p className="text-[11px] text-stone-400 mt-1">Locked in your calendar</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-stone-500">Total Booked Volume</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <h3 className="font-serif text-2xl font-bold text-stone-900">{formatINR(totalRevenue)}</h3>
          <p className="text-[11px] text-stone-400 mt-1">Confirmed wedding contracts</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase text-stone-500">Reputation Rating</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
              <Star className="w-4 h-4 fill-amber-400" />
            </div>
          </div>
          <h3 className="font-serif text-2xl font-bold text-stone-900">
            {vendor?.rating?.toFixed(1) || '5.0'} / 5.0
          </h3>
          <p className="text-[11px] text-stone-400 mt-1">Based on {reviews.length} reviews</p>
        </div>
      </div>

      {/* Main Grid: Incoming Booking Requests (Left) + Interactive Calendar (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Booking Requests */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-stone-100 flex items-center justify-between">
            <div>
              <h3 className="font-serif text-xl font-bold text-stone-900">Booking Management</h3>
              <p className="text-xs text-stone-500">Review, accept, or decline couple inquiries</p>
            </div>
            <span className="text-xs font-bold text-stone-600 bg-stone-100 px-2.5 py-1 rounded-full">
              {bookings.length} Total
            </span>
          </div>

          {bookings.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Clock className="w-8 h-8 text-stone-300 mx-auto" />
              <p className="text-xs text-stone-500 font-medium">No booking inquiries yet.</p>
              <p className="text-[11px] text-stone-400">
                Couples will reach out to you directly when browsing the marketplace.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {bookings.map((booking) => {
                const customer = booking.customer || {};
                const isPending = booking.status === 'pending';

                return (
                  <div key={booking._id} className="p-5 space-y-3 hover:bg-stone-50/50 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <img
                          src={customer.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                          alt={customer.name || 'Couple'}
                          className="w-10 h-10 rounded-full object-cover border border-rose-200"
                        />
                        <div>
                          <h4 className="font-serif font-bold text-sm text-stone-900">{customer.name || 'Customer'}</h4>
                          <p className="text-[11px] text-stone-400">{customer.email} {customer.phone ? `• ${customer.phone}` : ''}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge status={booking.status} />
                        <span className="text-sm font-bold text-stone-900">{formatINR(booking.budget)}</span>
                      </div>
                    </div>

                    <div className="bg-stone-50 p-3 rounded-xl border border-stone-100 text-xs space-y-1">
                      <p className="font-semibold text-stone-800">
                        {booking.serviceName} • Event Date: <span className="text-rose-600 font-bold">{booking.eventDate}</span> • Guests: {booking.guestCount || 100}
                      </p>
                      {booking.notes && (
                        <p className="text-stone-500 italic">&ldquo;{booking.notes}&rdquo;</p>
                      )}
                    </div>

                    {/* Action buttons */}
                    {isPending && (
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          disabled={actionLoading === booking._id}
                          onClick={() => handleUpdateStatus(booking._id, 'rejected')}
                          className="px-3.5 py-1.5 rounded-xl border border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100 text-xs font-semibold transition-colors flex items-center gap-1"
                        >
                          <X className="w-3.5 h-3.5" /> Decline
                        </button>
                        <button
                          type="button"
                          disabled={actionLoading === booking._id}
                          onClick={() => handleUpdateStatus(booking._id, 'accepted')}
                          className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Accept & Confirm Date
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Calendar on the Right */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl font-bold text-stone-900">Your Calendar Control</h3>
            <span className="text-xs text-stone-500">Click any date to block/unblock</span>
          </div>
          {vendor?._id ? (
            <VendorCalendar vendorId={vendor._id} isOwner={true} />
          ) : (
            <div className="bg-white p-6 rounded-2xl border text-center text-xs text-stone-400">
              Complete your vendor profile to manage calendar.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
