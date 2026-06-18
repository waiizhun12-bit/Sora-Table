'use client';
// app/reservation/success/page.tsx

import { restaurantConfig } from '@/config/restaurant';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { CheckCircle2, Calendar, Clock, Users, Phone, ArrowRight, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { formatDate, formatTime } from '@/lib/utils';

function ReservationSuccessContent() {
  const searchParams = useSearchParams();
  const number = searchParams.get('number');
  const date = searchParams.get('date');
  const time = searchParams.get('time');
  const pax = searchParams.get('pax');

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-cream-50 flex items-center justify-center py-16 px-4">
        <div className="max-w-lg w-full animate-fade-in">
          {/* Success icon */}
          <div className="text-center mb-8">
            <div className="w-24 h-24 bg-jade-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 size={52} className="text-jade" />
            </div>
            <h1 className="font-serif text-4xl text-charcoal mb-2">Booking Confirmed!</h1>
            <p className="text-charcoal-500 text-lg">
              We can't wait to see you at {restaurantConfig.name}.
            </p>
          </div>

          {/* Reservation card */}
          <div className="card p-6 mb-5">
            <div className="text-center pb-5 border-b border-cream-200 mb-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-400 mb-1">
                Reservation Number
              </p>
              <p className="font-serif text-3xl font-bold text-charcoal">{number}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {date && (
                <div className="text-center">
                  <div className="w-10 h-10 bg-jade-50 rounded-xl flex items-center justify-center mx-auto mb-2">
                    <Calendar size={20} className="text-jade" />
                  </div>
                  <p className="text-xs text-charcoal-400 mb-0.5">Date</p>
                  <p className="font-semibold text-charcoal text-sm">
                    {formatDate(date)}
                  </p>
                </div>
              )}
              {time && (
                <div className="text-center">
                  <div className="w-10 h-10 bg-jade-50 rounded-xl flex items-center justify-center mx-auto mb-2">
                    <Clock size={20} className="text-jade" />
                  </div>
                  <p className="text-xs text-charcoal-400 mb-0.5">Time</p>
                  <p className="font-semibold text-charcoal text-sm">
                    {formatTime(time)}
                  </p>
                </div>
              )}
              {pax && (
                <div className="text-center">
                  <div className="w-10 h-10 bg-jade-50 rounded-xl flex items-center justify-center mx-auto mb-2">
                    <Users size={20} className="text-jade" />
                  </div>
                  <p className="text-xs text-charcoal-400 mb-0.5">Guests</p>
                  <p className="font-semibold text-charcoal text-sm">
                    {pax} {parseInt(pax) === 1 ? 'person' : 'people'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Note */}
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 mb-6 flex items-start gap-3">
            <Phone size={18} className="text-amber-600 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800">
              Our team will contact you if confirmation is needed. Please arrive on time — tables are held for 15 minutes.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Link href="/menu" className="btn-jade flex-1 justify-center">
              Order for Pickup
              <ArrowRight size={18} />
            </Link>
            <Link href="/" className="btn-secondary flex-1 justify-center">
              Go Home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function ReservationSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-jade" />
      </div>
    }>
      <ReservationSuccessContent />
    </Suspense>
  );
}
