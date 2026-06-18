"use client";
// app/order-success/page.tsx
// Shown after successful Stripe payment redirect.
// Reads order details from Supabase using the order number in the URL.

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  restaurantConfig,
  restaurantContactLinks,
  restaurantOpeningHoursText,
} from "@/config/restaurant";
import { getSupabaseClient, hasSupabaseBrowserEnv } from "@/lib/supabaseClient";
import { useCartStore } from "@/store/cartStore";
import { formatPrice, titleCase } from "@/lib/utils";
import type { Order } from "@/types/database";
import {
  CheckCircle2,
  Clock,
  Package,
  Truck,
  Utensils,
  ArrowRight,
  Loader2,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  ReceiptText,
  User,
} from "lucide-react";
import Link from "next/link";

type RestaurantContact = {
  name: string;
  phone: string;
  email: string;
  address: string;
  whatsapp: string;
  openingHours: string;
};

const fallbackRestaurantContact: RestaurantContact = {
  name: restaurantConfig.name,
  phone: restaurantConfig.phone,
  email: restaurantConfig.email,
  address: restaurantConfig.address,
  whatsapp: restaurantConfig.whatsapp,
  openingHours: restaurantOpeningHoursText,
};

function getEstimatedTime(orderType: Order["order_type"]) {
  switch (orderType) {
    case "delivery":
      return "35–50 minutes";
    case "takeaway":
      return "20–25 minutes";
    default:
      return "15–20 minutes";
  }
}

function getOrderTypeIcon(orderType: Order["order_type"]) {
  switch (orderType) {
    case "delivery":
      return <Truck size={18} />;
    case "takeaway":
      return <Package size={18} />;
    default:
      return <Utensils size={18} />;
  }
}

function getOrderTypeDescription(orderType: Order["order_type"]) {
  switch (orderType) {
    case "delivery":
      return "Deliver to customer address";
    case "takeaway":
      return "Customer pickup";
    default:
      return "Eat at the restaurant";
  }
}

function getPaymentLabel(paymentStatus: Order["payment_status"]) {
  switch (paymentStatus) {
    case "paid":
      return "Paid";
    case "failed":
      return "Failed";
    case "refunded":
      return "Refunded";
    default:
      return "Payment processing";
  }
}

