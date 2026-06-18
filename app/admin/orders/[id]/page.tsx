"use client";
// app/admin/orders/[id]/page.tsx
// Full admin order detail view with printable receipt support.

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AdminHeader from "@/components/AdminHeader";
import { restaurantConfig } from "@/config/restaurant";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { formatPrice, formatRelativeTime, getStatusColor, titleCase } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types/database";
import {
  ArrowLeft,
  Clock,
  CreditCard,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Printer,
  ReceiptText,
  ShoppingBag,
  User,
} from "lucide-react";
import toast from "react-hot-toast";

const ORDER_STATUSES: OrderStatus[] = [
  "new",
  "preparing",
  "ready",
  "out_for_delivery",
  "completed",
  "cancelled",
];

function formatTimestamp(dateString: string) {
  return new Date(dateString).toLocaleString("en-MY", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatDeliveryAddress(order: Order) {
  return [
    order.address_line_1,
    order.address_line_2,
    order.city,
    order.state,
    order.postcode,
    order.country,
  ]
    .filter(Boolean)
    .join(", ");
}

function getEstimatedTime(order: Order) {
  if (order.status === "completed") return "Completed";
  if (order.status === "cancelled") return "Cancelled";
  if (order.order_type === "delivery") return "45-60 minutes";
  if (order.order_type === "takeaway") return "20-30 minutes";
  return "15-25 minutes";
}

export default function AdminOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = getSupabaseClient();
  const orderId = useMemo(() => {
    const rawId = params?.id;
    return Array.isArray(rawId) ? rawId[0] : rawId;
  }, [params]);

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);

  const fetchOrder = useCallback(async () => {
    if (!orderId) {
      setErrorMessage("Missing order ID.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    const { data, error } = await supabase
      .from("orders")
      .select("*, customers(name, phone, email), order_items(*)")
      .eq("id", orderId)
      .single();

    if (error) {
      setOrder(null);
      setErrorMessage(error.message || "Order not found.");
    } else {
      setOrder(data as Order);
    }

    setLoading(false);
  }, [orderId, supabase]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  async function updateOrderStatus(status: OrderStatus) {
    if (!order) return;

    setSavingStatus(true);
    const { error } = await supabase
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", order.id);

    if (error) {
      toast.error(error.message || "Failed to update order status");
    } else {
      setOrder({ ...order, status, updated_at: new Date().toISOString() });
      toast.success("Order status updated");
    }

    setSavingStatus(false);
  }

  function printReceipt() {
    window.print();
  }

  if (loading) {
    return (
      <div>
        <AdminHeader title="Order Details" subtitle="Loading order information" />
        <div className="p-10 flex items-center justify-center text-charcoal-400">
          <Loader2 size={24} className="animate-spin mr-2" /> Loading order...
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div>
        <AdminHeader title="Order Details" subtitle="Order could not be loaded" />
        <div className="p-6">
          <div className="card p-8 text-center">
            <ReceiptText size={42} className="mx-auto text-charcoal-300 mb-3" />
            <h2 className="font-serif text-xl font-semibold text-charcoal mb-2">
              Order not found
            </h2>
            <p className="text-charcoal-500 mb-5">
              {errorMessage ?? "This order may have been removed or the link is incorrect."}
            </p>
            <button onClick={() => router.push("/admin/orders")} className="btn-primary">
              Back to Orders
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currency = order.currency;
  const deliveryAddress = formatDeliveryAddress(order);
  const itemCount =
    order.order_items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <div>
      <div className="no-print">
        <AdminHeader
          title={`Order ${order.order_number}`}
          subtitle={`Placed ${formatRelativeTime(order.created_at)}`}
        />

        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-2 text-sm text-charcoal-500 hover:text-jade"
            >
              <ArrowLeft size={16} /> Back to orders
            </Link>
            <button
              type="button"
              onClick={printReceipt}
              className="btn-jade text-sm px-4 py-2"
            >
              <Printer size={16} /> Print receipt
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            <div className="xl:col-span-2 space-y-5">
              <div className="card p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap mb-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-400 mb-1">
                      Order Number
                    </p>
                    <h1 className="font-mono text-lg font-semibold text-jade">
                      {order.order_number}
                    </h1>
                    <p className="text-xs text-charcoal-400 mt-1">
                      Created {formatTimestamp(order.created_at)}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <span className={`status-badge ${getStatusColor(order.payment_status)}`}>
                      {titleCase(order.payment_status)} payment
                    </span>
                    <span className={`status-badge ${getStatusColor(order.status)}`}>
                      {titleCase(order.status)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="rounded-xl bg-cream-50 p-4">
                    <div className="flex items-center gap-2 text-charcoal-400 text-xs font-semibold uppercase tracking-wide mb-2">
                      <ShoppingBag size={15} /> Order Type
                    </div>
                    <p className="font-semibold text-charcoal">
                      {titleCase(order.order_type)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-cream-50 p-4">
                    <div className="flex items-center gap-2 text-charcoal-400 text-xs font-semibold uppercase tracking-wide mb-2">
                      <CreditCard size={15} /> Payment Status
                    </div>
                    <p className="font-semibold text-charcoal">
                      {titleCase(order.payment_status)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-cream-50 p-4">
                    <div className="flex items-center gap-2 text-charcoal-400 text-xs font-semibold uppercase tracking-wide mb-2">
                      <Clock size={15} /> Estimated Time
                    </div>
                    <p className="font-semibold text-charcoal">
                      {getEstimatedTime(order)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-cream-50 p-4">
                    <div className="flex items-center gap-2 text-charcoal-400 text-xs font-semibold uppercase tracking-wide mb-2">
                      <Mail size={15} /> Email Alert
                    </div>
                    <p className="font-semibold text-charcoal">
                      {order.order_notification_email_sent_at
                        ? "Sent"
                        : "Not sent yet"}
                    </p>
                    {order.order_notification_email_sent_at && (
                      <p className="text-xs text-charcoal-400 mt-1">
                        {formatTimestamp(order.order_notification_email_sent_at)}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="card overflow-hidden">
                <div className="px-5 py-4 border-b border-cream-200 flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <h2 className="font-serif font-semibold text-charcoal">
                      Items Ordered
                    </h2>
                    <p className="text-sm text-charcoal-400">
                      {itemCount} item{itemCount === 1 ? "" : "s"} in this order
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full admin-table">
                    <thead className="bg-cream-50">
                      <tr>
                        <th className="text-left">Item</th>
                        <th className="text-left">Special Instructions</th>
                        <th className="text-right">Unit</th>
                        <th className="text-center">Qty</th>
                        <th className="text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cream-100">
                      {order.order_items && order.order_items.length > 0 ? (
                        order.order_items.map((item) => (
                          <tr key={item.id}>
                            <td className="font-medium text-charcoal">
                              {item.item_name}
                            </td>
                            <td className="text-charcoal-500 text-sm max-w-xs">
                              {item.special_instructions ? (
                                <span className="italic">{item.special_instructions}</span>
                              ) : (
                                <span className="text-charcoal-300">None</span>
                              )}
                            </td>
                            <td className="text-right">
                              {formatPrice(item.unit_price, currency)}
                            </td>
                            <td className="text-center">{item.quantity}</td>
                            <td className="text-right font-semibold">
                              {formatPrice(item.total_price, currency)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="text-center text-charcoal-400 py-8">
                            No items found for this order.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {order.notes && (
                <div className="card p-5">
                  <p className="text-xs font-semibold text-charcoal-400 uppercase tracking-wide mb-2">
                    Order Notes / Special Instructions
                  </p>
                  <p className="text-charcoal-600 italic">{order.notes}</p>
                </div>
              )}
            </div>

            <div className="space-y-5">
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <User size={18} className="text-jade" />
                  <h2 className="font-serif font-semibold text-charcoal">
                    Customer Details
                  </h2>
                </div>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-xs font-semibold text-charcoal-400 uppercase tracking-wide">
                      Name
                    </p>
                    <p className="font-medium text-charcoal">
                      {order.customers?.name ?? "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-charcoal-400 uppercase tracking-wide">
                      Phone
                    </p>
                    {order.customers?.phone ? (
                      <a
                        href={`tel:${order.customers.phone}`}
                        className="inline-flex items-center gap-2 text-jade hover:underline"
                      >
                        <Phone size={14} /> {order.customers.phone}
                      </a>
                    ) : (
                      <p className="text-charcoal-400">No phone</p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-charcoal-400 uppercase tracking-wide">
                      Email
                    </p>
                    {order.customers?.email ? (
                      <a
                        href={`mailto:${order.customers.email}`}
                        className="inline-flex items-center gap-2 text-jade hover:underline break-all"
                      >
                        <Mail size={14} /> {order.customers.email}
                      </a>
                    ) : (
                      <p className="text-charcoal-400">No email</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="card p-5">
                <p className="text-xs font-semibold text-charcoal-400 uppercase tracking-wide mb-2">
                  Order Status
                </p>
                <select
                  value={order.status}
                  disabled={savingStatus}
                  onChange={(event) =>
                    updateOrderStatus(event.target.value as OrderStatus)
                  }
                  className="input text-sm"
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {titleCase(status)}
                    </option>
                  ))}
                </select>
                {savingStatus && (
                  <p className="text-xs text-charcoal-400 mt-2">Saving status...</p>
                )}
              </div>

              <div className="card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin size={18} className="text-jade" />
                  <h2 className="font-serif font-semibold text-charcoal">
                    Delivery Address
                  </h2>
                </div>
                {order.order_type === "delivery" ? (
                  deliveryAddress ? (
                    <p className="text-sm text-charcoal-600 leading-relaxed">
                      {deliveryAddress}
                    </p>
                  ) : (
                    <p className="text-sm text-charcoal-400">
                      No delivery address saved.
                    </p>
                  )
                ) : (
                  <p className="text-sm text-charcoal-400">
                    Not required for {titleCase(order.order_type)} orders.
                  </p>
                )}
              </div>

              <div className="card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <ReceiptText size={18} className="text-jade" />
                  <h2 className="font-serif font-semibold text-charcoal">Total</h2>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-charcoal-500">
                    <span>Subtotal</span>
                    <span>{formatPrice(order.subtotal, currency)}</span>
                  </div>
                  <div className="flex justify-between text-charcoal-500">
                    <span>Tax</span>
                    <span>{formatPrice(order.tax_amount, currency)}</span>
                  </div>
                  <div className="flex justify-between text-charcoal-500">
                    <span>Service Fee</span>
                    <span>{formatPrice(order.service_fee, currency)}</span>
                  </div>
                  {order.delivery_fee > 0 && (
                    <div className="flex justify-between text-charcoal-500">
                      <span>Delivery Fee</span>
                      <span>{formatPrice(order.delivery_fee, currency)}</span>
                    </div>
                  )}
                  {order.discount_amount > 0 && (
                    <div className="flex justify-between text-jade">
                      <span>Discount</span>
                      <span>-{formatPrice(order.discount_amount, currency)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-charcoal pt-3 border-t border-cream-200 text-base">
                    <span>Total</span>
                    <span>{formatPrice(order.total_amount, currency)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="print-only print-receipt">
        <div className="receipt-header">
          <h1>{restaurantConfig.name}</h1>
          <p>{restaurantConfig.tagline}</p>
          <p>{restaurantConfig.phone}</p>
          <p>{restaurantConfig.email}</p>
          <p>{restaurantConfig.address}</p>
        </div>

        <div className="receipt-divider" />

        <div className="receipt-section">
          <div className="receipt-row receipt-large">
            <span>Order</span>
            <strong>{order.order_number}</strong>
          </div>
          <div className="receipt-row">
            <span>Date</span>
            <span>{formatTimestamp(order.created_at)}</span>
          </div>
          <div className="receipt-row">
            <span>Type</span>
            <span>{titleCase(order.order_type)}</span>
          </div>
          <div className="receipt-row">
            <span>Status</span>
            <span>{titleCase(order.status)}</span>
          </div>
          <div className="receipt-row">
            <span>Payment</span>
            <span>{titleCase(order.payment_status)}</span>
          </div>
          <div className="receipt-row">
            <span>Est. time</span>
            <span>{getEstimatedTime(order)}</span>
          </div>
        </div>

        <div className="receipt-divider" />

        <div className="receipt-section">
          <h2>Customer</h2>
          <p>{order.customers?.name ?? "Walk-in customer"}</p>
          {order.customers?.phone && <p>{order.customers.phone}</p>}
          {order.customers?.email && <p>{order.customers.email}</p>}
          {order.order_type === "delivery" && deliveryAddress && (
            <p className="receipt-address">Delivery: {deliveryAddress}</p>
          )}
        </div>

        <div className="receipt-divider" />

        <div className="receipt-section">
          <h2>Items</h2>
          {order.order_items && order.order_items.length > 0 ? (
            order.order_items.map((item) => (
              <div key={item.id} className="receipt-item">
                <div className="receipt-row">
                  <span>
                    {item.quantity} x {item.item_name}
                  </span>
                  <span>{formatPrice(item.total_price, currency)}</span>
                </div>
                <div className="receipt-row receipt-muted">
                  <span>@ {formatPrice(item.unit_price, currency)}</span>
                  <span />
                </div>
                {item.special_instructions && (
                  <p className="receipt-note">Note: {item.special_instructions}</p>
                )}
              </div>
            ))
          ) : (
            <p>No items found.</p>
          )}
        </div>

        {order.notes && (
          <>
            <div className="receipt-divider" />
            <div className="receipt-section">
              <h2>Order Notes</h2>
              <p>{order.notes}</p>
            </div>
          </>
        )}

        <div className="receipt-divider" />

        <div className="receipt-section receipt-totals">
          <div className="receipt-row">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal, currency)}</span>
          </div>
          <div className="receipt-row">
            <span>Tax</span>
            <span>{formatPrice(order.tax_amount, currency)}</span>
          </div>
          <div className="receipt-row">
            <span>Service Fee</span>
            <span>{formatPrice(order.service_fee, currency)}</span>
          </div>
          {order.delivery_fee > 0 && (
            <div className="receipt-row">
              <span>Delivery Fee</span>
              <span>{formatPrice(order.delivery_fee, currency)}</span>
            </div>
          )}
          {order.discount_amount > 0 && (
            <div className="receipt-row">
              <span>Discount</span>
              <span>-{formatPrice(order.discount_amount, currency)}</span>
            </div>
          )}
          <div className="receipt-row receipt-total-row">
            <span>Total</span>
            <strong>{formatPrice(order.total_amount, currency)}</strong>
          </div>
        </div>

        <div className="receipt-footer">
          <p>Thank you.</p>
          <p>Printed from admin dashboard.</p>
        </div>
      </div>
    </div>
  );
}
