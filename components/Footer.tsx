'use client';
// components/Footer.tsx

import { restaurantConfig, restaurantContactLinks } from '@/config/restaurant';
import { useRestaurantAssets } from '@/hooks/useRestaurantAssets';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { Instagram, Facebook } from '@/components/SocialIcons';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { logo } = useRestaurantAssets();

  return (
    <footer className="bg-charcoal text-cream-100">
      <div className="page-container py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <Image
                src={logo}
                alt={`${restaurantConfig.name} logo`}
                width={36}
                height={36}
                className="h-9 w-9 rounded-lg object-cover"
              />
              <span className="font-serif text-xl font-semibold text-white">
                {restaurantConfig.name}
              </span>
            </div>
            <p className="text-cream-200 text-sm leading-relaxed mb-6">
              {restaurantConfig.tagline}. Modern Asian fusion cuisine blending Japanese, Korean, Malaysian, 
              Thai, and Western-inspired flavors.
            </p>
            <div className="flex gap-3">
              <a
                href="#"
                aria-label="Instagram"
                className="w-9 h-9 rounded-lg bg-charcoal-600 flex items-center justify-center text-cream-200 hover:bg-jade hover:text-white transition-colors"
              >
                <Instagram size={16} />
              </a>
              <a
                href="#"
                aria-label="Facebook"
                className="w-9 h-9 rounded-lg bg-charcoal-600 flex items-center justify-center text-cream-200 hover:bg-jade hover:text-white transition-colors"
              >
                <Facebook size={16} />
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-serif text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              {[
                { href: '/menu', label: 'Our Menu' },
                { href: '/cart', label: 'Order Online' },
                { href: '/reservation', label: 'Reserve a Table' },
                { href: '/about', label: 'About Us' },
                { href: '/contact', label: 'Contact' },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-cream-200 text-sm hover:text-jade transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="font-serif text-white font-semibold mb-4">Visit Us</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-cream-200">
                <MapPin size={16} className="text-jade mt-0.5 shrink-0" />
                <span>{restaurantConfig.address}</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-cream-200">
                <Phone size={16} className="text-jade shrink-0" />
                <a href={restaurantContactLinks.phone} className="hover:text-jade transition-colors">
                  {restaurantConfig.phone}
                </a>
              </li>
              <li className="flex items-center gap-3 text-sm text-cream-200">
                <Mail size={16} className="text-jade shrink-0" />
                <a href={restaurantContactLinks.email} className="hover:text-jade transition-colors">
                  {restaurantConfig.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div>
            <h4 className="font-serif text-white font-semibold mb-4">Opening Hours</h4>
            <ul className="space-y-2 text-sm text-cream-200">
              {restaurantConfig.openingHours.filter(({ open }) => open).map(({ shortDay, hours }) => (
                <li key={shortDay} className="flex items-start gap-3">
                  <Clock size={16} className="text-jade mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-cream-100">{shortDay}</p>
                    <p>{hours}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-charcoal-600 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-cream-300">
          <p>© {currentYear} {restaurantConfig.name}. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="#" className="hover:text-jade transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-jade transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
