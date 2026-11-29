'use client';

import React, { useState } from 'react';
import { IndianRupee, Wallet, TrendingUp, PiggyBank, Edit3, Check, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../../lib/currency';

export default function BudgetOverview({ budget, onUpdateTotal }) {
  const toast = useToast();
  const [editingTotal, setEditingTotal] = useState(false);
  const [tempTotal, setTempTotal] = useState(budget?.totalBudget || 3500000);

  const totalBudget = budget?.totalBudget || 3500000;
  const expenses = budget?.expenses || [];

  const totalEstimated = expenses.reduce((sum, e) => sum + (e.estimatedCost || 0), 0);
  const totalActual = expenses.reduce((sum, e) => sum + (e.actualCost || 0), 0);
  const totalPaid = expenses.filter((e) => e.paid).reduce((sum, e) => sum + (e.actualCost || 0), 0);
  const remainingBudget = totalBudget - totalActual;
  const percentSpent = totalBudget > 0 ? Math.min(100, Math.round((totalActual / totalBudget) * 100)) : 0;

  const handleSaveTotal = async () => {
    try {
      const res = await fetch('/api/budget', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ totalBudget: Number(tempTotal) }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Total wedding budget updated!');
        if (onUpdateTotal) onUpdateTotal(data.budget);
        setEditingTotal(false);
      } else {
        toast.error(data.error);
      }
    } catch (e) {
      toast.error('Failed to update total budget');
    }
  };

  return (
    <div className="space-y-6">
      {/* 4 Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Budget */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Total Budget
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>

          {editingTotal ? (
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-base font-bold text-stone-900">₹</span>
              <input
                type="number"
                min="0"
                step="50000"
                value={tempTotal}
                onChange={(e) => setTempTotal(e.target.value)}
                className="w-32 px-2 py-1 text-sm font-bold border border-amber-300 rounded-lg focus:outline-none"
              />
              <button
                onClick={handleSaveTotal}
                className="p-1 rounded-md bg-emerald-500 text-white hover:bg-emerald-600"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                onClick={() => setEditingTotal(false)}
                className="p-1 rounded-md bg-stone-200 text-stone-600 hover:bg-stone-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-baseline justify-between">
              <h3 className="text-2xl font-serif font-bold text-stone-900">
                {formatINR(totalBudget)}
              </h3>
              <button
                onClick={() => {
                  setTempTotal(totalBudget);
                  setEditingTotal(true);
                }}
                className="text-stone-400 hover:text-rose-600 p-1"
                title="Edit total budget"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            </div>
          )}
          <p className="text-[11px] text-stone-500 mt-2">Planned wedding ceiling</p>
        </div>

        {/* Total Estimated */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Estimated Total
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-serif font-bold text-stone-900">
            {formatINR(totalEstimated)}
          </h3>
          <p className="text-[11px] text-stone-500 mt-2">
            Sum of all estimated quotes
          </p>
        </div>

        {/* Actual Spent */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Actual Spent
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-serif font-bold text-stone-900">
            {formatINR(totalActual)}
          </h3>
          <p className="text-[11px] text-stone-500 mt-2">
            Paid to date: <span className="font-semibold text-emerald-600">{formatINR(totalPaid)}</span>
          </p>
        </div>

        {/* Remaining Budget */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Remaining Budget
            </span>
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
              remainingBudget < 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-50 text-emerald-600'
            }`}>
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <h3 className={`text-2xl font-serif font-bold ${
            remainingBudget < 0 ? 'text-rose-600' : 'text-emerald-700'
          }`}>
            {formatINR(remainingBudget)}
          </h3>
          <p className="text-[11px] text-stone-500 mt-2">
            {remainingBudget < 0 ? `⚠️ Over budget by ${formatINR(Math.abs(remainingBudget))}` : 'Available to allocate'}
          </p>
        </div>
      </div>

      {/* Progress Bar & Spending percentage */}
      <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-stone-900 uppercase tracking-wider">
              Budget Spending Velocity
            </span>
            <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
              {percentSpent}% Used
            </span>
          </div>
          <span className="text-xs text-stone-500">
            {formatINR(totalActual)} of {formatINR(totalBudget)}
          </span>
        </div>

        <div className="w-full bg-stone-100 h-3 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              percentSpent > 100
                ? 'bg-rose-500'
                : percentSpent > 85
                ? 'bg-amber-500'
                : 'bg-gradient-to-r from-emerald-500 via-rose-400 to-rose-500'
            }`}
            style={{ width: `${Math.min(100, percentSpent)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
