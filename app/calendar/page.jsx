'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../components/context/AuthContext';
import { Calendar as CalendarIcon, Sparkles, ShieldCheck, ArrowRight } from 'lucide-react';
import VendorCalendar from '../../components/calendar/VendorCalendar';

export default function AvailabilityCalendarPage() {
  const { user, isVendor } = useAuth();
  const [vendorId, setVendorId] = useState(user?.vendorId || null);
  const [vendorList, setVendorList] = useState([]);
  const [selectedVendor, setSelectedVendor] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('/api/vendors');
        if (res.ok) {
          const data = await res.json();
          setVendorList(data.vendors || []);
          if (!vendorId && data.vendors && data.vendors.length > 0) {
            setVendorId(data.vendors[0]._id);
            setSelectedVendor(data.vendors[0]);
          } else if (vendorId) {
            const found = data.vendors?.find((v) => v._id === vendorId);
            if (found) setSelectedVendor(found);
          }
        }
      } catch (e) {
        console.error('Failed to load vendors for calendar', e);
      }
    }
    loadData();
  }, [vendorId]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-rose-50 via-white to-amber-50 rounded-3xl p-6 sm:p-10 border border-rose-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-rose-600 block mb-1">
            Schedule & Blackout Dates
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
            Availability Calendar
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-xl">
            {isVendor
              ? 'Click any date to instantly toggle between available and blocked. Confirmed bookings are automatically locked to prevent double-booking.'
              : 'Review live open dates for wedding vendors before submitting inquiries.'}
          </p>
        </div>

        {/* Vendor Selector if viewing as couple / customer */}
        {!isVendor && vendorList.length > 0 && (
          <div className="w-full md:w-72 space-y-1">
            <label className="block text-[11px] font-bold uppercase text-stone-500">
              Select Vendor Calendar
            </label>
            <select
              value={vendorId || ''}
              onChange={(e) => {
                const vid = e.target.value;
                setVendorId(vid);
                const found = vendorList.find((v) => v._id === vid);
                setSelectedVendor(found);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-stone-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
            >
              {vendorList.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.businessName} ({v.category})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Main Calendar View */}
      <div className="max-w-3xl mx-auto">
        {selectedVendor && (
          <div className="mb-4 flex items-center justify-between bg-white p-4 rounded-2xl border border-stone-200">
            <div className="flex items-center gap-3">
              <img
                src={selectedVendor.coverImage}
                alt={selectedVendor.businessName}
                className="w-12 h-12 rounded-xl object-cover"
              />
              <div>
                <h3 className="font-serif font-bold text-sm text-stone-900">
                  {selectedVendor.businessName}
                </h3>
                <p className="text-xs text-stone-500">{selectedVendor.category}</p>
              </div>
            </div>

            <Link
              href={`/vendors/${selectedVendor._id}`}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1"
            >
              Vendor Profile <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {vendorId ? (
          <VendorCalendar
            vendorId={vendorId}
            isOwner={isVendor}
          />
        ) : (
          <div className="text-center py-12 text-stone-400">Loading calendar...</div>
        )}
      </div>
    </div>
  );
}
