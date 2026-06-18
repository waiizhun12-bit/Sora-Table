// app/contact/page.tsx

import { restaurantConfig, restaurantContactLinks } from '@/config/restaurant';
import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ContactForm from '@/components/ContactForm';
import { MapPin, Phone, Mail, Clock, MessageCircle } from 'lucide-react';
import { Instagram, Facebook } from '@/components/SocialIcons';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    `Get in touch with ${restaurantConfig.name} — find our address, opening hours, phone number, and send us a message.`,
};

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen">
        {/* Header */}
        <div className="bg-cream-100 py-12 border-b border-cream-200">
          <div className="page-container">
            <h1 className="font-serif text-4xl text-charcoal mb-2">Contact Us</h1>
            <p className="text-charcoal-400 text-lg">
              We'd love to hear from you. Reach out any time.
            </p>
          </div>
        </div>

        <div className="page-container py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Left: Info */}
            <div className="space-y-6">
              {/* Visit */}
              <div className="card p-6">
                <h2 className="font-serif text-xl font-semibold text-charcoal mb-5">Find Us</h2>
                <ul className="space-y-4">
                  <li className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-jade-50 rounded-xl flex items-center justify-center shrink-0">
                      <MapPin size={18} className="text-jade" />
                    </div>
                    <div>
                      <p className="font-medium text-charcoal">Address</p>
                      <p className="text-charcoal-500 text-sm mt-0.5">
                        {restaurantConfig.address}
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-jade-50 rounded-xl flex items-center justify-center shrink-0">
                      <Phone size={18} className="text-jade" />
                    </div>
                    <div>
                      <p className="font-medium text-charcoal">Phone</p>
                      <a href={restaurantContactLinks.phone} className="text-charcoal-500 text-sm hover:text-jade transition-colors">
                        {restaurantConfig.phone}
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-jade-50 rounded-xl flex items-center justify-center shrink-0">
                      <Mail size={18} className="text-jade" />
                    </div>
                    <div>
                      <p className="font-medium text-charcoal">Email</p>
                      <a href={restaurantContactLinks.email} className="text-charcoal-500 text-sm hover:text-jade transition-colors">
                        {restaurantConfig.email}
                      </a>
                    </div>
                  </li>
                </ul>
              </div>

              {/* Hours */}
              <div className="card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Clock size={18} className="text-jade" />
                  <h2 className="font-serif text-xl font-semibold text-charcoal">Opening Hours</h2>
                </div>
                <ul className="space-y-3 text-sm">
                  {restaurantConfig.openingHours.map(({ day, hours, open }) => (
                    <li key={day} className="flex items-center justify-between">
                      <span className="font-medium text-charcoal">{day}</span>
                      <span className={open ? 'text-charcoal-500' : 'text-charcoal-400 italic'}>
                        {hours}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Social + WhatsApp */}
              <div className="card p-6">
                <h2 className="font-serif text-xl font-semibold text-charcoal mb-4">
                  Connect With Us
                </h2>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={restaurantContactLinks.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2.5 bg-[#25D366]/10 text-[#128C7E] rounded-xl hover:bg-[#25D366]/20 transition-colors text-sm font-medium"
                  >
                    <MessageCircle size={16} /> WhatsApp Us
                  </a>
                  <a
                    href="#"
                    className="flex items-center gap-2 px-4 py-2.5 bg-pink-50 text-pink-600 rounded-xl hover:bg-pink-100 transition-colors text-sm font-medium"
                  >
                    <Instagram size={16} /> Instagram
                  </a>
                  <a
                    href="#"
                    className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors text-sm font-medium"
                  >
                    <Facebook size={16} /> Facebook
                  </a>
                </div>
              </div>
            </div>

            {/* Right: Form + Map */}
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-charcoal mb-4">
                  Send Us a Message
                </h2>
                <ContactForm />
              </div>

              {/* Map embed placeholder */}
              <div className="card overflow-hidden">
                <div className="bg-cream-100 h-64 flex items-center justify-center relative">
                  {/* 
                    Replace this placeholder with a real Google Maps embed:
                    <iframe
                      src="https://www.google.com/maps/embed?pb=..."
                      width="100%"
                      height="256"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                    />
                  */}
                  <div className="text-center text-charcoal-400">
                    <MapPin size={40} className="mx-auto mb-2 text-jade" />
                    <p className="text-sm font-medium text-charcoal">{restaurantConfig.name}</p>
                    <p className="text-xs text-charcoal-400">{restaurantConfig.address}</p>
                    <a
                      href="https://maps.google.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-jade hover:underline mt-1 inline-block"
                    >
                      Open in Google Maps →
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
