'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  MapPin,
  Star,
  CheckCircle2,
  Heart,
  Share2,
  Mail,
  Phone,
  Globe,
  Instagram,
  Calendar,
  Sparkles,
  DollarSign,
  Clock,
  ShieldCheck,
  ChevronRight,
  MessageSquare
} from 'lucide-react';
import { useWishlist } from '../../../components/context/WishlistContext';
import { useToast } from '../../../components/context/ToastContext';
import RatingStars from '../../../components/ui/RatingStars';
import VendorCalendar from '../../../components/calendar/VendorCalendar';
import BookingModal from '../../../components/booking/BookingModal';
import { formatINR } from '../../../lib/currency';

export default function VendorProfilePage() {
  const { id } = useParams();
  const toast = useToast();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [vendor, setVendor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState('');
  const [activeTab, setActiveTab] = useState('services'); // 'services' | 'portfolio' | 'reviews' | 'calendar'

  useEffect(() => {
    async function fetchVendorData() {
      try {
        setLoading(true);
        const [vRes, rRes] = await Promise.all([
          fetch(`/api/vendors/${id}`),
          fetch(`/api/reviews?vendorId=${id}`),
        ]);

        if (vRes.ok) {
          const vData = await vRes.json();
          setVendor(vData.vendor);
        }
        if (rRes.ok) {
          const rData = await rRes.json();
          setReviews(rData.reviews || []);
        }
      } catch (err) {
        console.error('Error fetching vendor profile', err);
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchVendorData();
  }, [id]);

  const handleDateSelected = (dateStr) => {
    setSelectedCalendarDate(dateStr);
    setBookingModalOpen(true);
  };

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Vendor profile link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="h-96 bg-stone-100 rounded-3xl animate-pulse mb-8" />
        <div className="h-40 bg-stone-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-serif text-3xl font-bold text-stone-900">Vendor Not Found</h2>
        <p className="text-stone-500 text-sm">
          The requested vendor profile could not be located or may have been updated.
        </p>
        <Link
          href="/vendors"
          className="inline-flex px-6 py-2.5 rounded-xl bg-rose-500 text-white text-xs font-semibold"
        >
          Back to Directory
        </Link>
      </div>
    );
  }

  const isWishlisted = isInWishlist(vendor._id);

  return (
    <div className="space-y-10 pb-20">
      {/* 1. HERO BANNER */}
      <div className="relative h-80 sm:h-96 lg:h-[420px] w-full overflow-hidden bg-stone-900">
        <Image
          src={vendor.coverImage}
          alt={vendor.businessName}
          fill
          priority
          className="object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />

        {/* Top Badges & Actions */}
        <div className="absolute top-6 left-4 sm:left-8 right-4 sm:right-8 flex items-center justify-between">
          <Link
            href="/vendors"
            className="px-3.5 py-1.5 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-semibold transition-colors flex items-center gap-1"
          >
            ← Back to Vendors
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-2.5 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-white transition-colors"
              title="Share Profile"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => toggleWishlist(vendor._id, vendor)}
              className={`p-2.5 rounded-full backdrop-blur-md transition-all ${
                isWishlisted
                  ? 'bg-rose-50 text-rose-500 scale-105'
                  : 'bg-white/20 hover:bg-white/30 text-white hover:text-rose-300'
              }`}
              title="Save to Wishlist"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
            </button>
          </div>
        </div>

        {/* Bottom Hero Info */}
        <div className="absolute bottom-6 left-4 sm:left-8 right-4 sm:right-8 text-white max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/90 text-white backdrop-blur-sm">
              {vendor.category}
            </span>
            {vendor.featured && (
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500 text-white">
                Featured Partner
              </span>
            )}
            {vendor.isApproved && (
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/90 text-white flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified
              </span>
            )}
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mb-2">
            {vendor.businessName}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-stone-200">
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4 text-rose-400" />
              {vendor.location?.city || 'Local'}{vendor.location?.state ? `, ${vendor.location.state}` : ''}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-amber-300 font-semibold">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              {vendor.rating?.toFixed(1) || '5.0'} ({vendor.reviewCount || reviews.length} Reviews)
            </span>
            <span>•</span>
            <span className="font-semibold text-rose-200">
              Starting from {formatINR(vendor.startingPrice)}
            </span>
          </div>
        </div>
      </div>

      {/* 2. BODY CONTENT + STICKY BOOKING SIDEBAR */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Main Info Column */}
          <div className="lg:col-span-8 space-y-10">
            {/* Tabs Bar */}
            <div className="flex items-center gap-2 border-b border-stone-200 pb-2 overflow-x-auto scrollbar-none">
              {[
                { id: 'services', label: 'Services & Pricing' },
                { id: 'portfolio', label: `Portfolio Gallery (${vendor.portfolio?.length || 0})` },
                { id: 'calendar', label: 'Live Availability Calendar' },
                { id: 'reviews', label: `Customer Reviews (${reviews.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all shrink-0 ${
                    activeTab === tab.id
                      ? 'bg-stone-900 text-white shadow-sm'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB 1: Services & Pricing + About */}
            {activeTab === 'services' && (
              <div className="space-y-8 animate-fade-in">
                {/* About Bio */}
                <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-sm space-y-3">
                  <h3 className="font-serif text-xl font-bold text-stone-900">About the Business</h3>
                  <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-line">
                    {vendor.description}
                  </p>
                </div>

                {/* Services List */}
                <div className="space-y-4">
                  <h3 className="font-serif text-xl font-bold text-stone-900">Wedding Packages & Pricing</h3>
                  <div className="space-y-3">
                    {vendor.services && vendor.services.length > 0 ? (
                      vendor.services.map((svc, idx) => (
                        <div
                          key={idx}
                          className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm hover:border-rose-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-serif font-bold text-base text-stone-900">{svc.name}</h4>
                              {svc.duration && (
                                <span className="text-[11px] font-medium text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> {svc.duration}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-stone-500 leading-relaxed max-w-xl">
                              {svc.description}
                            </p>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between shrink-0 gap-2">
                            <span className="text-xl font-bold text-stone-900">
                              {formatINR(svc.price)}
                            </span>
                            <button
                              type="button"
                              onClick={() => setBookingModalOpen(true)}
                              className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-500 hover:bg-rose-600 text-white shadow-sm transition-all"
                            >
                              Request Package
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-stone-400">Custom wedding packages available upon inquiry.</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Portfolio Gallery */}
            {activeTab === 'portfolio' && (
              <div className="space-y-4 animate-fade-in">
                <h3 className="font-serif text-xl font-bold text-stone-900">Visual Portfolio</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {vendor.portfolio && vendor.portfolio.length > 0 ? (
                    vendor.portfolio.map((imgUrl, i) => (
                      <div
                        key={i}
                        className="group relative h-64 rounded-2xl overflow-hidden bg-stone-100 border border-stone-200 shadow-sm"
                      >
                        <Image
                          src={imgUrl}
                          alt={`${vendor.businessName} portfolio ${i + 1}`}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-stone-400">No portfolio images uploaded yet.</p>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: Availability Calendar */}
            {activeTab === 'calendar' && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <h3 className="font-serif text-xl font-bold text-stone-900">
                    Live Wedding Availability
                  </h3>
                  <p className="text-xs text-stone-500 mt-1">
                    Dates marked in green are open. Click an available date to start your booking inquiry.
                  </p>
                </div>
                <VendorCalendar
                  vendorId={vendor._id}
                  isOwner={false}
                  selectedDate={selectedCalendarDate}
                  onSelectDate={handleDateSelected}
                />
              </div>
            )}

            {/* TAB 4: Customer Reviews */}
            {activeTab === 'reviews' && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-xl font-bold text-stone-900">
                    Verified Couple Reviews ({reviews.length})
                  </h3>
                  <div className="flex items-center gap-2">
                    <RatingStars rating={Math.round(vendor.rating || 5)} size="md" />
                    <span className="font-bold text-stone-900 text-sm">
                      {vendor.rating?.toFixed(1) || '5.0'} / 5.0
                    </span>
                  </div>
                </div>

                {reviews.length === 0 ? (
                  <div className="bg-white p-8 rounded-2xl border border-stone-200 text-center space-y-2">
                    <MessageSquare className="w-8 h-8 text-stone-300 mx-auto" />
                    <p className="text-xs text-stone-500 font-medium">No reviews written yet.</p>
                    <p className="text-[11px] text-stone-400">
                      Reviews are submitted by couples after completed bookings.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((rev) => (
                      <div
                        key={rev._id}
                        className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <img
                              src={rev.customer?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                              alt={rev.customer?.name || 'Reviewer'}
                              className="w-10 h-10 rounded-full object-cover border border-rose-200"
                            />
                            <div>
                              <h4 className="text-xs font-bold text-stone-900">
                                {rev.customer?.name || 'Verified Couple'}
                              </h4>
                              <p className="text-[10px] text-stone-400">
                                {new Date(rev.createdAt).toLocaleDateString(undefined, {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </p>
                            </div>
                          </div>
                          <RatingStars rating={rev.rating} size="sm" />
                        </div>
                        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed italic">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sticky Booking & Contact Sidebar Card */}
          <div className="lg:col-span-4 sticky top-28 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xl space-y-6">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-stone-400 font-bold block">
                  Starting Investment
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="font-serif text-3xl font-bold text-stone-900">
                    {formatINR(vendor.startingPrice)}
                  </span>
                  <span className="text-xs text-stone-500 font-normal">/ base package</span>
                </div>
              </div>

              {/* Instant Book CTA */}
              <button
                type="button"
                onClick={() => setBookingModalOpen(true)}
                className="w-full py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                Request Booking Date
              </button>

              {/* Direct Vendor Contact details */}
              <div className="pt-4 border-t border-stone-100 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                  Vendor Direct Contact
                </span>

                {vendor.contact?.phone && (
                  <a
                    href={`tel:${vendor.contact.phone}`}
                    className="flex items-center gap-2.5 text-xs text-stone-600 hover:text-rose-600 transition-colors"
                  >
                    <Phone className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>{vendor.contact.phone}</span>
                  </a>
                )}

                {vendor.contact?.email && (
                  <a
                    href={`mailto:${vendor.contact.email}`}
                    className="flex items-center gap-2.5 text-xs text-stone-600 hover:text-rose-600 transition-colors"
                  >
                    <Mail className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>{vendor.contact.email}</span>
                  </a>
                )}

                {vendor.location?.address && (
                  <div className="flex items-start gap-2.5 text-xs text-stone-600">
                    <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{vendor.location.address}, {vendor.location.city}</span>
                  </div>
                )}

                {vendor.contact?.website && (
                  <a
                    href={vendor.contact.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2.5 text-xs text-stone-600 hover:text-rose-600 transition-colors"
                  >
                    <Globe className="w-4 h-4 text-rose-500 shrink-0" />
                    <span className="truncate">{vendor.contact.website}</span>
                  </a>
                )}
              </div>

              {/* Trust Badges */}
              <div className="pt-4 border-t border-stone-100 space-y-2 text-xs text-stone-500">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Double-booking guarantee protection</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Verified identity and professional credentials</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <BookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        vendor={vendor}
        initialDate={selectedCalendarDate}
      />
    </div>
  );
}
