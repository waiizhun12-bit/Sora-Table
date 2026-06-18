'use client';
// components/CategoryFilter.tsx
// Horizontal scrollable category pill filter for the menu page.

import type { MenuCategory } from '@/types/database';

type Props = {
  categories: MenuCategory[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
};

export default function CategoryFilter({ categories, selectedId, onSelect }: Props) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
      {/* All items pill */}
      <button
        onClick={() => onSelect(null)}
        className={`shrink-0 px-5 py-2 rounded-full text-sm font-medium transition-all ${
          selectedId === null
            ? 'bg-charcoal text-white shadow-sm'
            : 'bg-white text-charcoal-500 border border-cream-200 hover:border-charcoal-300 hover:text-charcoal'
        }`}
      >
        All
      </button>

      {categories
        .sort((a, b) => a.display_order - b.display_order)
        .map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className={`shrink-0 px-5 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
              selectedId === cat.id
                ? 'bg-jade text-white shadow-sm'
                : 'bg-white text-charcoal-500 border border-cream-200 hover:border-jade-light hover:text-jade'
            }`}
          >
            {cat.name}
          </button>
        ))}
    </div>
  );
}
