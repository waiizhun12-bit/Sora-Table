// lib/orderNotifications.ts
// Sends restaurant-owner notifications for newly paid orders.
// Email uses the Resend HTTP API so the project does not need an extra mail package.

import { restaurantConfig, restaurantOpeningHoursText } from '@/config/restaurant';
import { formatPrice } from '@/lib/utils';
import type { Order, OrderItem, Customer, RestaurantSettings } from '@/types/database';

type SupabaseServiceClient = ReturnType<
  typeof import('@/lib/supabaseServer').createServiceRoleClient
>;

type OrderForNotification = Order & {
  order_notification_email_sent_at?: string | null;
  customers?: Customer | null;
  order_items?: OrderItem[] | null;
};

type RestaurantNotificationSettings = Pick<
  RestaurantSettings,
  'restaurant_name' | 'phone' | 'email' | 'whatsapp_number' | 'address' | 'opening_hours'
>;

type EmailPayload = {
  from: string;
  to: string[];
  subject: string;
  html: string;
  text: string;
  reply_to?: string;
};

type NotificationResult = {
  sent: boolean;
  skipped?: boolean;
  reason?: string;
  error?: unknown;
};

function getNotificationEmail(settings: RestaurantNotificationSettings | null) {
  return (
    process.env.ORDER_NOTIFICATION_EMAIL?.trim() ||
    process.env.RESTAURANT_NOTIFICATION_EMAIL?.trim() ||
    settings?.email?.trim() ||
    restaurantConfig.email
  );
}

function getSenderEmail(settings: RestaurantNotificationSettings | null) {
  return (
    process.env.ORDER_NOTIFICATION_FROM_EMAIL?.trim() ||
    process.env.EMAIL_FROM?.trim() ||
    `Orders <onboarding@resend.dev>`
  );
}

function formatOrderType(type: Order['order_type']) {
  return type
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('-');
}

