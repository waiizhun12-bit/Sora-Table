// app/reservation/page.tsx

import { restaurantConfig, restaurantContactLinks } from '@/config/restaurant';
import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ReservationForm from '@/components/ReservationForm';
import { Calendar, Clock, Users, Star } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Reserve a Table',
  description:
    `Book a table at ${restaurantConfig.name} — modern Asian fusion dining. No account needed. Reserve for up to 20 guests.`,
};

export default function ReservationPage() {
  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen">
        {/* Header */}
        <div className="bg-charcoal text-white py-16">
          <div className="page-container">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 bg-jade/20 text-jade-light text-sm font-medium px-4 py-1.5 rounded-full mb-5">
                <Calendar size={14} />
                Table Reservation
              </div>
              <h1 className="font-serif text-5xl text-white mb-4">
                Reserve Your Table
              </h1>
              <p className="text-cream-200 text-lg leading-relaxed">
                Join us for a memorable dining experience. No account required
                — just fill in your details below.
              </p>
            </div>
          </div>
        </div>

        <div className="page-container py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Form */}
            <div className="lg:col-span-2">
              <ReservationForm />
            </div>

            {/* Sidebar */}
            <div className="space-y-5">
              <div className="card p-6 bg-jade-50 border border-jade-100">
                <h3 className="font-serif font-semibold text-jade-dark text-lg mb-4">
                  Good to Know
                </h3>
                <ul className="space-y-3 text-sm text-jade-dark">
                  {[
                    { icon: Users, text: 'Groups of 1–20 guests welcomed' },
                    { icon: Clock, text: 'Tables held for 15 minutes past booking time' },
                    { icon: Calendar, text: 'Book up to 3 months in advance' },
                    { icon: Star, text: 'Special occasions catered for' },
                  ].map(({ icon: Icon, text }) => (
                    <li key={text} className="flex items-start gap-2.5">
                      <Icon size={15} className="mt-0.5 shrink-0" />
                      {text}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card p-6">
                <h3 className="font-serif font-semibold text-charcoal text-lg mb-4">
                  Opening Hours
                </h3>
                <ul className="space-y-2 text-sm text-charcoal-500">
                  {restaurantConfig.openingHours.filter(({ open }) => open).map(({ shortDay: day, shortHours: hours }) => (
                    <li key={day} className="flex justify-between">
                      <span className="font-medium text-charcoal">{day}</span>
                      <span>{hours}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card p-6 bg-terra-50 border border-terra-100">
                <p className="text-sm text-terra-dark font-medium mb-1">Large groups or events?</p>
                <p className="text-sm text-charcoal-500">
                  For private dining and events, please contact us directly at{' '}
                  <a href={restaurantContactLinks.email} className="text-terra underline">
                    {restaurantConfig.email}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
