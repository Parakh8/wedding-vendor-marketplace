'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, ArrowRight, Sparkles } from 'lucide-react';
import { useWishlist } from '../../components/context/WishlistContext';
import { useAuth } from '../../components/context/AuthContext';
import VendorCard from '../../components/ui/VendorCard';

export default function WishlistPage() {
  const { user } = useAuth();
  const { wishlist, loading } = useWishlist();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-rose-50 via-white to-amber-50 rounded-3xl p-6 sm:p-10 border border-rose-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-rose-600 block mb-1">
            Curated Favorites
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
            My Wedding Wishlist
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Compare your shortlisted photographers, dream venues, caterers, and decorators.
          </p>
        </div>

        <Link
          href="/vendors"
          className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-rose-600 text-white text-xs font-semibold shadow-sm transition-all self-start sm:self-auto"
        >
          Explore More Vendors
        </Link>
      </div>

      {!user ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center space-y-3">
          <Heart className="w-10 h-10 text-rose-300 mx-auto" />
          <h3 className="font-serif font-bold text-xl text-stone-900">Sign in to view your wishlist</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Create an account or log in to keep track of all your favorite wedding service providers across devices.
          </p>
          <Link
            href="/login"
            className="inline-flex px-6 py-2.5 rounded-xl bg-rose-500 text-white text-xs font-semibold hover:bg-rose-600 transition-colors"
          >
            Sign In Now
          </Link>
        </div>
      ) : wishlist.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-14 text-center space-y-3">
          <Heart className="w-12 h-12 text-stone-300 mx-auto" />
          <h3 className="font-serif font-bold text-xl text-stone-900">Your wishlist is currently empty</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Browse our vendor marketplace and click the heart icon on any vendor card to save them here.
          </p>
          <Link
            href="/vendors"
            className="inline-flex px-6 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-rose-600 transition-colors"
          >
            Discover Vendors
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((item) => {
            const vendor = item.vendor;
            if (!vendor) return null;
            return <VendorCard key={item._id || vendor._id} vendor={vendor} />;
          })}
        </div>
      )}
    </div>
  );
}