function formatStatus(value: string) {
  return value
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function formatAddress(order: OrderForNotification) {
  const addressParts = [
    order.address_line_1,
    order.address_line_2,
    order.city,
    order.state,
    order.postcode,
    order.country,
  ].filter(Boolean);

  return addressParts.length > 0 ? addressParts.join(', ') : 'Not required';
}

function estimateReadyTime(order: OrderForNotification) {
  if (order.order_type === 'delivery') return '45-60 minutes';
  if (order.order_type === 'takeaway') return '20-30 minutes';
  return '15-25 minutes';
}

function getOrderRows(order: OrderForNotification) {
  return (order.order_items ?? [])
    .map((item) => {
      const instructions = item.special_instructions
        ? `\n   Notes: ${item.special_instructions}`
        : '';
      return `${item.quantity}x ${item.item_name} — ${formatPrice(
        Number(item.total_price),
        order.currency,
      )}${instructions}`;
    })
    .join('\n');
}

function escapeHtml(value: string | number | null | undefined) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function buildOrderNotificationEmail(
  order: OrderForNotification,
  settings: RestaurantNotificationSettings | null,
): Omit<EmailPayload, 'from' | 'to' | 'reply_to'> {
  const restaurantName = settings?.restaurant_name || restaurantConfig.name;
  const customer = order.customers;
  const orderItems = order.order_items ?? [];
  const adminOrderUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/admin/orders/${order.id}`;
  const subject = `New order ${order.order_number} — ${formatPrice(Number(order.total_amount), order.currency)}`;

  const text = [
    `New order for ${restaurantName}`,
    '',
    `Order number: ${order.order_number}`,
    `Order type: ${formatOrderType(order.order_type)}`,
    `Payment status: ${formatStatus(order.payment_status)}`,
    `Order status: ${formatStatus(order.status)}`,
    `Estimated time: ${estimateReadyTime(order)}`,
    '',
    'Customer',
    `Name: ${customer?.name ?? 'Unknown customer'}`,
    `Phone: ${customer?.phone ?? '-'}`,
    `Email: ${customer?.email ?? '-'}`,
    '',
    order.order_type === 'delivery' ? `Delivery address: ${formatAddress(order)}` : '',
    order.notes ? `Order notes: ${order.notes}` : '',
    '',
    'Items',
    getOrderRows(order) || 'No items found',
    '',
    `Subtotal: ${formatPrice(Number(order.subtotal), order.currency)}`,
    `Tax: ${formatPrice(Number(order.tax_amount), order.currency)}`,
    `Service fee: ${formatPrice(Number(order.service_fee), order.currency)}`,
    `Delivery fee: ${formatPrice(Number(order.delivery_fee), order.currency)}`,
    `Discount: -${formatPrice(Number(order.discount_amount), order.currency)}`,
    `Total: ${formatPrice(Number(order.total_amount), order.currency)}`,
    '',
    `View in admin: ${adminOrderUrl}`,
  ]
    .filter(Boolean)
    .join('\n');

  const itemRows = orderItems
    .map(
      (item) => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #eee;vertical-align:top;">
            <strong>${escapeHtml(item.quantity)}x ${escapeHtml(item.item_name)}</strong>
            ${
              item.special_instructions
                ? `<br><span style="color:#9a3412;font-size:13px;">Notes: ${escapeHtml(item.special_instructions)}</span>`
                : ''
            }
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right;vertical-align:top;">
            ${escapeHtml(formatPrice(Number(item.total_price), order.currency))}
          </td>
        </tr>
      `,
    )
    .join('');

  const html = `
    <div style="font-family:Arial,sans-serif;background:#f7f3ea;padding:24px;color:#1f2933;">
      <div style="max-width:680px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #e8dfcf;">
        <div style="background:#0f766e;color:#fff;padding:22px 24px;">
          <p style="margin:0 0 6px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;">New paid order</p>
          <h1 style="margin:0;font-size:26px;">${escapeHtml(order.order_number)}</h1>
          <p style="margin:8px 0 0;font-size:18px;">${escapeHtml(formatPrice(Number(order.total_amount), order.currency))}</p>
        </div>

        <div style="padding:24px;">
          <h2 style="margin:0 0 12px;font-size:18px;">Order details</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:5px 0;color:#6b7280;">Order type</td><td style="padding:5px 0;text-align:right;font-weight:600;">${escapeHtml(formatOrderType(order.order_type))}</td></tr>
            <tr><td style="padding:5px 0;color:#6b7280;">Payment</td><td style="padding:5px 0;text-align:right;font-weight:600;">${escapeHtml(formatStatus(order.payment_status))}</td></tr>
            <tr><td style="padding:5px 0;color:#6b7280;">Status</td><td style="padding:5px 0;text-align:right;font-weight:600;">${escapeHtml(formatStatus(order.status))}</td></tr>
            <tr><td style="padding:5px 0;color:#6b7280;">Estimated time</td><td style="padding:5px 0;text-align:right;font-weight:600;">${escapeHtml(estimateReadyTime(order))}</td></tr>
          </table>

          <h2 style="margin:24px 0 12px;font-size:18px;">Customer</h2>
          <p style="margin:0;line-height:1.6;">
            <strong>${escapeHtml(customer?.name ?? 'Unknown customer')}</strong><br>
            Phone: ${escapeHtml(customer?.phone ?? '-')}<br>
            Email: ${escapeHtml(customer?.email ?? '-')}
          </p>

          ${
            order.order_type === 'delivery'
              ? `<h2 style="margin:24px 0 12px;font-size:18px;">Delivery address</h2><p style="margin:0;line-height:1.6;">${escapeHtml(formatAddress(order))}</p>`
              : ''
          }

          ${
            order.notes
              ? `<h2 style="margin:24px 0 12px;font-size:18px;">Order notes</h2><p style="margin:0;line-height:1.6;color:#9a3412;">${escapeHtml(order.notes)}</p>`
              : ''
          }

          <h2 style="margin:24px 0 12px;font-size:18px;">Items</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            ${itemRows || '<tr><td>No items found.</td></tr>'}
          </table>

          <h2 style="margin:24px 0 12px;font-size:18px;">Total</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:5px 0;color:#6b7280;">Subtotal</td><td style="padding:5px 0;text-align:right;">${escapeHtml(formatPrice(Number(order.subtotal), order.currency))}</td></tr>
            <tr><td style="padding:5px 0;color:#6b7280;">Tax</td><td style="padding:5px 0;text-align:right;">${escapeHtml(formatPrice(Number(order.tax_amount), order.currency))}</td></tr>
            <tr><td style="padding:5px 0;color:#6b7280;">Service fee</td><td style="padding:5px 0;text-align:right;">${escapeHtml(formatPrice(Number(order.service_fee), order.currency))}</td></tr>
            <tr><td style="padding:5px 0;color:#6b7280;">Delivery fee</td><td style="padding:5px 0;text-align:right;">${escapeHtml(formatPrice(Number(order.delivery_fee), order.currency))}</td></tr>
            <tr><td style="padding:5px 0;color:#6b7280;">Discount</td><td style="padding:5px 0;text-align:right;">-${escapeHtml(formatPrice(Number(order.discount_amount), order.currency))}</td></tr>
            <tr><td style="padding:12px 0 0;font-size:18px;font-weight:700;">Total</td><td style="padding:12px 0 0;text-align:right;font-size:18px;font-weight:700;">${escapeHtml(formatPrice(Number(order.total_amount), order.currency))}</td></tr>
          </table>

          <div style="margin-top:28px;padding:16px;border-radius:12px;background:#f7f3ea;">
            <p style="margin:0 0 8px;font-weight:700;">${escapeHtml(restaurantName)}</p>
            <p style="margin:0;line-height:1.6;font-size:13px;color:#4b5563;">
              Phone: ${escapeHtml(settings?.phone || restaurantConfig.phone)}<br>
              Email: ${escapeHtml(settings?.email || restaurantConfig.email)}<br>
              WhatsApp: ${escapeHtml(settings?.whatsapp_number || restaurantConfig.whatsapp)}<br>
              Address: ${escapeHtml(settings?.address || restaurantConfig.address)}<br>
              Opening hours:<br>${escapeHtml(settings?.opening_hours || restaurantOpeningHoursText).replace(/\n/g, '<br>')}
            </p>
          </div>

          <p style="margin:24px 0 0;">
            <a href="${escapeHtml(adminOrderUrl)}" style="display:inline-block;background:#0f766e;color:#fff;text-decoration:none;padding:12px 18px;border-radius:999px;font-weight:700;">Open order in admin</a>
          </p>
        </div>
      </div>
    </div>
  `;

  return { subject, html, text };
}

