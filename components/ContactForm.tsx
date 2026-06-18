'use client';
// components/ContactForm.tsx

import { restaurantConfig } from '@/config/restaurant';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Send, Loader2, CheckCircle2 } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabaseClient';

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().optional(),
  email: z.string().email('Please enter a valid email').optional().or(z.literal('')),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const supabase = getSupabaseClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormData) => {
    const { error } = await supabase.from('contact_messages').insert({
      name: data.name,
      phone: data.phone || null,
      email: data.email || null,
      message: data.message,
    });

    if (!error) {
      setSubmitted(true);
      reset();
    }
  };

  if (submitted) {
    return (
      <div className="card p-8 text-center">
        <CheckCircle2 size={48} className="text-jade mx-auto mb-4" />
        <h3 className="font-serif text-xl text-charcoal mb-2">Message Sent!</h3>
        <p className="text-charcoal-500">
          Thank you for reaching out. We'll get back to you within 24 hours.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="mt-4 text-jade text-sm font-medium hover:underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Name *</label>
          <input {...register('name')} placeholder="Your name" className="input" />
          {errors.name && (
            <p className="text-terra text-xs mt-1">{errors.name.message}</p>
          )}
        </div>
        <div>
          <label className="label">Phone</label>
          <input {...register('phone')} placeholder={restaurantConfig.phone} className="input" />
        </div>
      </div>

      <div>
        <label className="label">Email</label>
        <input {...register('email')} type="email" placeholder="you@example.com" className="input" />
        {errors.email && (
          <p className="text-terra text-xs mt-1">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label className="label">Message *</label>
        <textarea
          {...register('message')}
          rows={4}
          placeholder="How can we help you?"
          className="input resize-none"
        />
        {errors.message && (
          <p className="text-terra text-xs mt-1">{errors.message.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full"
      >
        {isSubmitting ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          <Send size={18} />
        )}
        {isSubmitting ? 'Sending…' : 'Send Message'}
      </button>
    </form>
  );
}
