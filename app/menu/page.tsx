'use client';
// app/menu/page.tsx
// Full menu page with search, category filter, sort, and add-to-cart.

import { Suspense, useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import MenuCard from '@/components/MenuCard';
import CategoryFilter from '@/components/CategoryFilter';
import { getSupabaseClient } from '@/lib/supabaseClient';
import type { MenuItem, MenuCategory } from '@/types/database';
import { useCartStore } from '@/store/cartStore';
import { Search, SlidersHorizontal, ShoppingCart, X, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { formatPrice } from '@/lib/utils';

type SortOption = 'default' | 'price_asc' | 'price_desc' | 'popular';

function MenuPageContent() {
  const searchParams = useSearchParams();
  const supabase = getSupabaseClient();

  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [allItems, setAllItems] = useState<MenuItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [showFilters, setShowFilters] = useState(false);

  // Cart
  const getItemCount = useCartStore((s) => s.getItemCount);
  const getTotal = useCartStore((s) => s.getTotal);
  const currency = useCartStore((s) => s.currency);
  const [cartCount, setCartCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);

  // Sync cart count
  useEffect(() => {
    setCartCount(getItemCount());
    setCartTotal(getTotal());
    const unsub = useCartStore.subscribe((s) => {
      setCartCount(s.getItemCount());
      setCartTotal(s.getTotal());
    });
    return unsub;
  }, [getItemCount, getTotal]);

  // Pre-select category from URL param
  useEffect(() => {
    const catSlug = searchParams.get('category');
    if (catSlug && categories.length > 0) {
      const cat = categories.find((c) => c.slug === catSlug);
      if (cat) setSelectedCategory(cat.id);
    }
  }, [searchParams, categories]);

  // Fetch categories and menu items
  useEffect(() => {
    async function fetchData() {
      setLoading(true);

      const [catRes, itemRes] = await Promise.all([
        supabase
          .from('menu_categories')
          .select('*')
          .order('display_order', { ascending: true }),
        supabase
          .from('menu_items')
          .select('*, menu_categories(name, slug)')
          .neq('availability_status', 'hidden')
          .order('created_at', { ascending: false }),
      ]);

      if (catRes.data) setCategories(catRes.data);
      if (itemRes.data) {
        setAllItems(itemRes.data);
        setFilteredItems(itemRes.data);
      }
      setLoading(false);
    }
    fetchData();
  }, [supabase]);

  // Filter + sort
  const applyFilters = useCallback(() => {
    let items = [...allItems];

    // Category filter
    if (selectedCategory) {
      items = items.filter((i) => i.category_id === selectedCategory);
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          (i.description ?? '').toLowerCase().includes(q)
      );
    }

    // Sort
    switch (sortBy) {
      case 'price_asc':
        items.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        items.sort((a, b) => b.price - a.price);
        break;
      case 'popular':
        items.sort((a, b) => Number(b.is_popular) - Number(a.is_popular));
        break;
    }

    setFilteredItems(items);
  }, [allItems, selectedCategory, searchQuery, sortBy]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  // Group by category for display when no filter active.
  // Items from deleted categories still appear as Uncategorized instead of disappearing.
  const categoryIds = new Set(categories.map((category) => category.id));
  const categoryGroups = categories
    .filter((cat) =>
      selectedCategory ? cat.id === selectedCategory : true
    )
    .map((cat) => ({
      category: cat,
      items: filteredItems.filter((i) => i.category_id === cat.id),
    }))
    .filter((g) => g.items.length > 0);

  const uncategorizedItems = selectedCategory
    ? []
    : filteredItems.filter((item) => !item.category_id || !categoryIds.has(item.category_id));

  const groupedItems = [
    ...categoryGroups,
    ...(uncategorizedItems.length
      ? [{
        category: {
          id: 'uncategorized',
          name: 'Uncategorized',
          slug: 'uncategorized',
          display_order: Number.MAX_SAFE_INTEGER,
          created_at: '',
        },
        items: uncategorizedItems,
      }]
      : []),
  ];

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen">
        {/* Page header */}
        <div className="bg-white border-b border-cream-200">
          <div className="page-container py-8">
            <h1 className="font-serif text-4xl text-charcoal mb-1">Our Menu</h1>
            <p className="text-charcoal-400">
              Modern Asian fusion — Japanese, Korean, Malaysian, Thai and beyond.
            </p>
          </div>
        </div>

        <div className="page-container py-8">
          {/* Controls */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            {/* Search */}
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes…"
                className="input pl-10"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-400 hover:text-charcoal"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={16} className="text-charcoal-400 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="input max-w-[180px] text-sm"
              >
                <option value="default">Default order</option>
                <option value="popular">Most popular</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Category filter */}
          <div className="mb-8">
            <CategoryFilter
              categories={categories}
              selectedId={selectedCategory}
              onSelect={setSelectedCategory}
            />
          </div>

          {/* Loading skeleton */}
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="card overflow-hidden animate-pulse">
                  <div className="h-48 bg-cream-100" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-cream-100 rounded w-3/4" />
                    <div className="h-3 bg-cream-100 rounded w-full" />
                    <div className="h-3 bg-cream-100 rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Items — grouped by category */}
          {!loading && filteredItems.length > 0 && (
            <div className="space-y-12">
              {(searchQuery || selectedCategory) ? (
                // Flat grid when searching or filtering
                <div>
                  <p className="text-sm text-charcoal-400 mb-4">
                    {filteredItems.length} item{filteredItems.length !== 1 ? 's' : ''} found
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {filteredItems.map((item) => (
                      <MenuCard key={item.id} item={item} currency={currency} />
                    ))}
                  </div>
                </div>
              ) : (
                // Grouped by category
                groupedItems.map(({ category, items }) => (
                  <section key={category.id}>
                    <h2 className="font-serif text-2xl text-charcoal mb-6 flex items-center gap-3">
                      {category.name}
                      <span className="text-sm font-sans font-normal text-charcoal-400 bg-cream-100 px-2.5 py-0.5 rounded-full">
                        {items.length}
                      </span>
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                      {items.map((item) => (
                        <MenuCard key={item.id} item={item} currency={currency} />
                      ))}
                    </div>
                  </section>
                ))
              )}
            </div>
          )}

          {/* Empty state */}
          {!loading && filteredItems.length === 0 && (
            <div className="text-center py-24">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="font-serif text-xl text-charcoal mb-2">No dishes found</h3>
              <p className="text-charcoal-400 mb-6">
                Try a different search term or browse all categories.
              </p>
              <button
                onClick={() => { setSearchQuery(''); setSelectedCategory(null); }}
                className="btn-jade"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Floating cart button on mobile */}
      {cartCount > 0 && (
        <div className="fixed bottom-24 left-0 right-0 px-4 flex justify-center md:hidden z-20">
          <Link
            href="/cart"
            className="flex items-center justify-between gap-4 bg-charcoal text-white px-6 py-3.5 rounded-2xl shadow-float w-full max-w-sm"
          >
            <div className="flex items-center gap-2">
              <ShoppingCart size={20} />
              <span className="font-medium">{cartCount} items</span>
            </div>
            <span className="font-semibold">{formatPrice(cartTotal, currency)}</span>
          </Link>
        </div>
      )}

      <Footer />
    </>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-cream-50">
          <Loader2 size={32} className="animate-spin text-jade" />
        </div>
      }
    >
      <MenuPageContent />
    </Suspense>
  );
}
