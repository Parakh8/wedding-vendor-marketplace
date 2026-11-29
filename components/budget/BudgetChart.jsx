'use client';

import React from 'react';
import { formatINR } from '../../lib/currency';

const CATEGORY_COLORS = {
  Venue: '#f4587a', // Blush
  Photography: '#c59448', // Gold
  Catering: '#3b82f6', // Blue
  Decoration: '#10b981', // Emerald
  Makeup: '#a855f7', // Purple
  Clothing: '#ec4899', // Pink
  Entertainment: '#f97316', // Orange
  Miscellaneous: '#6b7280', // Gray
};

export default function BudgetChart({ expenses = [], totalBudget = 3500000 }) {
  // Aggregate expenses by category
  const categories = [
    'Venue',
    'Photography',
    'Catering',
    'Decoration',
    'Makeup',
    'Clothing',
    'Entertainment',
    'Miscellaneous'
  ];

  const categoryData = categories.map((cat) => {
    const items = expenses.filter((e) => e.category === cat);
    const estimated = items.reduce((s, e) => s + (e.estimatedCost || 0), 0);
    const actual = items.reduce((s, e) => s + (e.actualCost || 0), 0);
    return {
      category: cat,
      estimated,
      actual,
      count: items.length,
      color: CATEGORY_COLORS[cat] || '#8884d8',
    };
  }).filter((c) => c.estimated > 0 || c.actual > 0);

  const totalActual = categoryData.reduce((s, c) => s + c.actual, 0);

  // SVG Pie/Donut Chart calculation
  let cumulativePercent = 0;
  const slices = categoryData.map((cat) => {
    const percent = totalActual > 0 ? (cat.actual / totalActual) * 100 : 0;
    const startAngle = (cumulativePercent / 100) * 360;
    cumulativePercent += percent;
    const endAngle = (cumulativePercent / 100) * 360;

    return {
      ...cat,
      percent: Math.round(percent),
      startAngle,
      endAngle,
    };
  });

  // Helper for SVG arc path
  const getCoordinatesForPercent = (percent) => {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  let accPercent = 0;

  return (
    <div className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-serif font-bold text-lg text-stone-900">
            Category Breakdown
          </h3>
          <p className="text-xs text-stone-500">Distribution of wedding expenditures</p>
        </div>
      </div>

      {categoryData.length === 0 ? (
        <div className="text-center py-10 text-stone-400">
          <p className="text-sm">No expenses recorded yet.</p>
          <p className="text-xs mt-1">Add items below to visualize your category breakdown.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* SVG Donut Chart */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="relative w-52 h-52">
              <svg viewBox="-1 -1 2 2" className="w-full h-full -rotate-90 transform">
                {slices.map((slice, i) => {
                  const startPercent = accPercent;
                  accPercent += slice.actual / (totalActual || 1);
                  const endPercent = accPercent;

                  const [startX, startY] = getCoordinatesForPercent(startPercent);
                  const [endX, endY] = getCoordinatesForPercent(endPercent);
                  const largeArcFlag = slice.actual / (totalActual || 1) > 0.5 ? 1 : 0;

                  const pathData = [
                    `M ${startX} ${startY}`,
                    `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
                    'L 0 0',
                  ].join(' ');

                  return (
                    <path
                      key={i}
                      d={pathData}
                      fill={slice.color}
                      className="transition-all duration-300 hover:opacity-90"
                    />
                  );
                })}
                {/* Donut Hole */}
                <circle cx="0" cy="0" r="0.65" fill="#ffffff" />
              </svg>

              {/* Center Donut Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-[11px] uppercase tracking-wider text-stone-400 font-medium">Spent</span>
                <span className="font-serif font-bold text-lg text-stone-900">
                  {formatINR(totalActual)}
                </span>
              </div>
            </div>
          </div>

          {/* Category Progress Bars */}
          <div className="lg:col-span-7 space-y-3.5">
            {slices.map((cat) => (
              <div key={cat.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-stone-800 flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: cat.color }}
                    />
                    {cat.category}
                    <span className="text-stone-400 text-[11px] font-normal">({cat.count} items)</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-stone-500 font-medium">{formatINR(cat.actual)}</span>
                    <span className="font-bold text-stone-700 w-8 text-right">{cat.percent}%</span>
                  </div>
                </div>

                <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${cat.percent}%`,
                      backgroundColor: cat.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
