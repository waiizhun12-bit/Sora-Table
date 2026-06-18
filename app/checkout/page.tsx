// app/checkout/page.tsx
// Checkout is handled directly from the cart page via the /api/checkout route handler.
// This page simply redirects users back to /cart if they land here directly.

import { redirect } from 'next/navigation';

export default function CheckoutPage() {
  redirect('/cart');
}
