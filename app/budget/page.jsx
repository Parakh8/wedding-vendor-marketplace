'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../components/context/AuthContext';
import { useToast } from '../../components/context/ToastContext';
import {
  Calculator,
  Plus,
  Edit2,
  Trash2,
  Filter,
  CheckCircle2,
  Clock,
  Sparkles,
  PieChart as PieChartIcon,
  Tag,
  ArrowRight
} from 'lucide-react';
import BudgetOverview from '../../components/budget/BudgetOverview';
import BudgetChart from '../../components/budget/BudgetChart';
import ExpenseModal from '../../components/budget/ExpenseModal';
import { formatINR } from '../../lib/currency';

const CATEGORIES = [
  'All Categories',
  'Venue',
  'Photography',
  'Catering',
  'Decoration',
  'Makeup',
  'Clothing',
  'Entertainment',
  'Miscellaneous'
];

export default function BudgetPlannerPage() {
  const { user, isCustomer } = useAuth();
  const toast = useToast();

  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [expenseToEdit, setExpenseToEdit] = useState(null);

  const loadBudget = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/budget');
      if (res.ok) {
        const data = await res.json();
        setBudget(data.budget);
      }
    } catch (err) {
      console.error('Failed to load budget', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBudget();
  }, []);

  const handleDeleteExpense = async (expId) => {
    if (!confirm('Are you sure you want to remove this expense item?')) return;
    try {
      const res = await fetch(`/api/budget/expenses/${expId}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        toast.success('Expense deleted');
        setBudget(data.budget);
      } else {
        toast.error(data.error);
      }
    } catch (e) {
      toast.error('Failed to delete expense');
    }
  };

  const handleTogglePaid = async (expense) => {
    try {
      const expId = expense.id || expense._id;
      const res = await fetch(`/api/budget/expenses/${expId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paid: !expense.paid }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`Marked as ${!expense.paid ? 'paid' : 'unpaid'}`);
        setBudget(data.budget);
      }
    } catch (e) {
      toast.error('Failed to update status');
    }
  };

  const expenses = budget?.expenses || [];
  const filteredExpenses = selectedCategory === 'All Categories'
    ? expenses
    : expenses.filter((e) => e.category === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Title Header */}
      <div className="bg-gradient-to-r from-rose-50 via-white to-amber-50 rounded-3xl p-6 sm:p-10 border border-rose-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
            <Calculator className="w-3.5 h-3.5" />
            Interactive Wedding Finance Hub
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900">
            Wedding Budget Planner
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 max-w-2xl">
            Track your estimated costs vs. actual quotes, verify payment milestones, and never exceed your wedding ceiling.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setExpenseToEdit(null);
            setExpenseModalOpen(true);
          }}
          className="px-6 py-3 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 self-start md:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" /> Add New Expense
        </button>
      </div>

      {/* Overview Cards (Total, Estimated, Spent, Remaining, Velocity) */}
      <BudgetOverview budget={budget} onUpdateTotal={(newB) => setBudget(newB)} />

      {/* Visual Chart Breakdown */}
      <BudgetChart expenses={expenses} totalBudget={budget?.totalBudget || 3500000} />

      {/* Expense Management Table */}
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
        {/* Table Top Controls */}
        <div className="p-6 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-serif text-xl font-bold text-stone-900">
              Itemized Expenses ({filteredExpenses.length})
            </h3>
            <p className="text-xs text-stone-500">Manage payment statuses and contract amounts</p>
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-stone-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredExpenses.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Calculator className="w-10 h-10 text-stone-300 mx-auto" />
            <h4 className="font-serif font-bold text-base text-stone-800">No expenses in this view</h4>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              Add venue rentals, catering costs, photography packages, or attire to begin tracking.
            </p>
            <button
              onClick={() => {
                setExpenseToEdit(null);
                setExpenseModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-rose-600 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Add First Expense
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-100 text-stone-400 uppercase tracking-wider text-[11px] bg-[#fffdfa]">
                  <th className="py-3.5 px-6 font-semibold">Expense Item</th>
                  <th className="py-3.5 px-4 font-semibold">Category</th>
                  <th className="py-3.5 px-4 font-semibold">Estimated</th>
                  <th className="py-3.5 px-4 font-semibold">Actual / Contract</th>
                  <th className="py-3.5 px-4 font-semibold">Paid Status</th>
                  <th className="py-3.5 px-4 font-semibold">Due Date</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredExpenses.map((exp) => {
                  const expId = exp.id || exp._id;
                  const variance = (exp.actualCost || 0) - (exp.estimatedCost || 0);

                  return (
                    <tr key={expId} className="hover:bg-stone-50/50 transition-colors">
                      <td className="py-4 px-6">
                        <p className="font-bold text-stone-900 text-sm">{exp.title}</p>
                        {exp.notes && (
                          <p className="text-stone-400 text-[11px] line-clamp-1 italic mt-0.5">{exp.notes}</p>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-stone-100 text-stone-700">
                          {exp.category}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-mono text-stone-600">
                        {formatINR(exp.estimatedCost)}
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-mono font-bold text-stone-900 text-sm">
                          {formatINR(exp.actualCost)}
                        </span>
                        {variance > 0 && (
                          <span className="block text-[10px] text-rose-500 font-semibold">
                            +{formatINR(variance)} over quote
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <button
                          type="button"
                          onClick={() => handleTogglePaid(exp)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
                            exp.paid
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                          }`}
                        >
                          {exp.paid ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Paid
                            </>
                          ) : (
                            <>
                              <Clock className="w-3.5 h-3.5 text-amber-600" /> Pending
                            </>
                          )}
                        </button>
                      </td>
                      <td className="py-4 px-4 text-stone-500 text-[11px]">
                        {exp.date || '—'}
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setExpenseToEdit(exp);
                            setExpenseModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
                          title="Edit expense"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteExpense(expId)}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Delete expense"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Expense Modal */}
      <ExpenseModal
        isOpen={expenseModalOpen}
        onClose={() => {
          setExpenseModalOpen(false);
          setExpenseToEdit(null);
        }}
        expenseToEdit={expenseToEdit}
        onSuccess={(updatedBudget) => setBudget(updatedBudget)}
      />
    </div>
  );
}
