// app/api/stripe/webhook/route.ts
// Stripe webhook handler — receives payment events from Stripe and updates order status.
//
// HOW TO SET UP WEBHOOKS:
// 1. For local development, install Stripe CLI and run:
//    stripe listen --forward-to localhost:3000/api/stripe/webhook
//    Copy the webhook secret (whsec_...) to STRIPE_WEBHOOK_SECRET in .env.local
//
// 2. For production, add a webhook in the Stripe Dashboard:
//    Dashboard → Developers → Webhooks → Add endpoint
//    URL: https://yourdomain.com/api/stripe/webhook
//    Events: checkout.session.completed, payment_intent.payment_failed

import { NextRequest, NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { createServiceRoleClient } from '@/lib/supabaseServer';
import type Stripe from 'stripe';
import { sendNewOrderEmailNotification } from '@/lib/orderNotifications';

// Next.js App Router requires reading the raw body for webhook signature verification
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  // ── STRIPE_WEBHOOK_SECRET ──────────────────────────────────────────────────
  // Get from: stripe listen --print-secret (local dev)
  //       or: Stripe Dashboard → Webhooks → your endpoint → Signing secret
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error('Missing STRIPE_WEBHOOK_SECRET');
    return NextResponse.json(
      { error: 'Webhook secret not configured' },
      { status: 500 }
    );
  }

  if (!signature) {
    return NextResponse.json(
      { error: 'Missing stripe-signature header' },
      { status: 400 }
    );
  }

  let event: Stripe.Event;
  const stripe = getStripe();

  // ── Verify Stripe signature ────────────────────────────────────────────────
  // This ensures the request genuinely came from Stripe.
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 400 }
    );
  }

  const supabase = createServiceRoleClient();

  // ── Handle events ──────────────────────────────────────────────────────────
  switch (event.type) {
    // ── Payment succeeded ────────────────────────────────────────────────────
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;

      if (session.payment_status === 'paid') {
        const orderId = session.metadata?.order_id;
        if (!orderId) {
          console.error('No order_id in session metadata');
          break;
        }

        // Update order payment status to 'paid'
        const { error } = await supabase
          .from('orders')
          .update({
            payment_status: 'paid',
            status: 'new', // Order is confirmed, kitchen hasn't started yet
            updated_at: new Date().toISOString(),
          })
          .eq('id', orderId);

        if (error) {
          console.error('Failed to update order payment status:', error);
        } else {
          console.log(`✅ Order ${session.metadata?.order_number} paid successfully`);

          const notificationResult = await sendNewOrderEmailNotification(
            supabase,
            orderId,
          );

          if (!notificationResult.sent) {
            console.warn(
              'Order email notification not sent:',
              notificationResult.reason,
              notificationResult.error ?? '',
            );
          }
        }
      }
      break;
    }

    // ── Payment failed ───────────────────────────────────────────────────────
    case 'payment_intent.payment_failed': {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;

      // Find the order by Stripe session ID if available
      const { data: order } = await supabase
        .from('orders')
        .select('id')
        .eq('stripe_checkout_session_id', paymentIntent.id)
        .single();

      if (order) {
        await supabase
          .from('orders')
          .update({
            payment_status: 'failed',
            updated_at: new Date().toISOString(),
          })
          .eq('id', order.id);
      }
      break;
    }

    // ── Refund processed ─────────────────────────────────────────────────────
    case 'charge.refunded': {
      const charge = event.data.object as Stripe.Charge;
      const sessionId = charge.payment_intent as string;

      const { data: order } = await supabase
        .from('orders')
        .select('id')
        .eq('stripe_checkout_session_id', sessionId)
        .single();

      if (order) {
        await supabase
          .from('orders')
          .update({
            payment_status: 'refunded',
            status: 'cancelled',
            updated_at: new Date().toISOString(),
          })
          .eq('id', order.id);
      }
      break;
    }

    default:
      // Unhandled event type — not an error
      console.log(`Unhandled Stripe event type: ${event.type}`);
  }

  return NextResponse.json({ received: true });
}
