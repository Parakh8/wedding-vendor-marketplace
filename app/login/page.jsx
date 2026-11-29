'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../components/context/AuthContext';
import { useToast } from '../../components/context/ToastContext';
import { Sparkles, Mail, Lock, ArrowRight, ShieldCheck, UserCheck, Briefcase } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect');

  const { login } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    try {
      setLoading(true);
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);

      if (redirect) {
        router.push(redirect);
      } else if (user.role === 'admin') {
        router.push('/dashboard/admin');
      } else if (user.role === 'vendor') {
        router.push('/dashboard/vendor');
      } else {
        router.push('/dashboard/customer');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Invalid email or password.');
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (demoEmail, demoRole, demoPass = 'password123') => {
    setEmail(demoEmail);
    setPassword(demoPass);
    toast.info(`Populated ${demoRole} demo credentials. Click "Sign In" to proceed.`);
  };

  return (
    <div className="max-w-md w-full space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-300 flex items-center justify-center mx-auto shadow-md mb-3">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <h2 className="font-serif text-3xl font-bold text-stone-900">
          Sign In to Wedding Vendor Marketplace
        </h2>
        <p className="text-xs text-stone-500 mt-1">
          Access your royal Indian wedding planning dashboard, inquiries, and vendor tools
        </p>
      </div>

      {/* Demo Accounts Card for Quick Testing */}
      <div className="bg-[#fff9fa] rounded-2xl p-4 border border-rose-200/80 shadow-sm space-y-2.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-rose-800 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          Quick 1-Click Demo Accounts
        </p>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleQuickDemo('priya@example.com', 'Couple (Priya & Kabir)')}
            className="py-2 px-2 text-center rounded-xl bg-white border border-rose-200 hover:border-rose-400 hover:bg-rose-50 text-stone-800 transition-all text-xs flex flex-col items-center gap-1 shadow-xs"
          >
            <UserCheck className="w-3.5 h-3.5 text-rose-500" />
            <span className="font-bold text-[11px]">Couple</span>
          </button>

          <button
            type="button"
            onClick={() => handleQuickDemo('arjun@shutterstories.in', 'Vendor (Arjun Mehra)')}
            className="py-2 px-2 text-center rounded-xl bg-white border border-rose-200 hover:border-rose-400 hover:bg-rose-50 text-stone-800 transition-all text-xs flex flex-col items-center gap-1 shadow-xs"
          >
            <Briefcase className="w-3.5 h-3.5 text-amber-600" />
            <span className="font-bold text-[11px]">Vendor</span>
          </button>

          <button
            type="button"
            onClick={() => handleQuickDemo('parakhtyagi8218@gmail.com', 'Admin (Parakh Tyagi)', 'Kittu@891617')}
            className="py-2 px-2 text-center rounded-xl bg-white border border-rose-200 hover:border-rose-400 hover:bg-rose-50 text-stone-800 transition-all text-xs flex flex-col items-center gap-1 shadow-xs"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-bold text-[11px]">Admin (Parakh)</span>
          </button>
        </div>
      </div>

      {/* Login Form */}
      <div className="bg-white p-7 rounded-2xl border border-stone-200/80 shadow-lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">
                Password
              </label>
              <span className="text-[11px] text-stone-400">Default: password123</span>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-stone-100 text-center text-xs text-stone-500">
          Don&apos;t have an account yet?{' '}
          <Link href="/register" className="font-semibold text-rose-600 hover:text-rose-700">
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Suspense fallback={<div className="text-center py-12 text-stone-400">Loading sign in...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
