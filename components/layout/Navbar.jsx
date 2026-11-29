'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import {
  Heart,
  User,
  LogOut,
  Menu,
  X,
  Sparkles,
  Calculator,
  Calendar,
  Grid,
  Shield,
  Briefcase,
  ChevronDown
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, isCustomer, isVendor, isAdmin } = useAuth();
  const { wishlistCount } = useWishlist();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [pathname]);

  const navLinks = [
    { name: 'Vendors', href: '/vendors' },
    { name: 'Categories', href: '/categories' },
    { name: 'Budget Planner', href: '/budget', badge: 'Popular' },
    { name: 'About', href: '/about' },
    { name: 'Contact', href: '/contact' },
  ];

  const getDashboardHref = () => {
    if (isAdmin) return '/dashboard/admin';
    if (isVendor) return '/dashboard/vendor';
    return '/dashboard/customer';
  };

  const getDashboardTitle = () => {
    if (isAdmin) return 'Admin Dashboard';
    if (isVendor) return 'Vendor Portal';
    return 'Couple Dashboard';
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-rose-100/60'
          : 'bg-[#fffdf9]/90 backdrop-blur-sm border-b border-stone-100'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-rose-500 via-pink-400 to-amber-400 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-stone-900 group-hover:text-rose-600 transition-colors">
                Wedding Vendor <span className="text-rose-500 font-light italic">Marketplace</span>
              </span>
              <span className="text-[10px] uppercase tracking-widest text-amber-700 font-semibold -mt-1">
                India&apos;s Premier Wedding Platform
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-sm font-medium transition-colors relative py-1 ${
                    isActive
                      ? 'text-rose-600 font-semibold'
                      : 'text-stone-700 hover:text-rose-600'
                  }`}
                >
                  {link.name}
                  {link.badge && (
                    <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                      {link.badge}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-rose-500 rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Wishlist Icon */}
            <Link
              href="/wishlist"
              className="relative p-2.5 rounded-full hover:bg-rose-50 text-stone-700 hover:text-rose-600 transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* User State */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2.5 p-1.5 pr-3 rounded-full border border-stone-200 hover:border-rose-300 bg-white shadow-sm transition-all"
                  aria-expanded={userDropdownOpen}
                >
                  <img
                    src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover border border-rose-200"
                  />
                  <div className="text-left hidden md:block">
                    <p className="text-xs font-semibold text-stone-900 leading-tight max-w-[120px] truncate">
                      {user.name}
                    </p>
                    <p className="text-[10px] font-medium text-rose-600 capitalize">
                      {user.role}
                    </p>
                  </div>
                  <ChevronDown className="w-4 h-4 text-stone-400" />
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-stone-100 py-2 z-50 animate-fade-in"
                    onMouseLeave={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-stone-100">
                      <p className="text-xs font-semibold text-stone-900">{user.name}</p>
                      <p className="text-[11px] text-stone-500 truncate">{user.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        {user.role === 'customer' ? '💍 Wedding Couple' : user.role === 'vendor' ? '⭐ Verified Shaadi Pro' : '🛡️ Super Admin'}
                      </span>
                    </div>

                    <Link
                      href={getDashboardHref()}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-stone-700 hover:bg-rose-50 hover:text-rose-700"
                    >
                      {isAdmin ? <Shield className="w-4 h-4 text-rose-500" /> : isVendor ? <Briefcase className="w-4 h-4 text-rose-500" /> : <Grid className="w-4 h-4 text-rose-500" />}
                      {getDashboardTitle()}
                    </Link>

                    <Link
                      href="/bookings"
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-stone-700 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Calendar className="w-4 h-4 text-rose-500" />
                      Bookings & Requests
                    </Link>

                    {isCustomer && (
                      <Link
                        href="/budget"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-stone-700 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Calculator className="w-4 h-4 text-rose-500" />
                        Wedding Budget
                      </Link>
                    )}

                    {isVendor && (
                      <Link
                        href="/calendar"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-stone-700 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Calendar className="w-4 h-4 text-rose-500" />
                        Manage Availability
                      </Link>
                    )}

                    <Link
                      href="/profile"
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-stone-700 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <User className="w-4 h-4 text-rose-500" />
                      Account Settings
                    </Link>

                    <div className="border-t border-stone-100 mt-1 pt-1">
                      <button
                        onClick={logout}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-700 hover:text-stone-900 hover:bg-stone-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-500 hover:bg-rose-600 text-white shadow-sm hover:shadow transition-all"
                >
                  Join as Couple / Vendor
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              href="/wishlist"
              className="relative p-2 text-stone-700"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-stone-700 hover:bg-stone-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-stone-200 bg-white px-4 pt-4 pb-6 space-y-3 animate-fade-in shadow-xl">
          <nav className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="px-3 py-2 rounded-lg text-sm font-medium text-stone-700 hover:bg-rose-50 hover:text-rose-600"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="border-t border-stone-100 pt-3 space-y-2">
            {user ? (
              <>
                <div className="px-3 py-2 bg-stone-50 rounded-xl mb-2">
                  <p className="text-xs font-bold text-stone-900">{user.name}</p>
                  <p className="text-[11px] text-stone-500">{user.email}</p>
                  <p className="text-[10px] font-semibold text-rose-600 uppercase mt-0.5">Role: {user.role}</p>
                </div>
                <Link
                  href={getDashboardHref()}
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-rose-600 bg-rose-50"
                >
                  {getDashboardTitle()}
                </Link>
                <Link
                  href="/bookings"
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-50"
                >
                  Bookings
                </Link>
                <Link
                  href="/profile"
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-50"
                >
                  Account Profile
                </Link>
                <button
                  onClick={logout}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2 pt-2">
                <Link
                  href="/login"
                  className="w-full py-2.5 text-center rounded-xl text-sm font-semibold border border-stone-200 text-stone-800"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="w-full py-2.5 text-center rounded-xl text-sm font-semibold bg-rose-500 text-white shadow-sm"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
