import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Sparkles, Heart, ShieldCheck, Users, Award, CheckCircle2, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="space-y-16 pb-20">
      {/* Hero */}
      <section className="relative min-h-[400px] flex items-center justify-center text-white overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1800&q=80"
            alt="Royal Indian Wedding Celebration"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-stone-950/65 backdrop-blur-[1px]" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto px-4 text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-rose-200 backdrop-blur-md border border-white/20">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Our Vision & Journey
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight">
            Crafting Royal Indian Shaadi Celebrations
          </h1>
          <p className="text-sm sm:text-base text-stone-200 font-light leading-relaxed">
            Connecting couples and families with verified Indian wedding professionals through transparent INR packages, live calendars for auspicious Muhurat dates, and intelligent Lakhs & Crores budget planning.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600 block">
              The Wedding Vendor Marketplace Mission
            </span>
            <h2 className="font-serif text-3xl font-bold text-stone-900 leading-tight">
              Eliminating the Chaos of Multi-Day Indian Wedding Planning
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              We founded Wedding Vendor Marketplace after experiencing how overwhelming multi-day Indian weddings can be — managing dates across Haldi, Mehendi, Sangeet, Baraat, and the sacred Pheras while trying to verify venue availability and halwai quotes.
            </p>
            <p className="text-sm text-stone-600 leading-relaxed">
              Our platform brings total transparency: transparent packages in ₹ INR, live availability calendars to guard against double-booking on peak Muhurat dates, and an integrated budget planner that tracks advances and milestones effortlessly.
            </p>
          </div>

          <div className="relative h-80 rounded-3xl overflow-hidden shadow-xl border border-stone-200">
            <Image
              src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80"
              alt="Indian Wedding Couple"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 4 Core Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-rose-600 block mb-1">
            Why Choose WeddingHub
          </span>
          <h2 className="font-serif text-3xl font-bold text-stone-900">
            Our Core Standards
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-stone-900">100% Verified Pros</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Every vendor profile is individually vetted and approved by our marketplace team before going live.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-stone-900">Transparent Pricing</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              No hidden fees or unexpected surprise surcharges. Starting rates and detailed package breakdowns upfront.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-stone-900">Double-Booking Guard</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Our smart calendar system ensures confirmed wedding dates are instantly locked, eliminating duplicate inquiries.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-stone-900">Authentic Reviews</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Only verified couples with completed bookings can publish ratings, maintaining the highest community trust.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-4 text-center">
        <div className="bg-gradient-to-r from-rose-500 to-pink-600 text-white p-10 rounded-3xl shadow-xl space-y-4">
          <h3 className="font-serif text-3xl font-bold">Ready to Plan Your Dream Wedding?</h3>
          <p className="text-sm font-light text-rose-100 max-w-xl mx-auto">
            Explore curated vendors, build your personalized wedding budget, and check live availability today.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link
              href="/vendors"
              className="px-6 py-3 rounded-xl bg-white text-stone-900 text-xs font-bold hover:bg-stone-100 transition-colors"
            >
              Explore All Vendors
            </Link>
            <Link
              href="/budget"
              className="px-6 py-3 rounded-xl bg-rose-700/80 text-white text-xs font-bold hover:bg-rose-800 transition-colors"
            >
              Use Budget Calculator
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
