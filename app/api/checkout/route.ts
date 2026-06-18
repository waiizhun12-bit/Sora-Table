// app/api/checkout/route.ts
// Creates a Stripe Checkout session and saves the order to Supabase.
// This runs on the server — the Stripe secret key is never exposed to the browser.

import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { restaurantConfig } from "@/config/restaurant";
import { checkDeliveryZone } from "@/lib/delivery";
import { getStripe, hasStripeServerEnv, toStripeAmount } from "@/lib/stripe";
import {
  createServiceRoleClient,
  hasSupabaseServerEnv,
} from "@/lib/supabaseServer";
import { generateOrderNumber } from "@/lib/utils";
import type { CartItem } from "@/types/cart";
import type { DeliveryZone } from "@/types/database";

// ── Types ────────────────────────────────────────────────────────────────────

type CheckoutBody = {
  items: CartItem[];
  orderType: "dine-in" | "takeaway" | "delivery";
  customerDetails: {
    name: string;
    phone: string;
    email: string;
    country: string;
    address_line_1: string;
    address_line_2: string;
    city: string;
    state: string;
    postcode: string;
    notes: string;
  };
  deliveryZoneId?: string;
  promoCode?: string;
};

type LatestMenuItem = {
  id: string;
  name: string;
  price: number;
  currency: string;
  image_url: string | null;
  is_available: boolean;
  availability_status?: "available" | "sold_out" | "hidden" | null;
};

type RestaurantCheckoutSettings = {
  currency: string | null;
  tax_percentage: number | null;
  service_fee_percentage: number | null;
};

type PromoCodeRow = {
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  minimum_order_amount: number | null;
  expires_at: string | null;
};

