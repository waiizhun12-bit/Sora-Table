'use client';
// components/AdminHeader.tsx

import { Bell, Search } from 'lucide-react';

type Props = {
  title: string;
  subtitle?: string;
};

export default function AdminHeader({ title, subtitle }: Props) {
  return (
    <div className="bg-white border-b border-cream-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-xl font-semibold text-charcoal">{title}</h1>
          {subtitle && <p className="text-sm text-charcoal-400 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3">
          <button
            className="p-2 rounded-lg text-charcoal-400 hover:bg-cream-100 transition-colors"
            aria-label="Notifications"
          >
            <Bell size={18} />
          </button>
          <div className="flex items-center gap-2 bg-cream-50 rounded-xl px-3 py-2">
            <Search size={15} className="text-charcoal-400" />
            <input
              type="text"
              placeholder="Search…"
              className="bg-transparent text-sm text-charcoal placeholder-charcoal-400 outline-none w-32"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
