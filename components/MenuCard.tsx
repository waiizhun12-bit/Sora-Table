'use client';
// components/MenuCard.tsx
// Displays a single menu item with image, badges, price, and add-to-cart controls.

import Image from 'next/image';
import { useState } from 'react';
import { Plus, Minus, ShoppingCart, Star, Flame } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import type { MenuItem, MenuItemAvailability } from '@/types/database';
import { formatPrice } from '@/lib/utils';
import { restaurantConfig } from '@/config/restaurant';
import toast from 'react-hot-toast';

type Props = {
  item: MenuItem;
  currency?: string;
};

// Dietary badge color mapping
const badgeColors: Record<string, string> = {
  vegan: 'bg-green-100 text-green-700',
  vegetarian: 'bg-lime-100 text-lime-700',
  'gluten-free': 'bg-amber-100 text-amber-700',
  halal: 'bg-jade-100 text-jade-dark',
  dairy_free: 'bg-blue-100 text-blue-700',
  nut_free: 'bg-orange-100 text-orange-700',
};

function getItemStatus(item: Pick<MenuItem, 'availability_status' | 'is_available'>): MenuItemAvailability {
  return item.availability_status ?? (item.is_available ? 'available' : 'hidden');
}

export default function MenuCard({ item, currency = 'USD' }: Props) {
  const addItem = useCartStore((s) => s.addItem);
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);

  const cartItem = items.find((i) => i.id === item.id);
  const [isAdding, setIsAdding] = useState(false);

  const availabilityStatus = getItemStatus(item);
  const isOrderable = availabilityStatus === 'available';
  const imageSrc = item.image_url || restaurantConfig.images.fallbackFood;

  // Spicy indicators
  const spicyDots = item.spicy_level > 0
    ? Array.from({ length: item.spicy_level }, (_, i) => i)
    : [];

  const handleAdd = () => {
    if (!isOrderable) {
      toast.error('This item is currently sold out.');
      return;
    }

    setIsAdding(true);
    addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      image_url: imageSrc,
    });
    toast.success(`${item.name} added to cart`);
    setTimeout(() => setIsAdding(false), 600);
  };

  const handleDecrement = () => {
    if (cartItem && cartItem.quantity > 0) {
      updateQuantity(item.id, cartItem.quantity - 1);
    }
  };

  const handleIncrement = () => {
    if (!isOrderable) {
      toast.error('This item is currently sold out.');
      return;
    }

    updateQuantity(item.id, (cartItem?.quantity ?? 0) + 1);
  };

  return (
    <div className={`card overflow-hidden group ${isOrderable ? 'card-hover' : 'opacity-70'}`}>
      {/* Image */}
      <div className="relative h-48 overflow-hidden bg-cream-100">
        <Image
          src={imageSrc}
          alt={item.name}
          fill
          className="object-cover transition-transform duration-400 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {item.is_popular && (
            <span className="badge bg-terra text-white text-[10px] font-semibold shadow-sm">
              <Star size={10} className="mr-0.5 fill-current" /> Popular
            </span>
          )}
          {item.is_chefs_pick && (
            <span className="badge bg-jade text-white text-[10px] font-semibold shadow-sm">
              Chef's Pick
            </span>
          )}
          {availabilityStatus === 'sold_out' && (
            <span className="badge bg-amber-500 text-white text-[10px] font-semibold">
              Sold out
            </span>
          )}
          {availabilityStatus === 'hidden' && (
            <span className="badge bg-charcoal text-white text-[10px] font-semibold">
              Hidden
            </span>
          )}
        </div>

        {/* Spicy level */}
        {spicyDots.length > 0 && (
          <div className="absolute top-3 right-3 flex items-center gap-0.5 bg-black/50 backdrop-blur-sm px-1.5 py-1 rounded-md">
            {spicyDots.map((i) => (
              <Flame key={i} size={11} className="text-orange-400 fill-current" />
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Dietary badges */}
        {item.badges && item.badges.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {item.badges.map((badge) => (
              <span
                key={badge}
                className={`badge text-[10px] font-medium ${badgeColors[badge] ?? 'bg-cream-100 text-charcoal-500'}`}
              >
                {badge.replace('_', ' ')}
              </span>
            ))}
          </div>
        )}

        <h3 className="font-serif font-semibold text-charcoal leading-snug mb-1">
          {item.name}
        </h3>

        {item.description && (
          <p className="text-charcoal-400 text-sm leading-relaxed line-clamp-2 mb-3">
            {item.description}
          </p>
        )}

        {/* Price + Add to Cart */}
        <div className="flex items-center justify-between gap-2 mt-auto">
          <span className="font-semibold text-charcoal text-lg">
            {formatPrice(item.price, currency)}
          </span>

          {isOrderable ? (
            <>
              {cartItem && cartItem.quantity > 0 ? (
                // Quantity controls
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleDecrement}
                    className="w-8 h-8 rounded-lg bg-cream-100 text-charcoal flex items-center justify-center hover:bg-cream-200 transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-6 text-center font-semibold text-charcoal text-sm">
                    {cartItem.quantity}
                  </span>
                  <button
                    onClick={handleIncrement}
                    className="w-8 h-8 rounded-lg bg-jade text-white flex items-center justify-center hover:bg-jade-dark transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              ) : (
                // Add to cart button
                <button
                  onClick={handleAdd}
                  disabled={isAdding}
                  className="flex items-center gap-1.5 px-3 py-2 bg-charcoal text-white text-sm font-medium rounded-xl hover:bg-charcoal-600 transition-all active:scale-95 disabled:opacity-70"
                >
                  <ShoppingCart size={14} />
                  Add
                </button>
              )}
            </>
          ) : (
            <span className="rounded-xl bg-cream-100 px-3 py-2 text-xs font-semibold text-charcoal-400">
              Sold out
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