function isPublicStripeImageUrl(value: string | null | undefined) {
  return Boolean(value && /^https?:\/\//i.test(value));
}

function roundMoney(amount: number) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

// ── POST /api/checkout ───────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    if (!hasSupabaseServerEnv()) {
      return NextResponse.json(
        {
          error:
            "Checkout is not set up yet. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local.",
        },
        { status: 503 },
      );
    }

    if (!hasStripeServerEnv()) {
      return NextResponse.json(
        {
          error:
            "Payment is not set up yet. Add STRIPE_SECRET_KEY to .env.local before taking online orders.",
        },
        { status: 503 },
      );
    }

    const body: CheckoutBody = await request.json();
    const supabase = createServiceRoleClient();
    const stripe = getStripe();

    const { items, orderType, customerDetails, deliveryZoneId } = body;

    // ── 1. Validate required fields ────────────────────────────────────────
    if (!items || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }
    if (!customerDetails.name?.trim() || !customerDetails.phone?.trim()) {
      return NextResponse.json(
        { error: "Customer name and phone are required" },
        { status: 400 },
      );
    }
    if (!["dine-in", "takeaway", "delivery"].includes(orderType)) {
      return NextResponse.json(
        { error: "Invalid order type" },
        { status: 400 },
      );
    }

    // ── 2. Load latest menu data and block stale/unavailable carts ─────────
    const uniqueItemIds = Array.from(new Set(items.map((item) => item.id)));
    const { data: latestMenuItems, error: menuError } = await supabase
      .from("menu_items")
      .select(
        "id, name, price, currency, image_url, is_available, availability_status",
      )
      .in("id", uniqueItemIds);

    if (menuError) {
      console.error("Menu verification error:", menuError);
      return NextResponse.json(
        { error: "Failed to verify menu items. Please try again." },
        { status: 500 },
      );
    }

    const menuRows = (latestMenuItems ?? []) as LatestMenuItem[];
    const sanitizedItems = items.map((cartItem) => {
      const menuItem = menuRows.find((item) => item.id === cartItem.id);
      const status =
        menuItem?.availability_status ??
        (menuItem?.is_available ? "available" : "hidden");
      const quantity = Math.max(1, Math.floor(Number(cartItem.quantity) || 1));

      return {
        ...cartItem,
        quantity,
        menuItem,
        status,
      };
    });

    const unavailableItems = sanitizedItems.filter(
      (item) => !item.menuItem || item.status !== "available",
    );

    if (unavailableItems.length > 0) {
      return NextResponse.json(
        {
          error: `Some items are no longer available: ${unavailableItems
            .map((item) => item.menuItem?.name ?? item.name)
            .join(", ")}`,
        },
        { status: 400 },
      );
    }

    // ── 3. Load checkout settings and recalculate totals server-side ───────
    const { data: settings } = await supabase
      .from("restaurant_settings")
      .select("currency, tax_percentage, service_fee_percentage")
      .single();

    const checkoutSettings = settings as RestaurantCheckoutSettings | null;
    const currency = (
      checkoutSettings?.currency ||
      menuRows[0]?.currency ||
      restaurantConfig.currency
    ).toUpperCase();
    const taxRate =
      (checkoutSettings?.tax_percentage ?? restaurantConfig.taxPercentage) /
      100;
    const serviceFeeRate =
      (checkoutSettings?.service_fee_percentage ??
        restaurantConfig.serviceFeePercentage) / 100;

    const orderItems = sanitizedItems.map((item) => ({
      menu_item_id: item.menuItem!.id,
      item_name: item.menuItem!.name,
      quantity: item.quantity,
      unit_price: Number(item.menuItem!.price),
      total_price: roundMoney(Number(item.menuItem!.price) * item.quantity),
      special_instructions: item.special_instructions?.trim() || null,
      image_url: item.menuItem!.image_url,
    }));

    const subtotal = roundMoney(
      orderItems.reduce((sum, item) => sum + item.total_price, 0),
    );
    const taxAmount = roundMoney(subtotal * taxRate);
    const serviceFee = roundMoney(subtotal * serviceFeeRate);

    let deliveryFee = 0;
    if (orderType === "delivery") {
      if (!customerDetails.country || !customerDetails.postcode) {
        return NextResponse.json(
          { error: "Please check your delivery postcode before checkout." },
          { status: 400 },
        );
      }

      const { data: zones, error: zonesError } = await supabase
        .from("delivery_zones")
        .select("*")
        .eq("is_active", true);

      if (zonesError) {
        console.error("Delivery zone validation error:", zonesError);
        return NextResponse.json(
          { error: "Failed to validate delivery area. Please try again." },
          { status: 500 },
        );
      }

      const deliveryCheck = checkDeliveryZone(
        customerDetails.country,
        customerDetails.postcode,
        (zones ?? []) as DeliveryZone[],
      );

      if (!deliveryCheck.isDeliverable) {
        return NextResponse.json(
          { error: deliveryCheck.message },
          { status: 400 },
        );
      }
      if (subtotal < deliveryCheck.minimumOrderAmount) {
        return NextResponse.json(
          {
            error: `Minimum delivery order for this area is ${currency} ${deliveryCheck.minimumOrderAmount.toFixed(2)}.`,
          },
          { status: 400 },
        );
      }

      deliveryFee = roundMoney(deliveryCheck.deliveryFee);
    }

    // ── 4. Validate promo code and recalculate discount ────────────────────
    let discountAmount = 0;
    const normalizedPromoCode = body.promoCode?.trim().toUpperCase();
    if (normalizedPromoCode) {
      const { data: promo, error: promoError } = await supabase
        .from("promo_codes")
        .select(
          "code, discount_type, discount_value, minimum_order_amount, expires_at",
        )
        .eq("code", normalizedPromoCode)
        .eq("is_active", true)
        .single();

      const promoRow = promo as PromoCodeRow | null;
      const isExpired = Boolean(
        promoRow?.expires_at && new Date(promoRow.expires_at) < new Date(),
      );

      if (promoError || !promoRow || isExpired) {
        return NextResponse.json(
          { error: "Promo code is invalid or expired." },
          { status: 400 },
        );
      }
      if (subtotal < (promoRow.minimum_order_amount ?? 0)) {
        return NextResponse.json(
          { error: "This order does not meet the promo code minimum spend." },
          { status: 400 },
        );
      }

      const rawDiscount =
        promoRow.discount_type === "percentage"
          ? subtotal * (promoRow.discount_value / 100)
          : promoRow.discount_value;
      discountAmount = roundMoney(Math.min(rawDiscount, subtotal));
    }

    const total = roundMoney(
      subtotal + taxAmount + serviceFee + deliveryFee - discountAmount,
    );

    // ── 5. Upsert customer record ──────────────────────────────────────────
    let customerId: string;
    const { data: existingCustomer } = await supabase
      .from("customers")
      .select("id")
      .eq("phone", customerDetails.phone.trim())
      .single();

    if (existingCustomer) {
      customerId = existingCustomer.id;
      await supabase
        .from("customers")
        .update({
          name: customerDetails.name.trim(),
          email: customerDetails.email?.trim() || null,
        })
        .eq("id", customerId);
    } else {
      const { data: newCustomer, error: customerError } = await supabase
        .from("customers")
        .insert({
          name: customerDetails.name.trim(),
          phone: customerDetails.phone.trim(),
          email: customerDetails.email?.trim() || null,
        })
        .select("id")
        .single();

      if (customerError || !newCustomer) {
        console.error("Customer insert error:", customerError);
        return NextResponse.json(
          { error: "Failed to create customer record" },
          { status: 500 },
        );
      }
      customerId = newCustomer.id;
    }

    // ── 6. Create pending order in Supabase ────────────────────────────────
    const orderNumber = generateOrderNumber("ORD");
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer_id: customerId,
        order_type: orderType,
        status: "new",
        payment_status: "pending",
        subtotal,
        tax_amount: taxAmount,
        service_fee: serviceFee,
        delivery_fee: deliveryFee,
        discount_amount: discountAmount,
        total_amount: total,
        currency,
        country:
          orderType === "delivery" ? customerDetails.country || null : null,
        address_line_1:
          orderType === "delivery"
            ? customerDetails.address_line_1 || null
            : null,
        address_line_2:
          orderType === "delivery"
            ? customerDetails.address_line_2 || null
            : null,
        city: orderType === "delivery" ? customerDetails.city || null : null,
        state: orderType === "delivery" ? customerDetails.state || null : null,
        postcode:
          orderType === "delivery" ? customerDetails.postcode || null : null,
        delivery_zone_id:
          orderType === "delivery" ? deliveryZoneId || null : null,
        notes: customerDetails.notes?.trim() || null,
      })
      .select("id")
      .single();

    if (orderError || !order) {
      console.error("Order insert error:", orderError);
      return NextResponse.json(
        { error: "Failed to create order" },
        { status: 500 },
      );
    }

    const { error: itemsError } = await supabase.from("order_items").insert(
      orderItems.map((item) => ({
        order_id: order.id,
        menu_item_id: item.menu_item_id,
        item_name: item.item_name,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.total_price,
        special_instructions: item.special_instructions,
      })),
    );

    if (itemsError) {
      console.error("Order items insert error:", itemsError);
    }

    // ── 7. Create Stripe Checkout session ─────────────────────────────────
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
      orderItems.map((item) => ({
        price_data: {
          currency: currency.toLowerCase(),
          product_data: {
            name: item.item_name,
            ...(isPublicStripeImageUrl(item.image_url)
              ? { images: [item.image_url!] }
              : {}),
          },
          unit_amount: toStripeAmount(item.unit_price),
        },
        quantity: item.quantity,
      }));

    if (taxAmount > 0) {
      lineItems.push({
        price_data: {
          currency: currency.toLowerCase(),
          product_data: { name: "Tax" },
          unit_amount: toStripeAmount(taxAmount),
        },
        quantity: 1,
      });
    }
    if (serviceFee > 0) {
      lineItems.push({
        price_data: {
          currency: currency.toLowerCase(),
          product_data: { name: "Service Fee" },
          unit_amount: toStripeAmount(serviceFee),
        },
        quantity: 1,
      });
    }
    if (deliveryFee > 0) {
      lineItems.push({
        price_data: {
          currency: currency.toLowerCase(),
          product_data: { name: "Delivery Fee" },
          unit_amount: toStripeAmount(deliveryFee),
        },
        quantity: 1,
      });
    }

    let discounts: { coupon: string }[] | undefined;
    if (discountAmount > 0) {
      const coupon = await stripe.coupons.create({
        duration: "once",
        amount_off: toStripeAmount(discountAmount),
        currency: currency.toLowerCase(),
        name: normalizedPromoCode
          ? `Promo ${normalizedPromoCode}`
          : `Order discount ${orderNumber}`,
      });
      discounts = [{ coupon: coupon.id }];
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types:
        currency.toLowerCase() === "myr" ? ["card", "fpx"] : ["card"],
      line_items: lineItems,
      discounts,
      customer_email: customerDetails.email?.trim() || undefined,
      metadata: {
        order_id: order.id,
        order_number: orderNumber,
        customer_id: customerId,
      },
      success_url: `${siteUrl}/order-success?session_id={CHECKOUT_SESSION_ID}&order_number=${orderNumber}`,
      cancel_url: `${siteUrl}/cart`,
    });

    await supabase
      .from("orders")
      .update({ stripe_checkout_session_id: session.id })
      .eq("id", order.id);

    return NextResponse.json({ url: session.url, orderNumber });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "Checkout failed. Please try again or contact the restaurant." },
      { status: 500 },
    );
  }
}
