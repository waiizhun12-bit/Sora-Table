'use client';
// app/admin/layout.tsx
// Shared layout for all /admin/* pages.
// Checks Supabase Auth — redirects unauthenticated users to /admin/login.

import { restaurantConfig } from '@/config/restaurant';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { getSupabaseClient } from '@/lib/supabaseClient';
import AdminSidebar from '@/components/AdminSidebar';
import { Loader2, Menu, X } from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = getSupabaseClient();
  const [loading, setLoading] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    // Check if user is authenticated
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session && !isLoginPage) {
        router.push('/admin/login');
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session && !isLoginPage) {
        router.push('/admin/login');
      }
    });

    return () => subscription.unsubscribe();
  }, [router, supabase, isLoginPage]);

  // Show spinner while checking auth (except on login page)
  if (loading && !isLoginPage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <Loader2 size={32} className="animate-spin text-jade" />
      </div>
    );
  }

  // Login page gets its own full-page layout
  if (isLoginPage) return <>{children}</>;

  return (
    <div className="flex min-h-screen bg-cream-50">
      {/* Desktop sidebar */}
      <div className="hidden md:block">
        <AdminSidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileSidebarOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-40 md:hidden"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="fixed left-0 top-0 bottom-0 z-50 md:hidden animate-slide-in-left">
            <AdminSidebar />
          </div>
        </>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-cream-200">
          <button
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="p-2 rounded-lg text-charcoal-400"
          >
            {mobileSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <span className="font-serif font-semibold text-charcoal">{restaurantConfig.name} Admin</span>
        </div>

        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
