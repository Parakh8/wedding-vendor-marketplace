'use client';

import React, { useState } from 'react';
import Modal from '../ui/Modal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Calendar, Users, FileText, Sparkles, AlertCircle, IndianRupee } from 'lucide-react';
import { formatINR } from '../../lib/currency';

export default function BookingModal({
  isOpen,
  onClose,
  vendor,
  initialDate = '',
  onBookingSuccess,
}) {
  const { user } = useAuth();
  const toast = useToast();

  const [eventDate, setEventDate] = useState(initialDate);
  const [serviceName, setServiceName] = useState(vendor?.services?.[0]?.name || 'Full Shaadi Coverage');
  const [budget, setBudget] = useState(vendor?.startingPrice || 150000);
  const [guestCount, setGuestCount] = useState(350);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Sync date when initialDate changes
  React.useEffect(() => {
    if (initialDate) setEventDate(initialDate);
  }, [initialDate]);

  // Sync initial service price
  React.useEffect(() => {
    if (vendor?.services && vendor.services.length > 0) {
      setServiceName(vendor.services[0].name);
      setBudget(vendor.services[0].price || vendor.startingPrice || 150000);
    }
  }, [vendor]);

  const handleServiceChange = (e) => {
    const sName = e.target.value;
    setServiceName(sName);
    const found = vendor?.services?.find((s) => s.name === sName);
    if (found?.price) {
      setBudget(found.price);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!user) {
      toast.info('Please sign in or create an account to book vendors.');
      return;
    }

    if (!eventDate) {
      setErrorMsg('Please select your wedding date.');
      return;
    }

    if (!budget || Number(budget) <= 0) {
      setErrorMsg('Please provide a valid budget.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendorId: vendor._id,
          eventDate,
          serviceName,
          budget: Number(budget),
          guestCount: Number(guestCount),
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit booking');
      }

      toast.success('Your booking request was sent to ' + vendor.businessName + '!');
      if (onBookingSuccess) onBookingSuccess(data.booking);
      onClose();
    } catch (err) {
      setErrorMsg(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Book ${vendor?.businessName}`} maxWidth="max-w-xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Selected Vendor Brief */}
        <div className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl border border-stone-100">
          <img
            src={vendor?.coverImage}
            alt={vendor?.businessName}
            className="w-14 h-14 rounded-lg object-cover"
          />
          <div>
            <h4 className="font-serif font-bold text-sm text-stone-900">{vendor?.businessName}</h4>
            <p className="text-xs text-stone-500">{vendor?.category} • {vendor?.location?.city}</p>
            <p className="text-xs font-semibold text-rose-600">Starting from {formatINR(vendor?.startingPrice)}</p>
          </div>
        </div>

        {/* Event Date */}
        <div>
          <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
            Wedding Event Date *
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="date"
              required
              min={new Date().toISOString().split('T')[0]}
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>

        {/* Service Package */}
        <div>
          <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
            Select Service Package *
          </label>
          <div className="relative">
            <Sparkles className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
            <select
              value={serviceName}
              onChange={handleServiceChange}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
            >
              {vendor?.services && vendor.services.length > 0 ? (
                vendor.services.map((s, idx) => (
                  <option key={idx} value={s.name}>
                    {s.name} - {formatINR(s.price)}
                  </option>
                ))
              ) : (
                <option value="Standard Wedding Package">Standard Wedding Package - {formatINR(vendor?.startingPrice)}</option>
              )}
            </select>
          </div>
        </div>

        {/* Budget & Guests Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
              Your Budget (₹ INR) *
            </label>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="number"
                min="0"
                step="1000"
                required
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
              Estimated Guest Count
            </label>
            <div className="relative">
              <Users className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="number"
                min="1"
                value={guestCount}
                onChange={(e) => setGuestCount(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>
        </div>

        {/* Additional Notes */}
        <div>
          <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
            Special Requests & Event Details
          </label>
          <div className="relative">
            <FileText className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
            <textarea
              rows="3"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tell the vendor about your wedding ceremonies (e.g. Sangeet, Haldi, Baraat & Pheras), venue in India, guest scale, or specific requirements..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-rose-500 hover:bg-rose-600 text-white shadow-md hover:shadow-lg transition-all disabled:opacity-50"
          >
            {loading ? 'Submitting Request...' : 'Send Booking Request'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
