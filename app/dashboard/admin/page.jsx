'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../components/context/AuthContext';
import { useToast } from '../../../components/context/ToastContext';
import {
  ShieldCheck,
  Users,
  Briefcase,
  Calendar,
  Star,
  CheckCircle2,
  XCircle,
  Trash2,
  Sparkles,
  Search,
  Filter,
  IndianRupee
} from 'lucide-react';
import Badge from '../../../components/ui/Badge';
import { formatINR } from '../../../lib/currency';

export default function AdminDashboardPage() {
  const { user, isAdmin } = useAuth();
  const toast = useToast();

  const [stats, setStats] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState('vendors'); // 'vendors' | 'bookings' | 'reviews' | 'users'

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [sRes, vRes, bRes, rRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/vendors'),
        fetch('/api/bookings'),
        fetch('/api/reviews'),
      ]);

      if (sRes.ok) {
        const sData = await sRes.json();
        setStats(sData.stats);
      }
      if (vRes.ok) {
        const vData = await vRes.json();
        setVendors(vData.vendors || []);
      }
      if (bRes.ok) {
        const bData = await bRes.json();
        setBookings(bData.bookings || []);
      }
      if (rRes.ok) {
        const rData = await rRes.json();
        setReviews(rData.reviews || []);
      }
    } catch (err) {
      console.error('Error fetching admin data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleToggleApproval = async (vendorId, currentApproved) => {
    try {
      const res = await fetch('/api/admin/vendors', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vendorId, isApproved: !currentApproved }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`Vendor ${!currentApproved ? 'approved' : 'suspended'}`);
        loadAdminData();
      } else {
        toast.error(data.error);
      }
    } catch (e) {
      toast.error('Failed to update vendor');
    }
  };

  const handleToggleFeatured = async (vendorId, currentFeatured) => {
    try {
      const res = await fetch('/api/admin/vendors', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vendorId, featured: !currentFeatured }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`Vendor ${!currentFeatured ? 'marked as featured' : 'unfeatured'}`);
        loadAdminData();
      } else {
        toast.error(data.error);
      }
    } catch (e) {
      toast.error('Failed to update vendor');
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!confirm('Are you sure you want to remove this review from the marketplace?')) return;
    try {
      const res = await fetch(`/api/reviews?id=${reviewId}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        toast.success('Inappropriate review removed');
        setReviews((prev) => prev.filter((r) => r._id !== reviewId));
      } else {
        toast.error(data.error);
      }
    } catch (e) {
      toast.error('Failed to remove review');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Admin Title Header */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-800 to-stone-950 text-white rounded-3xl p-6 sm:p-10 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <img
            src={user?.avatar || '/admin-avatar.jpg'}
            alt={user?.name || 'Admin'}
            className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-400 shadow-lg ring-4 ring-white/10"
          />
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
              <ShieldCheck className="w-3.5 h-3.5 text-rose-400" />
              Primary Platform Administrator
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight">
              {user?.name || 'Parakh Tyagi (Admin)'}
            </h1>
            <p className="text-xs sm:text-sm text-stone-300">
              {user?.email || 'parakhtyagi8218@gmail.com'} • Supervise registered couples, verify vendor accounts, and manage marketplace operations.
            </p>
          </div>
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm">
          <span className="text-xs font-semibold uppercase text-stone-500">Total Users</span>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
            {stats?.totalUsers || '0'}
          </h3>
          <p className="text-[11px] text-stone-400 mt-1">{stats?.customers || 0} Couples • {stats?.vendors || 0} Vendors</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm">
          <span className="text-xs font-semibold uppercase text-stone-500">Total Bookings</span>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-rose-600 mt-1">
            {stats?.totalBookings || '0'}
          </h3>
          <p className="text-[11px] text-stone-400 mt-1">{stats?.acceptedBookings || 0} Confirmed • {stats?.pendingBookings || 0} Pending</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm">
          <span className="text-xs font-semibold uppercase text-stone-500">Gross Contract Vol</span>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-emerald-600 mt-1">
            {formatINR(stats?.totalVolume || 0)}
          </h3>
          <p className="text-[11px] text-stone-400 mt-1">Facilitated bookings</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm">
          <span className="text-xs font-semibold uppercase text-stone-500">Published Reviews</span>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-amber-500 mt-1">
            {stats?.totalReviews || '0'}
          </h3>
          <p className="text-[11px] text-stone-400 mt-1">Platform community feedback</p>
        </div>
      </div>

      {/* Tabs Control */}
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
        <div className="border-b border-stone-100 px-6 pt-4 flex gap-4 overflow-x-auto">
          {[
            { id: 'vendors', label: `Manage Vendors (${vendors.length})` },
            { id: 'bookings', label: `Monitor Bookings (${bookings.length})` },
            { id: 'reviews', label: `Review Moderation (${reviews.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 text-xs sm:text-sm font-semibold transition-all border-b-2 shrink-0 ${
                activeTab === tab.id
                  ? 'border-rose-600 text-rose-600'
                  : 'border-transparent text-stone-500 hover:text-stone-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* TAB 1: VENDORS */}
          {activeTab === 'vendors' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-100 text-stone-400 uppercase tracking-wider text-[11px]">
                    <th className="pb-3 font-semibold">Vendor / Business</th>
                    <th className="pb-3 font-semibold">Category</th>
                    <th className="pb-3 font-semibold">Location</th>
                    <th className="pb-3 font-semibold">Starting Price</th>
                    <th className="pb-3 font-semibold">Rating</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {vendors.map((v) => (
                    <tr key={v._id} className="hover:bg-stone-50/50">
                      <td className="py-3.5 pr-4 flex items-center gap-3">
                        <img
                          src={v.coverImage}
                          alt={v.businessName}
                          className="w-10 h-10 rounded-xl object-cover border border-stone-200 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-stone-900 text-sm">{v.businessName}</p>
                          <p className="text-stone-400 text-[11px]">{v.contact?.email}</p>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-stone-600 font-medium">{v.category}</td>
                      <td className="py-3.5 pr-4 text-stone-600">{v.location?.city}</td>
                      <td className="py-3.5 pr-4 font-bold text-stone-900">{formatINR(v.startingPrice)}</td>
                      <td className="py-3.5 pr-4">
                        <span className="flex items-center gap-1 font-semibold text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-400" /> {v.rating?.toFixed(1) || '5.0'}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <Badge
                          status={v.isApproved ? 'approved' : 'rejected'}
                          text={v.isApproved ? 'Approved' : 'Pending Approval'}
                        />
                      </td>
                      <td className="py-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(v._id, v.featured)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                            v.featured
                              ? 'bg-amber-100 text-amber-900 border-amber-300'
                              : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
                          }`}
                        >
                          {v.featured ? '★ Featured' : 'Feature'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleApproval(v._id, v.isApproved)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                            v.isApproved
                              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'bg-emerald-600 text-white hover:bg-emerald-700'
                          }`}
                        >
                          {v.isApproved ? 'Suspend' : 'Approve'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 2: BOOKINGS */}
          {activeTab === 'bookings' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-100 text-stone-400 uppercase tracking-wider text-[11px]">
                    <th className="pb-3 font-semibold">Couple</th>
                    <th className="pb-3 font-semibold">Vendor</th>
                    <th className="pb-3 font-semibold">Event Date</th>
                    <th className="pb-3 font-semibold">Service</th>
                    <th className="pb-3 font-semibold">Budget</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {bookings.map((b) => (
                    <tr key={b._id} className="hover:bg-stone-50/50">
                      <td className="py-3.5 pr-4">
                        <p className="font-bold text-stone-900">{b.customer?.name || 'Customer'}</p>
                        <p className="text-stone-400 text-[11px]">{b.customer?.email}</p>
                      </td>
                      <td className="py-3.5 pr-4 font-medium text-stone-800">
                        {b.vendor?.businessName || 'Vendor'}
                      </td>
                      <td className="py-3.5 pr-4 font-bold text-rose-600">{b.eventDate}</td>
                      <td className="py-3.5 pr-4 text-stone-600">{b.serviceName}</td>
                      <td className="py-3.5 pr-4 font-bold text-stone-900">{formatINR(b.budget)}</td>
                      <td className="py-3.5 pr-4">
                        <Badge status={b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: REVIEWS MODERATION */}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="p-4 bg-stone-50 rounded-2xl border border-stone-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-stone-900 text-xs">
                        {rev.customer?.name || 'Customer'}
                      </span>
                      <span className="text-stone-400 text-[11px]">reviewed</span>
                      <span className="font-semibold text-rose-600 text-xs">
                        {rev.vendor?.businessName || 'Vendor'}
                      </span>
                      <span className="flex items-center text-amber-500 font-bold text-xs ml-2">
                        ★ {rev.rating} / 5
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 italic leading-relaxed">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteReview(rev._id)}
                    className="self-end sm:self-center px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
