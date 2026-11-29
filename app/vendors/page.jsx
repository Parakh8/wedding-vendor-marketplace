'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Search,
  MapPin,
  Filter,
  Star,
  SlidersHorizontal,
  X,
  Sparkles,
  IndianRupee
} from 'lucide-react';
import VendorCard from '../../components/ui/VendorCard';

const CATEGORIES = [
  'All Categories',
  'Wedding Photographers',
  'Wedding Venues',
  'Makeup Artists',
  'Caterers',
  'Wedding Planners',
  'Decorators',
  'DJs and Entertainment',
  'Bridal Wear',
  'Mehndi Artists',
  'Wedding Videographers'
];

function VendorMarketplace() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All Categories');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'rating_desc');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const fetchVendors = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category && category !== 'All Categories') params.set('category', category);
      if (city) params.set('city', city);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (minRating) params.set('minRating', minRating);
      if (sort) params.set('sort', sort);

      const res = await fetch(`/api/vendors?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setVendors(data.vendors || []);
      }
    } catch (err) {
      console.error('Failed to load vendors', err);
    } finally {
      setLoading(false);
    }
  }, [search, category, city, minPrice, maxPrice, minRating, sort]);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  // Sync state if URL query params change
  useEffect(() => {
    const qCat = searchParams.get('category');
    if (qCat) setCategory(qCat);
    const qCity = searchParams.get('city');
    if (qCity) setCity(qCity);
  }, [searchParams]);

  const clearFilters = () => {
    setSearch('');
    setCategory('All Categories');
    setCity('');
    setMinPrice('');
    setMaxPrice('');
    setMinRating('');
    setSort('rating_desc');
  };

  const hasActiveFilters = search || (category && category !== 'All Categories') || city || minPrice || maxPrice || minRating;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner & Title */}
      <div className="bg-gradient-to-r from-rose-50 via-white to-amber-50 rounded-3xl p-6 sm:p-10 border border-rose-100 shadow-xs">
        <div className="max-w-3xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
            Wedding Vendor Directory
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900 leading-tight">
            Discover Exceptional Wedding Pros
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed">
            Compare packages, check verified portfolio galleries, examine real customer reviews, and reserve your date seamlessly.
          </p>
        </div>
      </div>

      {/* Main Search & Sorting Strip */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search input */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by vendor name, service, style..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        {/* City Filter */}
        <div className="relative w-full md:w-64">
          <MapPin className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Filter by city (e.g. Delhi NCR)..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="lg:hidden px-3.5 py-2 rounded-xl border border-stone-200 text-stone-700 text-xs font-semibold flex items-center gap-1.5 hover:bg-stone-50"
          >
            <Filter className="w-3.5 h-3.5 text-rose-500" />
            Filters {hasActiveFilters && '• Active'}
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-stone-500 shrink-0">Sort By:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3 py-2 rounded-xl border border-stone-200 text-stone-800 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
            >
              <option value="rating_desc">Highest Rated (★ 5.0)</option>
              <option value="popular">Most Popular (Reviews)</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const isSelected = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition-all ${
                isSelected
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'bg-white border border-stone-200 text-stone-700 hover:border-rose-300 hover:bg-rose-50/50'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Main Content Layout (Sidebar Filters + Vendor Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Filter Sidebar */}
        <aside className={`lg:block ${mobileFilterOpen ? 'block' : 'hidden'} lg:col-span-1`}>
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm space-y-6 sticky top-28">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-900 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-rose-500" />
                Refine Vendors
              </span>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                >
                  Reset All
                </button>
              )}
            </div>

            {/* Price Range */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-2">
                Starting Budget (₹ INR)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <div className="relative">
                  <span className="text-xs text-stone-400 absolute left-2.5 top-2.5">₹</span>
                  <input
                    type="number"
                    placeholder="Min ₹"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full pl-6 pr-2 py-2 rounded-xl border border-stone-200 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div className="relative">
                  <span className="text-xs text-stone-400 absolute left-2.5 top-2.5">₹</span>
                  <input
                    type="number"
                    placeholder="Max ₹"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full pl-6 pr-2 py-2 rounded-xl border border-stone-200 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>
            </div>

            {/* Minimum Rating */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-2">
                Rating
              </label>
              <div className="space-y-1.5">
                {[
                  { label: 'Any Rating', value: '' },
                  { label: '4.8 & above (Elite)', value: '4.8' },
                  { label: '4.5 & above (Top Rated)', value: '4.5' },
                  { label: '4.0 & above', value: '4.0' },
                ].map((r) => (
                  <label
                    key={r.value}
                    className="flex items-center gap-2 text-xs text-stone-700 hover:text-stone-900 cursor-pointer py-1"
                  >
                    <input
                      type="radio"
                      name="ratingFilter"
                      checked={minRating === r.value}
                      onChange={() => setMinRating(r.value)}
                      className="text-rose-500 focus:ring-rose-500"
                    />
                    <span>{r.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Platform Guarantee Notice */}
            <div className="p-3.5 bg-amber-50/60 rounded-xl border border-amber-200/60 text-xs text-amber-900 space-y-1">
              <p className="font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                Verified Wedding Pros
              </p>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                All vendors have their contracts and reviews verified by our marketplace administrators.
              </p>
            </div>
          </div>
        </aside>

        {/* Vendors Grid */}
        <div className="lg:col-span-3 space-y-4">
          {/* Active summary */}
          <div className="flex items-center justify-between text-xs text-stone-500 px-1">
            <span>
              Showing <strong className="text-stone-900">{vendors.length}</strong> available vendor{vendors.length === 1 ? '' : 's'}
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-12">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-80 bg-stone-100 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : vendors.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-xl text-stone-900">
                No matching vendors found
              </h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                Try widening your search terms, removing city filters, or adjusting the price range.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-stone-900 text-white hover:bg-rose-600 transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {vendors.map((vendor) => (
                <VendorCard key={vendor._id} vendor={vendor} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VendorMarketplacePage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-stone-400">Loading marketplace...</div>}>
      <VendorMarketplace />
    </Suspense>
  );
}
