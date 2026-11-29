import React from 'react';
import Link from 'next/link';
import { Sparkles, Heart, Mail, Phone, MapPin, Instagram, Facebook, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 pt-16 pb-12 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-rose-500 via-pink-400 to-amber-300 flex items-center justify-center shadow-md">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-white">
                Wedding Vendor <span className="text-rose-400 font-light italic">Marketplace</span>
              </span>
            </Link>

            <p className="text-sm text-stone-400 max-w-sm leading-relaxed">
              India&apos;s premier wedding vendor marketplace. Discover curated photographers, royal palaces across Rajasthan, master halwais, and bridal artisans to design your dream Shaadi.
            </p>

            <div className="flex items-center gap-4 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-stone-800 flex items-center justify-center text-stone-400 hover:text-rose-400 hover:bg-stone-700 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-stone-800 flex items-center justify-center text-stone-400 hover:text-rose-400 hover:bg-stone-700 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-stone-800 flex items-center justify-center text-stone-400 hover:text-rose-400 hover:bg-stone-700 transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-serif text-white text-base font-semibold mb-4">Top Categories</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/vendors?category=Wedding+Photographers" className="hover:text-rose-400 transition-colors">
                  Wedding Photographers
                </Link>
              </li>
              <li>
                <Link href="/vendors?category=Wedding+Venues" className="hover:text-rose-400 transition-colors">
                  Wedding Venues
                </Link>
              </li>
              <li>
                <Link href="/vendors?category=Makeup+Artists" className="hover:text-rose-400 transition-colors">
                  Makeup Artists
                </Link>
              </li>
              <li>
                <Link href="/vendors?category=Caterers" className="hover:text-rose-400 transition-colors">
                  Catering & Bars
                </Link>
              </li>
              <li>
                <Link href="/vendors?category=Decorators" className="hover:text-rose-400 transition-colors">
                  Floral & Decorators
                </Link>
              </li>
              <li>
                <Link href="/categories" className="text-amber-400 hover:text-amber-300 font-medium transition-colors">
                  View All 10 Categories →
                </Link>
              </li>
            </ul>
          </div>

          {/* Planning Tools */}
          <div>
            <h4 className="font-serif text-white text-base font-semibold mb-4">Planning Tools</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/budget" className="hover:text-rose-400 transition-colors flex items-center gap-1.5">
                  Budget Calculator
                  <span className="text-[10px] bg-rose-900/60 text-rose-300 px-1.5 py-0.5 rounded font-semibold">Free</span>
                </Link>
              </li>
              <li>
                <Link href="/vendors" className="hover:text-rose-400 transition-colors">
                  Explore Vendors
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-rose-400 transition-colors">
                  My Wishlist
                </Link>
              </li>
              <li>
                <Link href="/bookings" className="hover:text-rose-400 transition-colors">
                  Booking Tracker
                </Link>
              </li>
              <li>
                <Link href="/register?role=vendor" className="text-amber-400 hover:text-amber-300 font-medium transition-colors">
                  List Your Business
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="font-serif text-white text-base font-semibold mb-4">Contact & Support</h4>
            <ul className="space-y-3 text-sm text-stone-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-1" />
                <span>Level 5, Barakhamba Road, Connaught Place, New Delhi 110001</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-rose-400 shrink-0" />
                <span>+91 98765 43210 / 1800-SHAADI</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-rose-400 shrink-0" />
                <span>concierge@weddingvendormarketplace.in</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-4">
          <p>© {new Date().getFullYear()} Wedding Vendor Marketplace Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/about" className="hover:text-stone-400 transition-colors">About Us</Link>
            <Link href="/contact" className="hover:text-stone-400 transition-colors">Contact Support</Link>
            <span className="flex items-center gap-1 text-stone-400">
              Crafted with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" /> for royal Indian weddings
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
