'use client';
// components/AdminSidebar.tsx
// Left sidebar navigation for all admin pages.

import { restaurantConfig } from '@/config/restaurant';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  CalendarDays,
  UtensilsCrossed,
  Tags,
  MapPin,
  Settings,
  LogOut,
  ChefHat,
} from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabaseClient';

const adminLinks = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/reservations', label: 'Reservations', icon: CalendarDays },
  { href: '/admin/menu', label: 'Menu', icon: UtensilsCrossed },
  { href: '/admin/categories', label: 'Categories', icon: Tags },
  { href: '/admin/delivery-zones', label: 'Delivery Zones', icon: MapPin },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = getSupabaseClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/admin/login');
  };

  return (
    <aside className="w-64 min-h-screen bg-white border-r border-cream-200 flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-2 px-6 py-5 border-b border-cream-200">
        <div className="w-8 h-8 bg-jade rounded-lg flex items-center justify-center">
          <ChefHat size={18} className="text-white" />
        </div>
        <div>
          <p className="font-serif font-semibold text-charcoal text-sm">{restaurantConfig.name}</p>
          <p className="text-xs text-charcoal-400">Admin</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-1">
        {adminLinks.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === '/admin' ? pathname === '/admin' : pathname?.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`admin-sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-4 py-4 border-t border-cream-200">
        <button
          onClick={handleLogout}
          className="admin-sidebar-link w-full text-left text-terra hover:bg-terra-50 hover:text-terra-dark"
        >
          <LogOut size={18} />
          Log Out
        </button>
      </div>
    </aside>
  );
}
