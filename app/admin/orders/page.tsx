"use client";
// app/admin/orders/page.tsx
// Admin orders list with status management and links to full order details.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AdminHeader from "@/components/AdminHeader";
import { getSupabaseClient } from "@/lib/supabaseClient";
import {
  formatPrice,
  formatRelativeTime,
  titleCase,
  getStatusColor,
} from "@/lib/utils";
import type { Order, OrderStatus } from "@/types/database";
import { Eye, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

const ORDER_STATUSES: OrderStatus[] = [
  "new",
  "preparing",
  "ready",
  "out_for_delivery",
  "completed",
  "cancelled",
];

export default function AdminOrdersPage() {
  const supabase = getSupabaseClient();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<"all" | OrderStatus>("all");
  const [currency, setCurrency] = useState("USD");

  const loadCurrency = useCallback(async () => {
    const { data } = await supabase
      .from("restaurant_settings")
      .select("currency")
      .single();
    if (data?.currency) setCurrency(data.currency);
  }, [supabase]);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select("*, customers(name, phone, email), order_items(*)")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      toast.error(error.message || "Failed to load orders");
      setOrders([]);
    } else {
      setOrders((data ?? []) as Order[]);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchOrders();
    loadCurrency();
  }, [fetchOrders, loadCurrency]);

  async function updateOrderStatus(orderId: string, status: OrderStatus) {
    const { error } = await supabase
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", orderId);

    if (error) {
      toast.error(error.message || "Failed to update order status");
      return;
    }

    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order)),
    );
    toast.success("Order status updated");
  }

  const filtered =
    filterStatus === "all"
      ? orders
      : orders.filter((order) => order.status === filterStatus);

  return (
    <div>
      <AdminHeader title="Orders" subtitle="Manage all customer orders" />

      <div className="p-6">
        <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
          <div className="flex gap-2 flex-wrap">
            {(["all", ...ORDER_STATUSES] as Array<"all" | OrderStatus>).map(
              (status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    filterStatus === status
                      ? "bg-charcoal text-white"
                      : "bg-white text-charcoal-500 border border-cream-200 hover:border-charcoal-300"
                  }`}
                >
                  {status === "all" ? "All" : titleCase(status)}
                </button>
              ),
            )}
          </div>
          <button
            onClick={fetchOrders}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-charcoal-500 hover:text-charcoal border border-cream-200 rounded-lg bg-white"
          >
            <RefreshCw size={13} /> Refresh
          </button>
        </div>

        <div className="card overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-charcoal-400">
              Loading orders…
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-charcoal-400">
              No orders found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full admin-table">
                <thead className="bg-cream-50">
                  <tr>
                    <th className="text-left">Order #</th>
                    <th className="text-left">Customer</th>
                    <th className="text-left">Type</th>
                    <th className="text-left">Payment</th>
                    <th className="text-left">Status</th>
                    <th className="text-right">Total</th>
                    <th className="text-left">Time</th>
                    <th className="text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100">
                  {filtered.map((order) => (
                    <tr key={order.id}>
                      <td className="font-mono text-xs font-semibold text-jade">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="hover:underline"
                        >
                          {order.order_number}
                        </Link>
                      </td>
                      <td>
                        <p className="font-medium text-charcoal text-sm">
                          {order.customers?.name ?? "—"}
                        </p>
                        <p className="text-charcoal-400 text-xs">
                          {order.customers?.phone ?? "No phone"}
                        </p>
                      </td>
                      <td>
                        <span className="badge badge-gray text-[10px]">
                          {titleCase(order.order_type)}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`status-badge text-[10px] ${getStatusColor(
                            order.payment_status,
                          )}`}
                        >
                          {titleCase(order.payment_status)}
                        </span>
                      </td>
                      <td>
                        <select
                          value={order.status}
                          onChange={(event) =>
                            updateOrderStatus(
                              order.id,
                              event.target.value as OrderStatus,
                            )
                          }
                          className="text-xs border border-cream-200 rounded-lg px-2 py-1 bg-white"
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {titleCase(status)}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="text-right font-semibold text-sm">
                        {formatPrice(order.total_amount, order.currency ?? currency)}
                      </td>
                      <td className="text-charcoal-400 text-xs">
                        {formatRelativeTime(order.created_at)}
                      </td>
                      <td className="text-right">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-jade hover:bg-jade-50"
                          aria-label={`View details for order ${order.order_number}`}
                        >
                          <Eye size={14} /> View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
