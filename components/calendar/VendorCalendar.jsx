'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Lock, CalendarCheck, Check, Clock } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function VendorCalendar({
  vendorId,
  isOwner = false,
  selectedDate,
  onSelectDate,
}) {
  const toast = useToast();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAvailability = useCallback(async () => {
    if (!vendorId) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/availability?vendorId=${vendorId}`);
      if (res.ok) {
        const data = await res.json();
        setAvailability(data.availability || []);
      }
    } catch (err) {
      console.error('Error fetching availability', err);
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const prevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  // Build calendar matrix
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 is Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const formatDateStr = (dayNum) => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(dayNum).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const getDateStatus = (dateStr) => {
    const item = availability.find((a) => a.date === dateStr);
    if (!item) return 'available';
    return item.status; // 'blocked' | 'booked'
  };

  const handleDateClick = async (dateStr, status) => {
    if (isOwner) {
      if (status === 'booked') {
        toast.info('This date is booked for a confirmed wedding.');
        return;
      }
      try {
        const res = await fetch('/api/availability', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ vendorId, date: dateStr, reason: 'Manually blocked' }),
        });
        const data = await res.json();
        if (res.ok) {
          toast.success(data.message);
          fetchAvailability();
        } else {
          toast.error(data.error);
        }
      } catch (e) {
        toast.error('Failed to update calendar');
      }
    } else {
      // Customer interaction: select date if available
      if (status === 'booked' || status === 'blocked') {
        toast.error('This vendor is unavailable on this date. Please pick an available date.');
        return;
      }
      if (onSelectDate) {
        onSelectDate(dateStr);
      }
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm">
      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-serif font-bold text-lg text-stone-900">
          {monthNames[month]} {year}
        </h3>
        <div className="flex items-center gap-1.5">
          <button
            onClick={prevMonth}
            className="p-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-stone-600 transition-colors"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={nextMonth}
            className="p-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-stone-600 transition-colors"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Days of Week Header */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-stone-600 mb-2">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: firstDayOfMonth }).map((_, i) => (
          <div key={`empty-${i}`} className="h-10" />
        ))}

        {Array.from({ length: daysInMonth }).map((_, i) => {
          const dayNum = i + 1;
          const dateStr = formatDateStr(dayNum);
          const status = getDateStatus(dateStr);
          const isSelected = selectedDate === dateStr;
          const isPast = dateStr < todayStr;

          let bgClass = 'bg-emerald-50/70 border-emerald-200 text-emerald-900 hover:bg-emerald-100';
          let indicatorIcon = null;

          if (status === 'booked') {
            bgClass = 'bg-rose-50 border-rose-200 text-rose-800 cursor-not-allowed';
            indicatorIcon = <CalendarCheck className="w-2.5 h-2.5 text-rose-500 absolute top-1 right-1" />;
          } else if (status === 'blocked') {
            bgClass = 'bg-stone-100 border-stone-200 text-stone-600';
            indicatorIcon = <Lock className="w-2.5 h-2.5 text-stone-600 absolute top-1 right-1" />;
          }

          if (isSelected) {
            bgClass = 'bg-stone-900 text-white border-stone-900 shadow-md scale-105';
            indicatorIcon = <Check className="w-3 h-3 text-white absolute top-1 right-1" />;
          }

          return (
            <button
              key={dateStr}
              type="button"
              disabled={isPast && !isOwner}
              onClick={() => handleDateClick(dateStr, status)}
              className={`relative h-11 rounded-xl border text-xs font-medium flex flex-col items-center justify-center transition-all ${bgClass} ${
                isPast ? 'opacity-40' : ''
              }`}
              title={`${dateStr} - ${status.toUpperCase()}`}
            >
              <span>{dayNum}</span>
              {indicatorIcon}
            </button>
          );
        })}
      </div>

      {/* Legend & Instructions */}
      <div className="mt-5 pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between text-xs text-stone-600 gap-2">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-100 border border-emerald-300" />
            Available
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-100 border border-rose-300" />
            Booked
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-stone-200 border border-stone-300" />
            Blocked
          </span>
        </div>

        {isOwner ? (
          <p className="text-[11px] text-stone-600 italic">
            Click any date to block or unblock your schedule.
          </p>
        ) : (
          <p className="text-[11px] text-stone-600 italic">
            Click an available date to request this vendor.
          </p>
        )}
      </div>
    </div>
  );
}
