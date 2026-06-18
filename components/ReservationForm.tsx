'use client';
// components/ReservationForm.tsx
// Guest table reservation form — no account needed.

import { restaurantConfig } from '@/config/restaurant';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { Loader2, Calendar, Clock, Users } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { generateOrderNumber } from '@/lib/utils';

// ── Validation schema ────────────────────────────────────────────────────────

const reservationSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(8, 'Please enter a valid phone number'),
  email: z.string().email('Please enter a valid email').optional().or(z.literal('')),
  date: z
    .string()
    .min(1, 'Please select a date')
    .refine((d) => new Date(d) >= new Date(new Date().toDateString()), {
      message: 'Date cannot be in the past',
    }),
  time: z.string().min(1, 'Please select a time'),
  pax: z
    .number({ invalid_type_error: 'Please enter number of guests' })
    .min(1, 'Minimum 1 guest')
    .max(20, 'Maximum 20 guests'),
  occasion: z.string().optional(),
  seating_preference: z.string().optional(),
  notes: z.string().optional(),
});

type ReservationFormData = z.infer<typeof reservationSchema>;

// ── Time slots ───────────────────────────────────────────────────────────────

const TIME_SLOTS = [
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00',
  '17:00', '17:30', '18:00', '18:30', '19:00', '19:30',
  '20:00', '20:30', '21:00', '21:30',
];

const OCCASIONS = [
  { value: 'birthday', label: '🎂 Birthday' },
  { value: 'anniversary', label: '💑 Anniversary' },
  { value: 'business', label: '💼 Business Meal' },
  { value: 'casual', label: '😊 Casual Dining' },
  { value: 'family', label: '👨‍👩‍👧 Family Gathering' },
];

const SEATING = [
  { value: 'indoor', label: '🏠 Indoor' },
  { value: 'outdoor', label: '🌿 Outdoor' },
  { value: 'no_preference', label: '✨ No Preference' },
];

export default function ReservationForm() {
  const router = useRouter();
  const supabase = getSupabaseClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ReservationFormData>({
    resolver: zodResolver(reservationSchema),
    defaultValues: { pax: 2, seating_preference: 'no_preference' },
  });

  const onSubmit = async (data: ReservationFormData) => {
    // Create/find customer
    const { data: existing } = await supabase
      .from('customers')
      .select('id')
      .eq('phone', data.phone)
      .single();

    let customerId = existing?.id;

    if (!customerId) {
      const { data: newCustomer } = await supabase
        .from('customers')
        .insert({ name: data.name, phone: data.phone, email: data.email || null })
        .select('id')
        .single();
      customerId = newCustomer?.id;
    }

    if (!customerId) return;

    const reservationNumber = generateOrderNumber('RES');
    const { data: reservation, error } = await supabase
      .from('reservations')
      .insert({
        reservation_number: reservationNumber,
        customer_id: customerId,
        date: data.date,
        time: data.time,
        pax: data.pax,
        occasion: data.occasion || null,
        seating_preference: data.seating_preference || null,
        notes: data.notes || null,
        status: 'new',
      })
      .select('reservation_number, date, time, pax, notes')
      .single();

    if (!error && reservation) {
      router.push(
        `/reservation/success?number=${reservation.reservation_number}&date=${reservation.date}&time=${reservation.time}&pax=${reservation.pax}`
      );
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const maxDate = new Date();
  maxDate.setMonth(maxDate.getMonth() + 3);
  const maxDateStr = maxDate.toISOString().split('T')[0];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Guest info */}
      <div className="card p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-charcoal">Guest Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Full Name *</label>
            <input {...register('name')} placeholder="Your full name" className="input" />
            {errors.name && <p className="text-terra text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label">Phone Number *</label>
            <input {...register('phone')} placeholder={restaurantConfig.phone} className="input" />
            {errors.phone && <p className="text-terra text-xs mt-1">{errors.phone.message}</p>}
          </div>
        </div>
        <div>
          <label className="label">Email</label>
          <input {...register('email')} type="email" placeholder="you@example.com" className="input" />
          {errors.email && <p className="text-terra text-xs mt-1">{errors.email.message}</p>}
        </div>
      </div>

      {/* Booking details */}
      <div className="card p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-charcoal">Booking Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="label">
              <Calendar size={14} className="inline mr-1" />Date *
            </label>
            <input
              {...register('date')}
              type="date"
              min={today}
              max={maxDateStr}
              className="input"
            />
            {errors.date && <p className="text-terra text-xs mt-1">{errors.date.message}</p>}
          </div>
          <div>
            <label className="label">
              <Clock size={14} className="inline mr-1" />Time *
            </label>
            <select {...register('time')} className="input">
              <option value="">Select time</option>
              {TIME_SLOTS.map((t) => (
                <option key={t} value={t}>
                  {(() => {
                    const [h, m] = t.split(':').map(Number);
                    const period = h >= 12 ? 'PM' : 'AM';
                    const h12 = h % 12 || 12;
                    return `${h12}:${m.toString().padStart(2, '0')} ${period}`;
                  })()}
                </option>
              ))}
            </select>
            {errors.time && <p className="text-terra text-xs mt-1">{errors.time.message}</p>}
          </div>
          <div>
            <label className="label">
              <Users size={14} className="inline mr-1" />Guests *
            </label>
            <input
              {...register('pax', { valueAsNumber: true })}
              type="number"
              min={1}
              max={20}
              className="input"
            />
            {errors.pax && <p className="text-terra text-xs mt-1">{errors.pax.message}</p>}
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div className="card p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-charcoal">Preferences (Optional)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Occasion</label>
            <select {...register('occasion')} className="input">
              <option value="">— Select occasion —</option>
              {OCCASIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Seating Preference</label>
            <select {...register('seating_preference')} className="input">
              {SEATING.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Special Requests</label>
          <textarea
            {...register('notes')}
            rows={3}
            placeholder="Allergies, dietary requirements, celebrations…"
            className="input resize-none"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-jade w-full text-base py-4"
      >
        {isSubmitting ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            Booking…
          </>
        ) : (
          <>
            <Calendar size={20} />
            Reserve Table
          </>
        )}
      </button>
    </form>
  );
}
