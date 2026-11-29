'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageSquare, ChevronDown, ChevronUp } from 'lucide-react';
import { useToast } from '../../components/context/ToastContext';

const FAQS = [
  {
    q: 'How does Wedding Vendor Marketplace guarantee that vendors won\'t be double-booked on auspicious Muhurat dates?',
    a: 'When an Indian wedding vendor confirms a booking request for your specific event date, our system automatically locks that date on their live calendar. All subsequent inquiries for that date are instantly blocked.',
  },
  {
    q: 'Can I find specialized vendors like Halwai catering, Dhol baraat, and Bridal Mehndi artists?',
    a: 'Yes! Wedding Vendor Marketplace features dedicated Indian categories including Mehndi Artists (Rajasthani, Arabic, Bridal figure work), Caterers & Halwais (Pure Veg, Jain food counters), DJs & Baraat Dhol, and Heritage Palaces across Delhi, Jaipur, Udaipur, Mumbai, and Goa.',
  },
  {
    q: 'Is the Wedding Budget Planner completely free to use?',
    a: 'Yes! The Wedding Budget Planner is 100% free for all registered wedding couples. You can add unlimited expenses in ₹ INR (Lakhs & Crores), track token advances, and visualize your spending breakdown.',
  },
  {
    q: 'How do vendors get verified on Wedding Vendor Marketplace?',
    a: 'Every vendor must submit their business registration (GST/MSME if applicable), past wedding portfolios, and client references. Our verification team reviews each profile before granting the Verified Pro badge.',
  },
];

export default function ContactPage() {
  const toast = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !message) {
      toast.error('Please complete all required fields.');
      return;
    }
    setSubmitted(true);
    toast.success('Thank you! Your message has been sent to our concierge team.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-rose-600 block">
          Concierge Support
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900">
          Get in Touch With Us
        </h1>
        <p className="text-xs sm:text-sm text-stone-500">
          Have a question about planning your wedding or listing your vendor business? We&apos;re here to assist.
        </p>
      </div>

      {/* Grid: Contact Info + Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Contact Info Card */}
        <div className="lg:col-span-5 bg-stone-900 text-white rounded-3xl p-8 sm:p-10 shadow-xl space-y-8 flex flex-col justify-between">
          <div className="space-y-6">
            <h3 className="font-serif text-2xl font-bold">Wedding Vendor Marketplace Concierge</h3>
            <p className="text-xs sm:text-sm text-stone-300 font-light leading-relaxed">
              Our wedding coordination experts across Delhi, Mumbai, and Jaipur are available to assist with vendor inquiries, destination wedding coordination, and vendor onboarding.
            </p>

            <div className="space-y-4 pt-4 border-t border-stone-800 text-xs sm:text-sm">
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-rose-400 shrink-0" />
                <span>+91 98765 43210 / 1800-SHAADI</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-rose-400 shrink-0" />
                <span>concierge@weddingvendormarketplace.in</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <span>Level 5, Barakhamba Road, Connaught Place, New Delhi 110001</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-stone-800/80 border border-stone-700/80 text-xs text-stone-300 space-y-1">
            <p className="font-bold text-white">Shaadi Concierge Hours:</p>
            <p>Monday - Saturday: 9:00 AM - 8:00 PM IST</p>
            <p>Sunday: 10:00 AM - 4:00 PM IST</p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/80 p-8 sm:p-10 shadow-sm">
          {submitted ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <Send className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-2xl text-stone-900">Message Delivered!</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                Thank you, {name}. A member of our concierge support team will reply to {email} within 24 hours.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setMessage('');
                  setSubject('');
                }}
                className="mt-4 px-5 py-2 rounded-xl text-xs font-semibold bg-stone-900 text-white"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h3 className="font-serif text-2xl font-bold text-stone-900 mb-2">Send Us a Message</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Priya Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="priya@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Udaipur palace booking, Jain catering requirement, Mandap decorator..."
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
                  How can we help? *
                </label>
                <textarea
                  rows="5"
                  required
                  placeholder="Tell us about your wedding date, ceremonies (Haldi, Mehendi, Sangeet, Pheras), venue preference, or vendor onboarding..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> Send Message
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="pt-8 border-t border-stone-200/80 space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <h3 className="font-serif text-2xl font-bold text-stone-900">
            Frequently Asked Questions
          </h3>
          <p className="text-xs text-stone-500 mt-1">Quick answers to common questions</p>
        </div>

        <div className="max-w-3xl mx-auto space-y-3">
          {FAQS.map((faq, i) => {
            const isOpen = openFaq === i;
            return (
              <div
                key={i}
                className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : i)}
                  className="w-full p-4 text-left font-serif font-bold text-sm text-stone-900 flex items-center justify-between gap-4"
                >
                  <span>{faq.q}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-stone-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-stone-400 shrink-0" />}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs text-stone-600 leading-relaxed border-t border-stone-50 pt-2">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
