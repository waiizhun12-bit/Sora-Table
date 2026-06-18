'use client';
// components/CartItem.tsx
// A single item row in the cart with quantity controls and instructions field.

import Image from 'next/image';
import { Trash2, Plus, Minus, MessageSquare } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import type { CartItem as CartItemType } from '@/types/cart';
import { formatPrice } from '@/lib/utils';
import { restaurantConfig } from '@/config/restaurant';
import { useState } from 'react';

type Props = {
  item: CartItemType;
  currency?: string;
};

export default function CartItem({ item, currency = 'USD' }: Props) {
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateInstructions = useCartStore((s) => s.updateInstructions);
  const [showInstructions, setShowInstructions] = useState(
    !!item.special_instructions
  );

  const imageSrc = item.image_url || restaurantConfig.images.fallbackFood;

  return (
    <div className="flex gap-4 p-4 bg-white rounded-2xl shadow-card">
      {/* Image */}
      <div className="relative w-20 h-20 shrink-0 rounded-xl overflow-hidden bg-cream-100">
        <Image
          src={imageSrc}
          alt={item.name}
          fill
          className="object-cover"
          sizes="80px"
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex justify-between gap-2 mb-2">
          <h3 className="font-medium text-charcoal truncate">{item.name}</h3>
          <button
            onClick={() => removeItem(item.id)}
            className="p-1.5 text-charcoal-400 hover:text-terra hover:bg-terra-50 rounded-lg transition-colors shrink-0"
            aria-label="Remove item"
          >
            <Trash2 size={15} />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          {/* Quantity controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => updateQuantity(item.id, item.quantity - 1)}
              className="w-8 h-8 rounded-lg bg-cream-100 text-charcoal flex items-center justify-center hover:bg-cream-200 transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus size={13} />
            </button>
            <span className="w-6 text-center font-semibold text-charcoal">
              {item.quantity}
            </span>
            <button
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              className="w-8 h-8 rounded-lg bg-jade text-white flex items-center justify-center hover:bg-jade-dark transition-colors"
              aria-label="Increase quantity"
            >
              <Plus size={13} />
            </button>
          </div>

          {/* Price */}
          <span className="font-semibold text-charcoal">
            {formatPrice(item.price * item.quantity, currency)}
          </span>
        </div>

        {/* Instructions toggle */}
        <button
          onClick={() => setShowInstructions(!showInstructions)}
          className="flex items-center gap-1.5 mt-2 text-xs text-charcoal-400 hover:text-jade transition-colors"
        >
          <MessageSquare size={12} />
          {showInstructions ? 'Hide note' : 'Add special instructions'}
        </button>

        {showInstructions && (
          <textarea
            value={item.special_instructions}
            onChange={(e) => updateInstructions(item.id, e.target.value)}
            placeholder="e.g. No onions, extra sauce…"
            rows={2}
            className="mt-2 w-full text-sm input resize-none"
          />
        )}
      </div>
    </div>
  );
}