async function getOrderWithNotificationColumn(
  supabase: SupabaseServiceClient,
  orderId: string,
) {
  return supabase
    .from('orders')
    .select(
      `
        *,
        order_notification_email_sent_at,
        customers (*),
        order_items (*)
      `,
    )
    .eq('id', orderId)
    .single();
}

async function getOrderWithoutNotificationColumn(
  supabase: SupabaseServiceClient,
  orderId: string,
) {
  return supabase
    .from('orders')
    .select(
      `
        *,
        customers (*),
        order_items (*)
      `,
    )
    .eq('id', orderId)
    .single();
}

async function getRestaurantSettings(supabase: SupabaseServiceClient) {
  const { data } = await supabase
    .from('restaurant_settings')
    .select('restaurant_name, phone, email, whatsapp_number, address, opening_hours')
    .single();

  return data as RestaurantNotificationSettings | null;
}

async function markOrderEmailNotificationSent(
  supabase: SupabaseServiceClient,
  orderId: string,
) {
  const sentAt = new Date().toISOString();

  const { error } = await supabase
    .from('orders')
    .update({ order_notification_email_sent_at: sentAt })
    .eq('id', orderId)
    .is('order_notification_email_sent_at', null);

  if (error) {
    console.warn('Unable to mark order email notification as sent:', error.message);
  }
}

export async function sendNewOrderEmailNotification(
  supabase: SupabaseServiceClient,
  orderId: string,
): Promise<NotificationResult> {
  try {
    const resendApiKey = process.env.RESEND_API_KEY?.trim();

    if (!resendApiKey) {
      return {
        sent: false,
        skipped: true,
        reason: 'Missing RESEND_API_KEY. Order email notification was skipped.',
      };
    }

    let notificationColumnExists = true;
    let { data: order, error: orderError } = await getOrderWithNotificationColumn(
      supabase,
      orderId,
    );

    if (orderError && /order_notification_email_sent_at/i.test(orderError.message)) {
      notificationColumnExists = false;
      const fallbackResult = await getOrderWithoutNotificationColumn(supabase, orderId);
      order = fallbackResult.data;
      orderError = fallbackResult.error;
    }

    if (orderError || !order) {
      return {
        sent: false,
        skipped: false,
        reason: 'Order could not be loaded for email notification.',
        error: orderError,
      };
    }

    const orderForEmail = order as OrderForNotification;

    if (orderForEmail.order_notification_email_sent_at) {
      return {
        sent: false,
        skipped: true,
        reason: 'Order email notification already sent.',
      };
    }

    const settings = await getRestaurantSettings(supabase);
    const to = getNotificationEmail(settings);
    const from = getSenderEmail(settings);
    const email = buildOrderNotificationEmail(orderForEmail, settings);
    const customerEmail = orderForEmail.customers?.email?.trim();

    const payload: EmailPayload = {
      from,
      to: [to],
      subject: email.subject,
      html: email.html,
      text: email.text,
      ...(customerEmail ? { reply_to: customerEmail } : {}),
    };

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const details = await response.text();
      return {
        sent: false,
        skipped: false,
        reason: `Email provider returned ${response.status}.`,
        error: details,
      };
    }

    if (notificationColumnExists) {
      await markOrderEmailNotificationSent(supabase, orderId);
    }

    return { sent: true };
  } catch (error) {
    return {
      sent: false,
      skipped: false,
      reason: 'Unexpected order email notification error.',
      error,
    };
  }
}