function formatOrderDate(dateString: string) {
  return new Date(dateString).toLocaleString("en-MY", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("order_number");
  const supabase = getSupabaseClient();
  const clearCart = useCartStore((s) => s.clearCart);

  const [order, setOrder] = useState<Order | null>(null);
  const [restaurantContact, setRestaurantContact] = useState<RestaurantContact>(
    fallbackRestaurantContact,
  );
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!orderNumber) {
      setErrorMessage(
        "Missing order number. Please contact the restaurant if payment was completed.",
      );
      setLoading(false);
      return;
    }

    // Clear the cart only after a real Stripe success redirect with an order number.
    clearCart();

    async function fetchOrder() {
      const { data, error } = await supabase
        .from("orders")
        .select(
          `
          *,
          customers(name, phone, email),
          order_items(*)
        `,
        )
        .eq("order_number", orderNumber)
        .single();

      if (error || !data) {
        setErrorMessage(
          "Order not found. Please contact the restaurant if payment was completed.",
        );
      } else {
        setOrder(data as Order);
      }
      setLoading(false);
    }

    async function fetchRestaurantContact() {
      if (!hasSupabaseBrowserEnv()) return;

      const { data } = await supabase
        .from("restaurant_settings")
        .select(
          "restaurant_name, phone, email, address, whatsapp_number, opening_hours",
        )
        .single();

      if (data) {
        setRestaurantContact({
          name: data.restaurant_name || fallbackRestaurantContact.name,
          phone: data.phone || fallbackRestaurantContact.phone,
          email: data.email || fallbackRestaurantContact.email,
          address: data.address || fallbackRestaurantContact.address,
          whatsapp: data.whatsapp_number || fallbackRestaurantContact.whatsapp,
          openingHours:
            data.opening_hours || fallbackRestaurantContact.openingHours,
        });
      }
    }

    fetchOrder();
    fetchRestaurantContact();

    // Poll for payment status update because Stripe webhook may be slightly delayed.
    const poll = setInterval(async () => {
      const { data } = await supabase
        .from("orders")
        .select("payment_status")
        .eq("order_number", orderNumber)
        .single();
      if (data?.payment_status === "paid") {
        setOrder((prev) => (prev ? { ...prev, payment_status: "paid" } : prev));
        clearInterval(poll);
      }
    }, 3000);

    return () => clearInterval(poll);
  }, [orderNumber, supabase, clearCart]);

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="pt-16 min-h-screen flex items-center justify-center">
          <Loader2 size={32} className="animate-spin text-jade" />
        </main>
      </>
    );
  }

  if (!order) {
    return (
      <>
        <Navbar />
        <main className="pt-16 min-h-screen flex items-center justify-center px-4">
          <div className="card p-8 text-center max-w-md">
            <h2 className="font-serif text-2xl text-charcoal mb-3">
              Order not found
            </h2>
            <p className="text-charcoal-500 text-sm mb-6">
              {errorMessage ?? "We could not load this order confirmation."}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/menu" className="btn-jade justify-center">
                Back to Menu
              </Link>
              <a
                href={restaurantContactLinks.phone}
                className="btn-secondary justify-center"
              >
                Call Restaurant
              </a>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const estimatedTime = getEstimatedTime(order.order_type);
  const paymentLabel = getPaymentLabel(order.payment_status);
  const orderItems = order.order_items ?? [];
  const hasAdjustments =
    order.tax_amount > 0 ||
    order.service_fee > 0 ||
    order.delivery_fee > 0 ||
    order.discount_amount > 0;
  const whatsappUrl = `https://wa.me/${restaurantContact.whatsapp.replace(/\D/g, "")}`;

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-cream-50">
        <div className="page-container py-12 max-w-3xl">
          {/* Header */}
          <div className="text-center mb-10 animate-fade-in">
            <div className="w-20 h-20 bg-jade-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 size={44} className="text-jade" />
            </div>
            <h1 className="font-serif text-4xl text-charcoal mb-2">
              Order Confirmed
            </h1>
            <p className="text-charcoal-500 text-lg">
              Thank you,{" "}
              {order.customers?.name ?? "your order has been received"}.
            </p>
          </div>

          {/* Order details card */}
          <div className="card p-6 mb-5 animate-fade-in animation-delay-100">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-5 pb-5 border-b border-cream-200">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                  Order Number
                </p>
                <p className="font-serif text-2xl font-bold text-charcoal mt-0.5">
                  {order.order_number}
                </p>
                <p className="text-xs text-charcoal-400 mt-1">
                  Placed {formatOrderDate(order.created_at)}
                </p>
              </div>
              <div className="flex flex-col items-start sm:items-end gap-2">
                <span
                  className={`status-badge ${
                    order.payment_status === "paid"
                      ? "bg-jade-100 text-jade-dark"
                      : order.payment_status === "failed"
                        ? "bg-terra-100 text-terra-dark"
                        : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {order.payment_status === "paid" ? "✓" : "⏳"} {paymentLabel}
                </span>
                <span className="status-badge bg-cream-100 text-charcoal-500">
                  Order Status: {titleCase(order.status)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
              <div className="bg-cream-50 rounded-xl p-4">
                <p className="text-xs text-charcoal-400 mb-1">Customer Name</p>
                <p className="flex items-center gap-1.5 font-medium text-charcoal text-sm">
                  <User size={15} /> {order.customers?.name ?? "Guest"}
                </p>
              </div>
              <div className="bg-cream-50 rounded-xl p-4">
                <p className="text-xs text-charcoal-400 mb-1">Order Type</p>
                <p className="flex items-center gap-1.5 font-medium text-charcoal text-sm">
                  {getOrderTypeIcon(order.order_type)}{" "}
                  {titleCase(order.order_type)}
                </p>
                <p className="text-xs text-charcoal-400 mt-1">
                  {getOrderTypeDescription(order.order_type)}
                </p>
              </div>
              <div className="bg-cream-50 rounded-xl p-4">
                <p className="text-xs text-charcoal-400 mb-1">Estimated Time</p>
                <p className="flex items-center gap-1.5 font-medium text-charcoal text-sm">
                  <Clock size={15} /> {estimatedTime}
                </p>
              </div>
              <div className="bg-cream-50 rounded-xl p-4">
                <p className="text-xs text-charcoal-400 mb-1">Payment Status</p>
                <p className="font-semibold text-charcoal text-sm">
                  {paymentLabel}
                </p>
                <p className="text-xs text-charcoal-400 mt-1">
                  {formatPrice(order.total_amount, order.currency)}
                </p>
              </div>
            </div>

            {/* Customer contact */}
            {order.customers && (
              <div className="bg-white rounded-xl border border-cream-200 p-4 mb-5">
                <p className="text-xs font-semibold text-charcoal-400 uppercase tracking-wide mb-2">
                  Customer Contact
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <p className="text-charcoal-500">
                    Phone:{" "}
                    <span className="text-charcoal">
                      {order.customers.phone}
                    </span>
                  </p>
                  {order.customers.email && (
                    <p className="text-charcoal-500">
                      Email:{" "}
                      <span className="text-charcoal">
                        {order.customers.email}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Delivery address */}
            {order.order_type === "delivery" && order.address_line_1 && (
              <div className="bg-white rounded-xl border border-cream-200 p-4 mb-5">
                <p className="text-xs font-semibold text-charcoal-400 uppercase tracking-wide mb-2">
                  Delivery To
                </p>
                <p className="text-charcoal-500 text-sm">
                  {[
                    order.address_line_1,
                    order.address_line_2,
                    order.city,
                    order.state,
                    order.postcode,
                    order.country,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
            )}

            {order.notes && (
              <div className="bg-white rounded-xl border border-cream-200 p-4 mb-5">
                <p className="text-xs font-semibold text-charcoal-400 uppercase tracking-wide mb-2">
                  Order Notes
                </p>
                <p className="text-charcoal-500 text-sm italic">
                  {order.notes}
                </p>
              </div>
            )}

            {/* Order summary */}
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-charcoal-400 uppercase tracking-wide mb-3">
                <ReceiptText size={14} /> Order Summary
              </p>
              {orderItems.length > 0 ? (
                <ul className="space-y-3">
                  {orderItems.map((item) => (
                    <li
                      key={item.id}
                      className="flex justify-between gap-4 text-sm border-b border-cream-100 pb-3 last:border-0"
                    >
                      <div>
                        <p className="text-charcoal">
                          <span className="font-medium">{item.quantity}×</span>{" "}
                          {item.item_name}
                        </p>
                        <p className="text-xs text-charcoal-400 mt-0.5">
                          {formatPrice(item.unit_price, order.currency)} each
                        </p>
                        {item.special_instructions && (
                          <p className="text-xs text-charcoal-400 mt-1 italic">
                            Note: {item.special_instructions}
                          </p>
                        )}
                      </div>
                      <span className="text-charcoal-500 whitespace-nowrap">
                        {formatPrice(item.total_price, order.currency)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-charcoal-400">
                  Order items are still loading.
                </p>
              )}

              <div className="bg-cream-50 rounded-xl p-4 mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-charcoal-500">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal, order.currency)}</span>
                </div>
                {order.tax_amount > 0 && (
                  <div className="flex justify-between text-charcoal-500">
                    <span>Tax</span>
                    <span>{formatPrice(order.tax_amount, order.currency)}</span>
                  </div>
                )}
                {order.service_fee > 0 && (
                  <div className="flex justify-between text-charcoal-500">
                    <span>Service Fee</span>
                    <span>
                      {formatPrice(order.service_fee, order.currency)}
                    </span>
                  </div>
                )}
                {order.delivery_fee > 0 && (
                  <div className="flex justify-between text-charcoal-500">
                    <span>Delivery Fee</span>
                    <span>
                      {formatPrice(order.delivery_fee, order.currency)}
                    </span>
                  </div>
                )}
                {order.discount_amount > 0 && (
                  <div className="flex justify-between text-jade">
                    <span>Discount</span>
                    <span>
                      −{formatPrice(order.discount_amount, order.currency)}
                    </span>
                  </div>
                )}
                {!hasAdjustments && (
                  <p className="text-xs text-charcoal-400">
                    No extra tax, service, delivery, or discount adjustments
                    were added.
                  </p>
                )}
                <div className="border-t border-cream-200 pt-3 flex justify-between font-semibold text-charcoal">
                  <span className="font-serif text-lg">Total</span>
                  <span className="text-xl">
                    {formatPrice(order.total_amount, order.currency)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Restaurant contact */}
          <div className="card p-6 mb-5 animate-fade-in animation-delay-200">
            <h2 className="font-serif text-xl font-semibold text-charcoal mb-4">
              Restaurant Contact
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex gap-3">
                <Phone size={17} className="text-jade shrink-0 mt-0.5" />
                <div>
                  <p className="text-charcoal-400 text-xs">Phone</p>
                  <a
                    href={`tel:${restaurantContact.phone.replace(/[^+\d]/g, "")}`}
                    className="text-charcoal hover:text-jade"
                  >
                    {restaurantContact.phone}
                  </a>
                </div>
              </div>
              <div className="flex gap-3">
                <MessageCircle
                  size={17}
                  className="text-jade shrink-0 mt-0.5"
                />
                <div>
                  <p className="text-charcoal-400 text-xs">WhatsApp</p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-charcoal hover:text-jade"
                  >
                    {restaurantContact.whatsapp}
                  </a>
                </div>
              </div>
              <div className="flex gap-3">
                <Mail size={17} className="text-jade shrink-0 mt-0.5" />
                <div>
                  <p className="text-charcoal-400 text-xs">Email</p>
                  <a
                    href={`mailto:${restaurantContact.email}`}
                    className="text-charcoal hover:text-jade"
                  >
                    {restaurantContact.email}
                  </a>
                </div>
              </div>
              <div className="flex gap-3">
                <MapPin size={17} className="text-jade shrink-0 mt-0.5" />
                <div>
                  <p className="text-charcoal-400 text-xs">Address</p>
                  <p className="text-charcoal">{restaurantContact.address}</p>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-cream-200">
              <p className="text-charcoal-400 text-xs mb-1">Opening Hours</p>
              <p className="text-charcoal-500 text-sm whitespace-pre-line">
                {restaurantContact.openingHours}
              </p>
            </div>
          </div>

          {/* Info message */}
          <div className="bg-jade-50 rounded-2xl p-5 mb-6 text-sm text-jade-dark">
            <p className="font-medium mb-1">What happens next?</p>
            <p>
              {order.order_type === "delivery"
                ? `Our kitchen is preparing your order. Estimated delivery time is ${estimatedTime}.`
                : order.order_type === "takeaway"
                  ? `Your order is being prepared. Please collect it in ${estimatedTime}.`
                  : "Your order has been sent to the kitchen. Our team will bring it to your table shortly."}
            </p>
          </div>

          {/* CTA */}
          <div className="flex gap-3 flex-wrap">
            <Link href="/menu" className="btn-jade flex-1 justify-center">
              Order More
              <ArrowRight size={18} />
            </Link>
            <Link href="/" className="btn-secondary flex-1 justify-center">
              Back to Home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 size={32} className="animate-spin text-jade" />
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}
