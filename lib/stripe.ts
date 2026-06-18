// lib/stripe.ts
// Stripe server-side client helpers.
// IMPORTANT: Only import this in server-side code (API routes, Server Components).
// The STRIPE_SECRET_KEY must NEVER be sent to the browser.

import Stripe from "stripe";

let stripeClient: Stripe | null = null;

export function hasStripeServerEnv() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

// Get from: https://dashboard.stripe.com -> Developers -> API keys
// Add to: .env.local as STRIPE_SECRET_KEY=sk_test_...
// Use sk_test_ for development, sk_live_ for production.
export function getStripe() {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new Error("Missing STRIPE_SECRET_KEY environment variable");
  }

  if (!stripeClient) {
    stripeClient = new Stripe(secretKey, {
      apiVersion: "2024-04-10",
      typescript: true,
    });
  }

  return stripeClient;
}

// ── Currency helpers ───────────────────────────────────────────────────────

/**
 * Convert a decimal price to Stripe's integer format (cents/smallest unit).
 * Stripe requires amounts in the smallest currency unit.
 * e.g. $12.99 -> 1299   MYR 45.00 -> 4500
 */
export function toStripeAmount(amount: number): number {
  return Math.round(amount * 100);
}

/**
 * Convert Stripe integer back to decimal.
 */
export function fromStripeAmount(amount: number): number {
  return amount / 100;
}
