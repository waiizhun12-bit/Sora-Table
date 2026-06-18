'use client';
// app/admin/page.tsx
// Admin dashboard overview — shows key stats for today.

import { useEffect, useState } from 'react';
import AdminHeader from '@/components/AdminHeader';
import DashboardCard from '@/components/DashboardCard';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { formatPrice, formatRelativeTime, titleCase } from '@/lib/utils';
import {
  DollarSign, ShoppingBag, Clock, CheckCircle, CalendarDays,
  UtensilsCrossed, MapPin, TrendingUp, Star, AlertCircle,
} from 'lucide-react';
import Link from 'next/link';

type Stats = {
  todayRevenue: number;
  newOrders: number;
  pendingOrders: number;
  paidOrders: number;
  completedOrders: number;
  todayReservations: number;
  pendingReservations: number;
  popularItem: string;
  totalMenuItems: number;
  activeDeliveryZones: number;
  currency: string;
  recentOrders: Array<{
    id: string;
    order_number: string;
    status: string;
    payment_status: string;
    total_amount: number;
    created_at: string;
    customers: { name: string } | null;
  }>;
};

export default function AdminDashboardPage() {
  const supabase = getSupabaseClient();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      const today = new Date().toISOString().split('T')[0];

      const [ordersRes, reservationsRes, menuRes, zonesRes, settingsRes] = await Promise.all([
        supabase
          .from('orders')
          .select('id, order_number, status, payment_status, total_amount, currency, created_at, customers(name)')
          .gte('created_at', `${today}T00:00:00`)
          .order('created_at', { ascending: false }),
        supabase
          .from('reservations')
          .select('id, status')
          .eq('date', today),
        supabase
          .from('menu_items')
          .select('id, name, is_popular, availability_status')
          .eq('availability_status', 'available'),
        supabase
          .from('delivery_zones')
          .select('id')
          .eq('is_active', true),
        supabase
          .from('restaurant_settings')
          .select('currency')
          .single(),
      ]);

      const orders = ordersRes.data ?? [];
      const reservations = reservationsRes.data ?? [];

      const todayRevenue = orders
        .filter((o) => o.payment_status === 'paid')
        .reduce((sum, o) => sum + Number(o.total_amount), 0);

      const popularItem =
        menuRes.data?.find((m) => m.is_popular)?.name ?? 'N/A';

      setStats({
        todayRevenue,
        newOrders: orders.filter((o) => o.status === 'new').length,
        pendingOrders: orders.filter((o) => o.payment_status === 'pending').length,
        paidOrders: orders.filter((o) => o.payment_status === 'paid').length,
        completedOrders: orders.filter((o) => o.status === 'completed').length,
        todayReservations: reservations.length,
        pendingReservations: reservations.filter((r) => r.status === 'new').length,
        popularItem,
        totalMenuItems: menuRes.data?.length ?? 0,
        activeDeliveryZones: zonesRes.data?.length ?? 0,
        currency: settingsRes.data?.currency ?? 'USD',
        recentOrders: orders.slice(0, 6) as any,
      });

      setLoading(false);
    }

    fetchStats();
  }, [supabase]);

  const statusColors: Record<string, string> = {
    new: 'bg-blue-100 text-blue-700',
    preparing: 'bg-amber-100 text-amber-700',
    ready: 'bg-jade-100 text-jade-dark',
    out_for_delivery: 'bg-purple-100 text-purple-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  return (
    <div>
      <AdminHeader title="Dashboard" subtitle="Today's overview at a glance" />

      <div className="p-6 space-y-6">
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="card p-5 animate-pulse bg-cream-100 h-24" />
            ))}
          </div>
        ) : stats ? (
          <>
            {/* Stats grid */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <DashboardCard
                title="Today's Revenue"
                value={formatPrice(stats.todayRevenue, stats.currency)}
                icon={DollarSign}
                color="jade"
              />
              <DashboardCard
                title="New Orders"
                value={stats.newOrders}
                subtitle="Awaiting kitchen"
                icon={ShoppingBag}
                color="blue"
              />
              <DashboardCard
                title="Pending Payment"
                value={stats.pendingOrders}
                icon={Clock}
                color="amber"
              />
              <DashboardCard
                title="Paid Orders"
                value={stats.paidOrders}
                icon={TrendingUp}
                color="jade"
              />
              <DashboardCard
                title="Completed"
                value={stats.completedOrders}
                icon={CheckCircle}
                color="jade"
              />
              <DashboardCard
                title="Today's Reservations"
                value={stats.todayReservations}
                icon={CalendarDays}
                color="purple"
              />
              <DashboardCard
                title="Pending Reservations"
                value={stats.pendingReservations}
                subtitle="Need confirmation"
                icon={AlertCircle}
                color="amber"
              />
              <DashboardCard
                title="Popular Item"
                value={stats.popularItem.split(' ').slice(0, 2).join(' ')}
                icon={Star}
                color="terra"
              />
              <DashboardCard
                title="Menu Items"
                value={stats.totalMenuItems}
                subtitle="Available items"
                icon={UtensilsCrossed}
                color="jade"
              />
              <DashboardCard
                title="Delivery Zones"
                value={stats.activeDeliveryZones}
                subtitle="Active zones"
                icon={MapPin}
                color="blue"
              />
            </div>

            {/* Recent orders table */}
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-cream-200">
                <h2 className="font-serif font-semibold text-charcoal">Today's Orders</h2>
                <Link href="/admin/orders" className="text-jade text-sm hover:underline">
                  View all →
                </Link>
              </div>

              {stats.recentOrders.length === 0 ? (
                <div className="text-center py-12 text-charcoal-400">
                  <ShoppingBag size={40} className="mx-auto mb-3 opacity-30" />
                  <p>No orders today yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full admin-table">
                    <thead className="bg-cream-50">
                      <tr>
                        <th className="text-left">Order #</th>
                        <th className="text-left">Customer</th>
                        <th className="text-left">Payment</th>
                        <th className="text-left">Status</th>
                        <th className="text-right">Total</th>
                        <th className="text-left">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cream-100">
                      {stats.recentOrders.map((order) => (
                        <tr key={order.id}>
                          <td className="font-mono text-xs font-medium text-jade">
                            <Link href={`/admin/orders/${order.id}`} className="hover:underline">
                              {order.order_number}
                            </Link>
                          </td>
                          <td className="font-medium">
                            {order.customers?.name ?? '—'}
                          </td>
                          <td>
                            <span className={`status-badge text-[10px] ${
                              order.payment_status === 'paid'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}>
                              {order.payment_status}
                            </span>
                          </td>
                          <td>
                            <span className={`status-badge text-[10px] ${statusColors[order.status] ?? 'bg-gray-100 text-gray-600'}`}>
                              {titleCase(order.status)}
                            </span>
                          </td>
                          <td className="text-right font-semibold">
                            {formatPrice(order.total_amount, stats.currency)}
                          </td>
                          <td className="text-charcoal-400 text-xs">
                            {formatRelativeTime(order.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
