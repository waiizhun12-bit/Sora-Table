'use client';
// components/Navbar.tsx
// Sticky navigation bar with links, cart count, and mobile hamburger menu.

import { restaurantConfig } from '@/config/restaurant';
import { useRestaurantAssets } from '@/hooks/useRestaurantAssets';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ShoppingCart, Menu, X } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/reservation', label: 'Reserve' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const pathname = usePathname();
  const getItemCount = useCartStore((s) => s.getItemCount);
  const [itemCount, setItemCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { logo } = useRestaurantAssets();

  // Sync cart count after hydration (avoids SSR mismatch)
  useEffect(() => {
    setItemCount(getItemCount());
  }, [getItemCount]);

  // Update count when cart changes
  useEffect(() => {
    const unsubscribe = useCartStore.subscribe((state) => {
      setItemCount(state.getItemCount());
    });
    return unsubscribe;
  }, []);

  // Add shadow on scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Don't show public navbar on admin pages
  if (pathname?.startsWith('/admin')) return null;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-30 bg-cream-50/95 backdrop-blur-md transition-shadow duration-300 ${
        scrolled ? 'shadow-nav' : ''
      }`}
    >
      <nav className="page-container flex items-center justify-between h-16 md:h-18">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <Image
            src={logo}
            alt={`${restaurantConfig.name} logo`}
            width={32}
            height={32}
            className="h-8 w-8 rounded-lg object-cover"
            priority
          />
          <span className="font-serif text-xl font-semibold text-charcoal">
            {restaurantConfig.name}
          </span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  pathname === href
                    ? 'text-jade font-semibold bg-jade-50'
                    : 'text-charcoal-500 hover:text-charcoal hover:bg-cream-100'
                }`}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {/* Cart button */}
          <Link
            href="/cart"
            className="relative flex items-center gap-2 px-3 py-2 rounded-xl bg-charcoal text-white text-sm font-medium hover:bg-charcoal-600 transition-colors"
          >
            <ShoppingCart size={18} />
            <span className="hidden sm:inline">Cart</span>
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-terra text-white text-xs font-bold rounded-full flex items-center justify-center">
                {itemCount > 9 ? '9+' : itemCount}
              </span>
            )}
          </Link>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-charcoal-500 hover:bg-cream-100"
            aria-label="Toggle mobile menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-cream-200 bg-cream-50 animate-fade-in">
          <ul className="page-container py-3 flex flex-col gap-1">
            {navLinks.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    pathname === href
                      ? 'text-jade font-semibold bg-jade-50'
                      : 'text-charcoal-500 hover:text-charcoal hover:bg-cream-100'
                  }`}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
