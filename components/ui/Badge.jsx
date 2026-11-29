import React from 'react';

export default function Badge({ status, text }) {
  const norm = (status || '').toLowerCase();

  const styles = {
    pending: 'bg-amber-50 text-amber-800 border-amber-200',
    accepted: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    rejected: 'bg-rose-50 text-rose-800 border-rose-200',
    cancelled: 'bg-stone-100 text-stone-700 border-stone-200',
    completed: 'bg-blue-50 text-blue-800 border-blue-200',
    approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    featured: 'bg-amber-100 text-amber-900 border-amber-300 font-semibold',
    blocked: 'bg-stone-100 text-stone-600 border-stone-200',
    booked: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  const currentStyle = styles[norm] || 'bg-stone-50 text-stone-700 border-stone-200';
  const displayText = text || norm.charAt(0).toUpperCase() + norm.slice(1);

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${currentStyle}`}>
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-70"></span>
      {displayText}
    </span>
  );
}
