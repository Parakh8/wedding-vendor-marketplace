'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Search,
  MapPin,
  Sparkles,
  Camera,
  Building2,
  UtensilsCrossed,
  Flower2,
  Calculator,
  CalendarCheck,
  ShieldCheck,
  Heart,
  ArrowRight,
  Star,
  Users,
  CheckCircle2,
  Quote
} from 'lucide-react';
import VendorCard from '../components/ui/VendorCard';

export default function HomePage() {
  const router = useRouter();
  const [vendors, setVendors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchCategory, setSearchCategory] = useState('');
  const [searchCity, setSearchCity] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [vRes, cRes] = await Promise.all([
          fetch('/api/vendors?featured=true'),
          fetch('/api/categories'),
        ]);
        const vData = await vRes.json();
        const cData = await cRes.json();
        setVendors(vData.vendors || []);
        setCategories(cData.categories || []);
      } catch (err) {
        console.error('Error fetching home data', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCategory) params.set('category', searchCategory);
    if (searchCity) params.set('city', searchCity);
    router.push(`/vendors?${params.toString()}`);
  };

  return (
    <div className="space-y-20 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[620px] lg:min-h-[700px] flex items-center justify-center text-white overflow-hidden">
        {/* Background Wedding Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=2000&q=85"
            alt="Royal Indian Wedding Ceremony"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-stone-950/55 backdrop-blur-[1px]" />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-transparent to-stone-950/40" />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-rose-200 text-xs sm:text-sm font-semibold mb-6 animate-fade-in shadow-lg">
            <Sparkles className="w-4 h-4 text-amber-300" />
            India&apos;s #1 Shaadi & Wedding Vendor Marketplace
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white mb-6 leading-[1.15]">
            Where Your Dream Royal Shaadi Begins With The <span className="italic font-light text-rose-200">Perfect Team</span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg md:text-xl text-stone-200 mb-10 font-light leading-relaxed">
            Discover verified photographers, royal heritage palaces across Rajasthan, master halwais, bridal couture, and mehndi artists across India. Check live availability, compare packages in ₹ INR, and manage your budget in one place.
          </p>

          {/* Interactive Search Bar */}
          <form
            onSubmit={handleSearch}
            className="bg-white/95 backdrop-blur-xl p-3 sm:p-4 rounded-2xl sm:rounded-full shadow-2xl border border-white/40 max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-12 gap-3 text-stone-800"
          >
            {/* Category Select */}
            <div className="sm:col-span-5 flex items-center gap-3 px-4 py-2 border-b sm:border-b-0 sm:border-r border-stone-200">
              <Camera className="w-5 h-5 text-rose-500 shrink-0" />
              <div className="text-left w-full">
                <span className="block text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                  Service Category
                </span>
                <select
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value)}
                  className="w-full text-sm font-semibold text-stone-800 bg-transparent focus:outline-none cursor-pointer"
                >
                  <option value="">All Wedding Categories</option>
                  <option value="Wedding Photographers">Wedding Photographers</option>
                  <option value="Wedding Venues">Wedding Venues & Palaces</option>
                  <option value="Makeup Artists">Makeup Artists</option>
                  <option value="Caterers">Caterers & Halwais</option>
                  <option value="Wedding Planners">Wedding Planners</option>
                  <option value="Decorators">Decorators & Mandaps</option>
                  <option value="DJs and Entertainment">DJs & Baraat Dhol</option>
                  <option value="Bridal Wear">Bridal Wear & Lehengas</option>
                  <option value="Mehndi Artists">Mehndi Artists</option>
                  <option value="Wedding Videographers">Wedding Cinematography</option>
                </select>
              </div>
            </div>

            {/* City/Location Input */}
            <div className="sm:col-span-4 flex items-center gap-3 px-4 py-2 border-b sm:border-b-0 sm:border-r border-stone-200">
              <MapPin className="w-5 h-5 text-rose-500 shrink-0" />
              <div className="text-left w-full">
                <span className="block text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                  Location / City
                </span>
                <input
                  type="text"
                  placeholder="e.g. Delhi NCR, Udaipur, Jaipur, Mumbai, Goa..."
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  className="w-full text-sm font-semibold text-stone-800 bg-transparent focus:outline-none placeholder:text-stone-400"
                />
              </div>
            </div>

            {/* Search Button */}
            <div className="sm:col-span-3 flex items-center">
              <button
                type="submit"
                className="w-full h-full py-3.5 px-6 rounded-xl sm:rounded-full bg-rose-500 hover:bg-rose-600 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 group"
              >
                <Search className="w-4 h-4 group-hover:scale-110 transition-transform" />
                Find Vendors
              </button>
            </div>
          </form>

          {/* Quick Category Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-6 text-xs text-stone-300">
            <span className="font-medium text-stone-400">Popular searches:</span>
            {['Wedding Photographers', 'Wedding Venues', 'Makeup Artists', 'Mehndi Artists', 'Caterers'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setSearchCategory(c);
                  router.push(`/vendors?category=${encodeURIComponent(c)}`);
                }}
                className="px-3 py-1 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-sm border border-white/20 text-stone-200 transition-colors"
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. STATS TRUST STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="bg-white rounded-2xl shadow-xl border border-stone-200/80 p-6 sm:p-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <p className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">15,000+</p>
            <p className="text-xs sm:text-sm text-stone-500 font-medium mt-1">Verified Shaadi Pros</p>
          </div>
          <div>
            <p className="font-serif text-3xl sm:text-4xl font-bold text-rose-600">50,000+</p>
            <p className="text-xs sm:text-sm text-stone-500 font-medium mt-1">Indian Weddings Planned</p>
          </div>
          <div>
            <p className="font-serif text-3xl sm:text-4xl font-bold text-amber-500">4.9 / 5.0</p>
            <p className="text-xs sm:text-sm text-stone-500 font-medium mt-1">Average Review Score</p>
          </div>
          <div>
            <p className="font-serif text-3xl sm:text-4xl font-bold text-emerald-600">100%</p>
            <p className="text-xs sm:text-sm text-stone-500 font-medium mt-1">Muhurat Date Guard</p>
          </div>
        </div>
      </section>

      {/* 3. EXPLORE CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600 mb-1 block">
              Curated Services
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
              Explore by Wedding Category
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600 hover:text-rose-700 transition-colors"
          >
            Browse All 10 Categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat._id || cat.slug}
              href={`/vendors?category=${encodeURIComponent(cat.name)}`}
              className="group relative h-48 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-stone-200"
            >
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
                className="object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/30 to-transparent group-hover:from-rose-950/80 transition-colors" />
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="font-serif font-bold text-sm leading-tight text-white group-hover:text-rose-200 transition-colors">
                  {cat.name}
                </p>
                <p className="text-[11px] text-stone-300 mt-0.5">
                  {cat.vendorCount || '5+'} Specialists
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. FEATURED VENDORS SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600 mb-1 block">
              Handpicked Spotlight
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
              Top Rated Wedding Vendors
            </h2>
          </div>
          <Link
            href="/vendors"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600 hover:text-rose-700 transition-colors"
          >
            Explore All Vendors <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {vendors.slice(0, 6).map((vendor) => (
            <VendorCard key={vendor._id} vendor={vendor} />
          ))}
        </div>
      </section>

      {/* 5. INTERACTIVE BUDGET PLANNER SPOTLIGHT BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-[#fff7f9] via-[#fffdf9] to-[#fbf5ea] rounded-3xl p-8 sm:p-12 border border-rose-200/80 shadow-lg relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
                <Calculator className="w-3.5 h-3.5" />
                Featured Free Tool
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 leading-tight">
                Plan & Master Your Shaadi Budget Without the Spreadsheet Stress
              </h3>
              <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-xl">
                Set your total wedding ceiling, log estimated quotes vs. actual contracts, track paid advances, and visualize where every rupee goes across Royal Palaces, Cinematography, Halwai Catering, and Bridal Couture.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  href="/budget"
                  className="px-6 py-3 rounded-xl bg-stone-900 hover:bg-rose-600 text-white text-sm font-semibold shadow-md transition-all flex items-center gap-2"
                >
                  Open Shaadi Budget Planner <ArrowRight className="w-4 h-4" />
                </Link>
                <span className="text-xs text-stone-500 font-medium">
                  ✓ Instant INR calculations • Lakhs & Crores breakdown
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white p-6 rounded-2xl shadow-xl border border-stone-200/70 space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-stone-100">
                <span className="text-xs font-bold text-stone-700 uppercase">Live Budget Snapshot</span>
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">On Track</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-stone-500">Total Wedding Budget:</span>
                  <span className="font-bold text-stone-900">₹35,00,000</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-stone-500">Allocated & Contracts:</span>
                  <span className="font-bold text-stone-900">₹28,50,000</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-stone-500">Remaining Balance:</span>
                  <span className="font-bold text-emerald-600">₹6,50,000</span>
                </div>
                <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden mt-2">
                  <div className="bg-rose-500 h-full w-[81%] rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-rose-600 mb-1 block">
            Effortless Journey
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
            How Wedding Vendor Marketplace Works
          </h2>
          <p className="text-sm text-stone-500 mt-2">
            From discovering your dream team across India to your royal pheras, we make Indian wedding planning seamless and memorable.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl border border-stone-200 text-center space-y-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Search className="w-7 h-7" />
            </div>
            <h3 className="font-serif font-bold text-xl text-stone-900">1. Discover & Filter</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Explore 15,000+ verified Indian wedding vendors. Filter by city, transparent INR packages, real portfolios, and authentic reviews.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-stone-200 text-center space-y-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <CalendarCheck className="w-7 h-7" />
            </div>
            <h3 className="font-serif font-bold text-xl text-stone-900">2. Live Availability & Muhurat Booking</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Check real-time calendar availability for auspicious wedding dates. Submit direct booking requests with zero double-booking conflicts.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-stone-200 text-center space-y-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="font-serif font-bold text-xl text-stone-900">3. Celebrate with Royal Peace of Mind</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Coordinate Haldi, Sangeet, Mehendi & Pheras milestones, track payment advances in ₹, and share verified reviews after your big day.
            </p>
          </div>
        </div>
      </section>

      {/* 7. COUPLE TESTIMONIALS */}
      <section className="bg-stone-100/70 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600 mb-1 block">
              Love Stories
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
              Loved by Over 50,000 Couples Across India
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
              <Quote className="w-8 h-8 text-rose-300" />
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed italic">
                &ldquo;We booked our destination wedding palace in Udaipur and royal photographer Arjun Mehra directly on Wedding Vendor Marketplace. Being able to see their real availability calendar for our 3-day Sangeet and Pheras was a lifesaver!&rdquo;
              </p>
              <div className="flex items-center gap-3 pt-2 border-t border-stone-100">
                <img
                  src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=150&q=80"
                  alt="Couple"
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <h4 className="text-xs font-bold text-stone-900">Priya & Kabir</h4>
                  <p className="text-[11px] text-stone-400">Destination Wedding in Udaipur</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
              <Quote className="w-8 h-8 text-rose-300" />
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed italic">
                &ldquo;The ₹35 Lakh budget planner kept every Halwai, Decorator, and bridal outfit payment organized. We tracked every rupee across Haldi, Mehendi, and Reception without a single surprise invoice.&rdquo;
              </p>
              <div className="flex items-center gap-3 pt-2 border-t border-stone-100">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
                  alt="Couple"
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <h4 className="text-xs font-bold text-stone-900">Ananya & Rohan</h4>
                  <p className="text-[11px] text-stone-400">Celebrated in Delhi NCR</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
              <Quote className="w-8 h-8 text-rose-300" />
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed italic">
                &ldquo;As a luxury wedding decorator in Jaipur, Wedding Vendor Marketplace connects our team with high-intent families who appreciate royal Rajasthani floral themes. The booking flow is crystal clear.&rdquo;
              </p>
              <div className="flex items-center gap-3 pt-2 border-t border-stone-100">
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80"
                  alt="Vendor"
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <h4 className="text-xs font-bold text-stone-900">Vikramaditya Sharma</h4>
                  <p className="text-[11px] text-stone-400">Floral Mandap Stylist, Jaipur</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. VENDOR JOIN CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-stone-900 rounded-3xl p-8 sm:p-14 text-white text-center relative overflow-hidden shadow-2xl">
          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              For Professional Wedding Vendors
            </span>
            <h3 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
              Grow Your Wedding Business With High-Intent Couples
            </h3>
            <p className="text-stone-300 text-sm sm:text-base font-light leading-relaxed">
              Showcase your portfolio, receive confirmed booking requests, sync your calendar, and collect verified 5-star reviews from real couples.
            </p>
            <div className="pt-3 flex flex-wrap justify-center gap-4">
              <Link
                href="/register?role=vendor"
                className="px-8 py-3.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold shadow-lg transition-all"
              >
                Create Your Vendor Profile
              </Link>
              <Link
                href="/login"
                className="px-8 py-3.5 rounded-xl border border-stone-700 hover:border-stone-500 text-white text-sm font-semibold transition-all"
              >
                Sign In to Vendor Portal
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
