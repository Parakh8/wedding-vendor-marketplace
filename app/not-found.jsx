import React from 'react';
import Link from 'next/link';
import { Sparkles, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-16 px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-rose-50 text-rose-500 border border-rose-200 flex items-center justify-center mx-auto shadow-sm">
          <Sparkles className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-rose-600">
            Error 404
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-stone-900">
            Page Not Found
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 max-w-sm mx-auto leading-relaxed">
            The wedding page, vendor listing, or link you were looking for does not exist or may have been moved.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-rose-600 text-white text-xs font-semibold shadow-md transition-all flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" /> Return to Home
          </Link>
          <Link
            href="/vendors"
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl border border-stone-200 hover:border-rose-300 text-stone-700 text-xs font-semibold hover:bg-white transition-all flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" /> Explore Vendors
          </Link>
        </div>
      </div>
    </div>
  );
}
