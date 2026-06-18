'use client';
// components/RestaurantGallery.tsx
// Public gallery that prefers uploaded Supabase Storage images.

import { restaurantConfig } from '@/config/restaurant';
import { useRestaurantAssets } from '@/hooks/useRestaurantAssets';
import Image from 'next/image';

export default function RestaurantGallery() {
  const { gallery } = useRestaurantAssets();

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {gallery.map((url, i) => (
        <div key={`${url}-${i}`} className="relative h-40 md:h-48 rounded-2xl overflow-hidden">
          <Image
            src={url}
            alt={`${restaurantConfig.name} food and restaurant gallery ${i + 1}`}
            fill
            className="object-cover hover:scale-105 transition-transform duration-400"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        </div>
      ))}
    </div>
  );
}
