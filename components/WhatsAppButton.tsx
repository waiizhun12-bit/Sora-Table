'use client';
// components/WhatsAppButton.tsx
// Floating WhatsApp quick contact button shown on all public pages.

import { restaurantConfig, restaurantContactLinks } from '@/config/restaurant';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';

const WHATSAPP_MESSAGE = encodeURIComponent(
  `Hi, I would like to enquire about ${restaurantConfig.name}.`
);

export default function WhatsAppButton() {
  const pathname = usePathname();

  // Don't show on admin pages
  if (pathname?.startsWith('/admin')) return null;

  const href = `${restaurantContactLinks.whatsapp}?text=${WHATSAPP_MESSAGE}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-[#25D366] text-white rounded-full shadow-float flex items-center justify-center hover:scale-110 transition-transform duration-200"
    >
      <MessageCircle size={28} fill="white" />
    </a>
  );
}
