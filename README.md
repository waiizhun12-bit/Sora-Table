# 🍱 Sora Table

**Modern Asian Fusion Restaurant Website** — online ordering, delivery, table reservation, and admin dashboard.

Built with **Next.js 14 · TypeScript · Tailwind CSS · Supabase · Stripe · Zustand**

---

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Quick Start](#quick-start)
5. [Environment Variables](#environment-variables)
6. [Supabase Setup](#supabase-setup)
7. [Stripe Setup](#stripe-setup)
8. [Running Locally](#running-locally)
9. [Admin Access](#admin-access)
10. [Testing Payments](#testing-payments)
11. [Deploying to Vercel](#deploying-to-vercel)
12. [Customisation Guide](#customisation-guide)

---

## Features

**Customer-facing**
- Browse full menu with search, category filter, and sort
- Add to cart with item notes and quantity controls
- Dine-in / Takeaway / Delivery order types
- Postcode/ZIP code delivery zone checker
- Guest checkout — no account needed
- Stripe Checkout with card, Apple Pay, Google Pay, and FPX (Malaysia)
- Email notification to restaurant owner after paid orders
- Promo code support
- Table reservation form
- Contact form and WhatsApp button
- Order success and reservation success pages

**Admin dashboard** (`/admin`)
- Dashboard with today's key stats
- Orders with status management
- Reservations with status management
- Full menu CRUD (add / edit / delete / toggle availability)
- Delivery zone management
- Restaurant settings (name, fees, currency, opening hours)
- Printable order receipts and detailed order pages

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Payment | Stripe Checkout |
| Cart State | Zustand (localStorage persisted) |
| Forms | React Hook Form + Zod |
| Icons | lucide-react |
| Toasts | react-hot-toast |
| Hosting | Vercel |

---

## Project Structure

```
sora-table/
├── app/
│   ├── page.tsx                    # Home page
│   ├── menu/page.tsx               # Menu with search & filter
│   ├── cart/page.tsx               # Cart & order details
│   ├── order-success/page.tsx      # Post-payment confirmation
│   ├── reservation/page.tsx        # Table booking form
│   ├── reservation/success/page.tsx
│   ├── about/page.tsx
│   ├── contact/page.tsx
│   ├── admin/
│   │   ├── layout.tsx              # Auth guard + sidebar
│   │   ├── login/page.tsx
│   │   ├── page.tsx                # Dashboard
│   │   ├── orders/page.tsx
│   │   ├── reservations/page.tsx
│   │   ├── menu/page.tsx
│   │   ├── delivery-zones/page.tsx
│   │   └── settings/page.tsx
│   └── api/
│       ├── checkout/route.ts       # Stripe session creator
│       ├── stripe/webhook/route.ts # Stripe webhook handler
│       └── delivery/check/route.ts # Postcode checker
├── components/                     # Reusable UI components
├── lib/                            # Supabase, Stripe, utilities
├── store/cartStore.ts              # Zustand cart state
├── types/                          # TypeScript types
└── supabase/
    ├── schema.sql                  # Database tables + RLS
    └── seed.sql                    # Sample data
```

---

## Quick Start

### 1. Clone and install

```bash
git clone https://github.com/yourname/sora-table.git
cd sora-table
npm install
```

### 2. Copy the env file

```bash
cp .env.example .env.local
```

Fill in all values — see [Environment Variables](#environment-variables) below.

### 3. Set up Supabase — see [Supabase Setup](#supabase-setup)

### 4. Set up Stripe — see [Stripe Setup](#stripe-setup)

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Environment Variables

Edit `.env.local`:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key   # server-side only

# Stripe
STRIPE_SECRET_KEY=sk_test_...                      # server-side only
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...                    # server-side only

# Site
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Order email notifications via Resend
RESEND_API_KEY=re_...
ORDER_NOTIFICATION_EMAIL=owner@example.com
ORDER_NOTIFICATION_FROM_EMAIL="Sora Table Orders <orders@yourdomain.com>"
```

> ⚠️ **Never commit `.env.local` to version control.**

### Order email notifications

Order emails are sent from the Stripe webhook after `checkout.session.completed` confirms payment. This prevents the restaurant from receiving emails for unpaid or abandoned checkout sessions.

1. Create a Resend account and API key.
2. Add `RESEND_API_KEY` to `.env.local`.
3. Set `ORDER_NOTIFICATION_EMAIL` to the restaurant owner or operations inbox.
4. Set `ORDER_NOTIFICATION_FROM_EMAIL` to a verified sender domain in production.

If `RESEND_API_KEY` is missing, orders still work; the webhook logs that the email notification was skipped. Later channels such as WhatsApp, Telegram, or SMS can reuse the same order notification flow.

---

## Supabase Setup

### Step 1 — Create a project

1. Go to [https://supabase.com](https://supabase.com) and sign in.
2. Click **New Project**. Choose a name, password, and region.
3. Wait for the project to initialise (~1–2 minutes).

### Step 2 — Get your API keys

Go to **Project Settings → API**:
- Copy `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- Copy `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Copy `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

### Step 3 — Run the schema

1. Open **SQL Editor** in the Supabase dashboard.
2. Click **New Query**.
3. Paste the contents of `supabase/schema.sql`.
4. Click **Run**.

This creates all 11 tables and enables Row Level Security policies.

### Step 4 — Seed the database

1. Open **SQL Editor → New Query**.
2. Paste the contents of `supabase/seed.sql`.
3. Click **Run**.

This inserts:
- 9 menu categories
- 40+ menu items
- 8 delivery zones (4 Malaysia + 4 US)
- 3 promo codes
- Default restaurant settings

---

## Stripe Setup

### Step 1 — Create a Stripe account

Go to [https://dashboard.stripe.com](https://dashboard.stripe.com) and sign up.

### Step 2 — Get test API keys

Go to **Developers → API keys**:
- Copy **Publishable key** (starts with `pk_test_`) → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- Copy **Secret key** (starts with `sk_test_`) → `STRIPE_SECRET_KEY`

### Step 3 — Enable payment methods

1. Go to **Settings → Payment methods**.
2. Enable **Cards** (Visa, Mastercard) — enabled by default.
3. For **Apple Pay / Google Pay**: enabled automatically via Stripe Checkout when the customer's browser/device supports it.
4. For **FPX** (Malaysian online banking):
   - FPX requires a live Stripe account with MYR currency support.
   - In `app/api/checkout/route.ts`, change:
     ```ts
     payment_method_types: ['card'],
     ```
     to:
     ```ts
     payment_method_types: ['card', 'fpx'],
     ```
   - Enable FPX in your Stripe Dashboard under Payment Methods.

### Step 4 — Set up webhook (local development)

Install the [Stripe CLI](https://stripe.com/docs/stripe-cli):

```bash
# macOS
brew install stripe/stripe-cli/stripe

# Windows / Linux — download from https://stripe.com/docs/stripe-cli
```

Log in:

```bash
stripe login
```

Forward webhooks to your local server:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Copy the **webhook signing secret** (starts with `whsec_`) → `STRIPE_WEBHOOK_SECRET`

### Step 5 — Webhook for production

1. Go to **Developers → Webhooks → Add endpoint**.
2. URL: `https://yourdomain.com/api/stripe/webhook`
3. Events to listen for:
   - `checkout.session.completed`
   - `payment_intent.payment_failed`
   - `charge.refunded`
4. Copy the **Signing secret** → `STRIPE_WEBHOOK_SECRET` in Vercel environment variables.

> **Note:** Stripe charges transaction fees on live payments (typically 2.9% + $0.30 per transaction for US, varies by region). This is a Stripe fee, not part of this project.

---

## Running Locally

```bash
npm run dev          # start dev server at http://localhost:3000
npm run build        # production build
npm run start        # serve production build
npm run lint         # ESLint check
```

Keep the Stripe CLI running in a separate terminal:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

---

## Admin Access

The admin dashboard lives at `/admin`. Only authenticated Supabase users can access it.

### Create an admin user

**Option A — Supabase Dashboard (recommended for first user)**

1. Go to **Authentication → Users → Invite user**.
2. Enter the admin email address.
3. The user receives an email with a magic link to set their password.

**Option B — Supabase SQL Editor**

```sql
-- First create the auth user via the dashboard, then verify:
select * from auth.users where email = 'admin@yourdomain.com';
select * from profiles where id = '<user-id>';
```

The `profiles` table row is created automatically via a trigger when a new auth user signs up.

### Log in

Go to `/admin/login` and enter the admin email and password.

---

## Testing Payments

Use these Stripe test card numbers (any future expiry and any CVC):

| Card | Number |
|---|---|
| Visa (success) | `4242 4242 4242 4242` |
| Visa (declined) | `4000 0000 0000 0002` |
| 3D Secure | `4000 0027 6000 3184` |
| Mastercard | `5555 5555 5555 4444` |

**Test FPX (Malaysia):**
FPX test mode is available when your Stripe account currency is MYR. Select any bank in the FPX checkout — all test transactions succeed.

**Test Apple Pay / Google Pay:**
These appear automatically in Stripe Checkout on supported devices/browsers in test mode.

---

## Deploying to Vercel

### Step 1 — Push to GitHub

```bash
git add .
git commit -m "initial commit"
git push origin main
```

### Step 2 — Import on Vercel

1. Go to [https://vercel.com](https://vercel.com) and click **Add New Project**.
2. Import your GitHub repository.
3. Framework preset: **Next.js** (auto-detected).

### Step 3 — Add environment variables

In the Vercel project settings under **Environment Variables**, add all variables from `.env.example`:

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
STRIPE_SECRET_KEY
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
STRIPE_WEBHOOK_SECRET
NEXT_PUBLIC_SITE_URL        ← set to your Vercel URL, e.g. https://sora-table.vercel.app
```

### Step 4 — Deploy

Click **Deploy**. Your site will be live in 1–2 minutes.

### Step 5 — Update Stripe webhook

After deployment, update your Stripe webhook endpoint URL to your Vercel domain (see [Stripe Setup Step 5](#step-5--webhook-for-production)).

---

## Customisation Guide

### Change the restaurant name

1. Update `restaurant_name` in the `restaurant_settings` table via the Admin → Settings page.
2. Update the metadata in `app/layout.tsx`.
3. Update the WhatsApp number in `components/WhatsAppButton.tsx`.

### Change the menu

Use **Admin → Menu** to add, edit, delete, upload menu item images, and mark items as Available, Sold out, or Hidden.
Use **Admin → Categories** to add, edit, delete, and reorder menu categories.
Use **Admin → Settings** to upload the website logo and gallery images.

### Change prices and currency

1. Update `currency` in **Admin → Settings**.
2. Update item prices in **Admin → Menu**.
3. For Stripe, ensure the currency in your Stripe account matches.

### Change delivery zones

Use **Admin → Delivery Zones** to add, edit, or remove zones. The postcode checker supports:
- **Range**: numeric start and end (e.g. 50000–59999)
- **Prefix**: any postcode starting with the prefix (e.g. "SW1")
- **Exact**: exact postcode match

### Change fees

Update `tax_percentage` and `service_fee_percentage` in **Admin → Settings**.

### Change address, phone, opening hours

Update via **Admin → Settings** or edit the seed data in `supabase/seed.sql`.

### Add Google Maps

In `app/contact/page.tsx`, replace the placeholder `<div>` with:

```jsx
<iframe
  src="https://www.google.com/maps/embed?pb=YOUR_EMBED_URL"
  width="100%"
  height="256"
  style={{ border: 0 }}
  allowFullScreen
  loading="lazy"
  referrerPolicy="no-referrer-when-downgrade"
/>
```

Get the embed URL from Google Maps → Share → Embed a map.

### Add a real payment gateway (alternative to Stripe for Malaysia)

The checkout API route (`app/api/checkout/route.ts`) is designed to be extended. To add another payment gateway:

1. Create a new API route, e.g. `app/api/checkout/billplz/route.ts`.
2. Follow that gateway's SDK documentation.
3. Store the order in Supabase first (same pattern as the Stripe route).
4. Return a redirect URL to the payment page.
5. Create a corresponding webhook handler to update `payment_status` on success.

### Change fonts

Fonts are imported via Google Fonts in `app/globals.css`. Replace the `@import` URL with your chosen fonts and update the CSS variables `--font-playfair` and `--font-dm-sans`.

---

## Notes on Security

- `SUPABASE_SERVICE_ROLE_KEY` and `STRIPE_SECRET_KEY` are only used in `app/api/` route handlers. They are never sent to the browser.
- Row Level Security (RLS) is enabled on all tables. Public users can read available menu items and active delivery zones, and can create orders, reservations, and contact messages. Only authenticated admin users can manage all data.
- The admin layout checks Supabase Auth session on every page load and redirects unauthenticated users to `/admin/login`.

---

## License

MIT — free to use and customise for personal and commercial projects.

---

*Built with ❤️ and bold Asian flavors.*
