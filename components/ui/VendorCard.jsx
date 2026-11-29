'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, MapPin, Star, Sparkles, CheckCircle2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';

import { formatINR } from '../../lib/currency';

export default function VendorCard({ vendor }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const wishlisted = isInWishlist(vendor._id);

  const formattedPrice = formatINR(vendor.startingPrice || 0);

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-stone-200/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col hover:-translate-y-1">
      {/* Cover Image Container */}
      <div className="relative h-56 w-full overflow-hidden bg-stone-100">
        <Image
          src={vendor.coverImage || 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80'}
          alt={vendor.businessName}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 via-transparent to-black/20" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-md text-stone-800 shadow-sm flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500" />
            {vendor.category}
          </span>
          {vendor.featured && (
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500 text-white shadow-sm">
              Featured
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(vendor._id, vendor);
          }}
          className={`absolute top-3 right-3 p-2.5 rounded-full backdrop-blur-md transition-all duration-200 shadow-md ${
            wishlisted
              ? 'bg-rose-50 text-rose-500 scale-110'
              : 'bg-white/80 hover:bg-white text-stone-600 hover:text-rose-500'
          }`}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-rose-500' : ''}`} />
        </button>

        {/* Location & Rating overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
          <span className="flex items-center gap-1 font-medium bg-black/40 backdrop-blur-sm px-2 py-1 rounded-md">
            <MapPin className="w-3.5 h-3.5 text-rose-300" />
            {vendor.location?.city || 'Local'}{vendor.location?.state ? `, ${vendor.location.state}` : ''}
          </span>

          <span className="flex items-center gap-1 font-semibold bg-black/40 backdrop-blur-sm px-2 py-1 rounded-md text-amber-300">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {vendor.rating?.toFixed(1) || '5.0'}
            <span className="text-white/80 text-[11px] font-normal">({vendor.reviewCount || 0})</span>
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className="font-serif font-bold text-lg text-stone-900 group-hover:text-rose-600 transition-colors line-clamp-1">
              {vendor.businessName}
            </h3>
            {vendor.isApproved && (
              <span title="Verified Vendor" className="shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </span>
            )}
          </div>

          <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed mb-4">
            {vendor.shortDescription || vendor.description}
          </p>
        </div>

        {/* Pricing & CTA */}
        <div className="pt-3 border-t border-stone-100 flex items-center justify-between mt-auto">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-stone-600 block font-medium">Starting from</span>
            <span className="text-base font-bold text-stone-900">{formattedPrice}</span>
          </div>

          <Link
            href={`/vendors/${vendor._id}`}
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-semibold bg-stone-900 hover:bg-rose-600 text-white shadow-sm hover:shadow transition-all duration-200"
          >
            View Profile
          </Link>
        </div>
      </div>
    </div>
  );
}
