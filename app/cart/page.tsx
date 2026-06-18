'use client';
// app/cart/page.tsx
// Shopping cart with order type selector, delivery checker, promo code, and checkout CTA.

import { restaurantConfig } from '@/config/restaurant';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartItem from '@/components/CartItem';
import DeliveryChecker from '@/components/DeliveryChecker';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/utils';
import { getSupabaseClient } from '@/lib/supabaseClient';
import {
  ShoppingCart, Tag, Loader2, ArrowRight, Utensils, Package, Truck, X,
  ChevronRight, AlertCircle,
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import type { OrderType } from '@/types/cart';

const ORDER_TYPES: { value: OrderType; label: string; icon: typeof Utensils; desc: string }[] = [
  { value: 'dine-in', label: 'Dine-in', icon: Utensils, desc: 'Eat at the restaurant' },
  { value: 'takeaway', label: 'Takeaway', icon: Package, desc: 'Pick up yourself' },
  { value: 'delivery', label: 'Delivery', icon: Truck, desc: 'Deliver to my door' },
];

export default function CartPage() {
  const router = useRouter();
  const supabase = getSupabaseClient();

  const items = useCartStore((s) => s.items);
  const orderType = useCartStore((s) => s.orderType);
  const setOrderType = useCartStore((s) => s.setOrderType);
  const deliveryInfo = useCartStore((s) => s.deliveryInfo);
  const appliedPromo = useCartStore((s) => s.appliedPromo);
  const setAppliedPromo = useCartStore((s) => s.setAppliedPromo);
  const currency = useCartStore((s) => s.currency);
  const customerDetails = useCartStore((s) => s.customerDetails);
  const setCustomerDetails = useCartStore((s) => s.setCustomerDetails);

  const getSubtotal = useCartStore((s) => s.getSubtotal);
  const getTaxAmount = useCartStore((s) => s.getTaxAmount);
  const getServiceFee = useCartStore((s) => s.getServiceFee);
  const getDeliveryFee = useCartStore((s) => s.getDeliveryFee);
  const getDiscountAmount = useCartStore((s) => s.getDiscountAmount);
  const getTotal = useCartStore((s) => s.getTotal);
  const setTaxRate = useCartStore((s) => s.setTaxRate);
  const setServiceFeeRate = useCartStore((s) => s.setServiceFeeRate);
  const setCurrency = useCartStore((s) => s.setCurrency);

  const [promoCode, setPromoCode] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // Customer form state
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Load restaurant settings (tax rate, service fee, currency)
  useEffect(() => {
    async function loadSettings() {
      const { data } = await supabase
        .from('restaurant_settings')
        .select('tax_percentage, service_fee_percentage, currency')
        .single();
      if (data) {
        setTaxRate(data.tax_percentage / 100);
        setServiceFeeRate(data.service_fee_percentage / 100);
        setCurrency(data.currency);
      }
    }
    loadSettings();
  }, [supabase, setTaxRate, setServiceFeeRate, setCurrency]);

  // Apply promo code
  const handlePromoApply = async () => {
    if (!promoCode.trim()) return;
    setPromoLoading(true);
    try {
      const { data, error } = await supabase
        .from('promo_codes')
        .select('*')
        .eq('code', promoCode.trim().toUpperCase())
        .eq('is_active', true)
        .single();

      if (error || !data) {
        toast.error('Invalid or expired promo code.');
        return;
      }
      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        toast.error('This promo code has expired.');
        return;
      }
      if (data.minimum_order_amount && getSubtotal() < data.minimum_order_amount) {
        toast.error(`Minimum order of ${formatPrice(data.minimum_order_amount, currency)} required.`);
        return;
      }

      const discountAmount =
        data.discount_type === 'percentage'
          ? getSubtotal() * (data.discount_value / 100)
          : data.discount_value;

      setAppliedPromo({
        code: data.code,
        discountType: data.discount_type,
        discountValue: data.discount_value,
        discountAmount,
      });
      toast.success(`Promo code applied — saving ${formatPrice(discountAmount, currency)}!`);
    } finally {
      setPromoLoading(false);
    }
  };

  // Validate customer form
  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!customerDetails.name.trim()) errors.name = 'Name is required';
    if (!customerDetails.phone.trim()) errors.phone = 'Phone is required';
    if (orderType === 'delivery') {
      if (!deliveryInfo?.isDeliverable) {
        errors.delivery = 'Please check delivery availability first';
      } else if (getSubtotal() < deliveryInfo.minimumOrderAmount) {
        errors.delivery = `Minimum delivery order for this area is ${formatPrice(deliveryInfo.minimumOrderAmount, currency)}`;
      }
      if (!customerDetails.address_line_1.trim()) errors.address_line_1 = 'Address is required';
      if (!customerDetails.city.trim()) errors.city = 'City is required';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Proceed to Stripe Checkout
  const handleCheckout = async () => {
    if (!validateForm()) {
      toast.error('Please fill in all required fields.');
      return;
    }

    setCheckoutLoading(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          orderType,
          customerDetails,
          subtotal: getSubtotal(),
          taxAmount: getTaxAmount(),
          serviceFee: getServiceFee(),
          deliveryFee: getDeliveryFee(),
          discountAmount: getDiscountAmount(),
          total: getTotal(),
          currency,
          deliveryZoneId: deliveryInfo?.zoneId,
          promoCode: appliedPromo?.code,
        }),
      });

      const data = await res.json();

      if (data.url) {
        window.location.href = data.url; // redirect to Stripe Checkout
      } else {
        toast.error(data.error ?? 'Checkout failed. Please try again.');
      }
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <>
        <Navbar />
        <main className="pt-16 min-h-screen flex items-center justify-center">
          <div className="text-center py-24 px-4">
            <div className="text-7xl mb-6">🛒</div>
            <h2 className="font-serif text-3xl text-charcoal mb-3">Your cart is empty</h2>
            <p className="text-charcoal-400 mb-8">Add some delicious dishes to get started.</p>
            <Link href="/menu" className="btn-jade">
              Browse Menu
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-cream-50">
        <div className="page-container py-10">
          <div className="mb-8">
            <h1 className="font-serif text-3xl text-charcoal mb-1">Your Cart</h1>
            <p className="text-charcoal-400 text-sm">{items.reduce((s, i) => s + i.quantity, 0)} items</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: items + form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Cart items */}
              <div className="space-y-3">
                {items.map((item) => (
                  <CartItem key={item.id} item={item} currency={currency} />
                ))}
              </div>

              {/* Order type */}
              <div className="card p-6">
                <h2 className="font-serif text-lg font-semibold text-charcoal mb-4">Order Type</h2>
                <div className="grid grid-cols-3 gap-3">
                  {ORDER_TYPES.map(({ value, label, icon: Icon, desc }) => (
                    <button
                      key={value}
                      onClick={() => setOrderType(value)}
                      className={`flex flex-col items-center gap-1.5 p-4 rounded-xl border-2 transition-all text-center ${
                        orderType === value
                          ? 'border-jade bg-jade-50 text-jade'
                          : 'border-cream-200 text-charcoal-500 hover:border-jade-light'
                      }`}
                    >
                      <Icon size={22} />
                      <span className="font-medium text-sm">{label}</span>
                      <span className="text-xs opacity-70">{desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Delivery checker */}
              {orderType === 'delivery' && (
                <div className="card p-6">
                  <h2 className="font-serif text-lg font-semibold text-charcoal mb-4">
                    Delivery Address Check
                  </h2>
                  <DeliveryChecker />
                  {formErrors.delivery && (
                    <p className="flex items-center gap-1.5 text-terra text-sm mt-3">
                      <AlertCircle size={14} /> {formErrors.delivery}
                    </p>
                  )}
                </div>
              )}

              {/* Customer details */}
              <div className="card p-6">
                <h2 className="font-serif text-lg font-semibold text-charcoal mb-4">Your Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Name *</label>
                    <input
                      value={customerDetails.name}
                      onChange={(e) => setCustomerDetails({ name: e.target.value })}
                      placeholder="Your full name"
                      className={`input ${formErrors.name ? 'border-terra' : ''}`}
                    />
                    {formErrors.name && <p className="text-terra text-xs mt-1">{formErrors.name}</p>}
                  </div>
                  <div>
                    <label className="label">Phone *</label>
                    <input
                      value={customerDetails.phone}
                      onChange={(e) => setCustomerDetails({ phone: e.target.value })}
                      placeholder={restaurantConfig.phone}
                      className={`input ${formErrors.phone ? 'border-terra' : ''}`}
                    />
                    {formErrors.phone && <p className="text-terra text-xs mt-1">{formErrors.phone}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">Email</label>
                    <input
                      type="email"
                      value={customerDetails.email}
                      onChange={(e) => setCustomerDetails({ email: e.target.value })}
                      placeholder="you@example.com"
                      className="input"
                    />
                  </div>

                  {/* Delivery address fields */}
                  {orderType === 'delivery' && deliveryInfo?.isDeliverable && (
                    <>
                      <div className="sm:col-span-2">
                        <label className="label">Address Line 1 *</label>
                        <input
                          value={customerDetails.address_line_1}
                          onChange={(e) => setCustomerDetails({ address_line_1: e.target.value })}
                          placeholder="Street address, unit number"
                          className={`input ${formErrors.address_line_1 ? 'border-terra' : ''}`}
                        />
                        {formErrors.address_line_1 && (
                          <p className="text-terra text-xs mt-1">{formErrors.address_line_1}</p>
                        )}
                      </div>
                      <div className="sm:col-span-2">
                        <label className="label">Address Line 2</label>
                        <input
                          value={customerDetails.address_line_2}
                          onChange={(e) => setCustomerDetails({ address_line_2: e.target.value })}
                          placeholder="Apartment, suite, floor (optional)"
                          className="input"
                        />
                      </div>
                      <div>
                        <label className="label">City *</label>
                        <input
                          value={customerDetails.city}
                          onChange={(e) => setCustomerDetails({ city: e.target.value })}
                          placeholder="City"
                          className={`input ${formErrors.city ? 'border-terra' : ''}`}
                        />
                        {formErrors.city && <p className="text-terra text-xs mt-1">{formErrors.city}</p>}
                      </div>
                      <div>
                        <label className="label">State</label>
                        <input
                          value={customerDetails.state}
                          onChange={(e) => setCustomerDetails({ state: e.target.value })}
                          placeholder="State / Province"
                          className="input"
                        />
                      </div>
                    </>
                  )}

                  <div className="sm:col-span-2">
                    <label className="label">Order Notes</label>
                    <textarea
                      value={customerDetails.notes}
                      onChange={(e) => setCustomerDetails({ notes: e.target.value })}
                      rows={2}
                      placeholder="Allergies, special requests, table preference…"
                      className="input resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right: order summary */}
            <div className="space-y-5 lg:sticky lg:top-20 self-start">
              {/* Promo code */}
              <div className="card p-5">
                <h3 className="font-serif font-semibold text-charcoal mb-3">Promo Code</h3>
                {appliedPromo ? (
                  <div className="flex items-center justify-between bg-jade-50 px-3 py-2 rounded-xl">
                    <div className="flex items-center gap-2 text-jade-dark text-sm font-medium">
                      <Tag size={14} />
                      {appliedPromo.code}
                    </div>
                    <button
                      onClick={() => setAppliedPromo(null)}
                      className="text-charcoal-400 hover:text-terra"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      onKeyDown={(e) => e.key === 'Enter' && handlePromoApply()}
                      placeholder="Enter code"
                      className="input text-sm flex-1"
                    />
                    <button
                      onClick={handlePromoApply}
                      disabled={promoLoading || !promoCode.trim()}
                      className="btn-jade px-4 text-sm"
                    >
                      {promoLoading ? <Loader2 size={14} className="animate-spin" /> : 'Apply'}
                    </button>
                  </div>
                )}
              </div>

              {/* Price breakdown */}
              <div className="card p-5">
                <h3 className="font-serif font-semibold text-charcoal mb-4">Order Summary</h3>

                <ul className="space-y-2 text-sm text-charcoal-500">
                  <li className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatPrice(getSubtotal(), currency)}</span>
                  </li>
                  {getTaxAmount() > 0 && (
                    <li className="flex justify-between">
                      <span>Tax</span>
                      <span>{formatPrice(getTaxAmount(), currency)}</span>
                    </li>
                  )}
                  {getServiceFee() > 0 && (
                    <li className="flex justify-between">
                      <span>Service Fee</span>
                      <span>{formatPrice(getServiceFee(), currency)}</span>
                    </li>
                  )}
                  {orderType === 'delivery' && getDeliveryFee() >= 0 && (
                    <li className="flex justify-between">
                      <span>Delivery Fee</span>
                      <span>
                        {deliveryInfo?.isDeliverable
                          ? formatPrice(getDeliveryFee(), currency)
                          : '—'}
                      </span>
                    </li>
                  )}
                  {getDiscountAmount() > 0 && (
                    <li className="flex justify-between text-jade">
                      <span>Discount ({appliedPromo?.code})</span>
                      <span>−{formatPrice(getDiscountAmount(), currency)}</span>
                    </li>
                  )}
                </ul>

                <div className="border-t border-cream-200 mt-4 pt-4 flex justify-between font-semibold text-charcoal">
                  <span className="font-serif text-lg">Total</span>
                  <span className="text-xl">{formatPrice(getTotal(), currency)}</span>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={
                    checkoutLoading ||
                    (orderType === 'delivery' && !deliveryInfo?.isDeliverable)
                  }
                  className="btn-primary w-full mt-5 text-base py-3.5"
                >
                  {checkoutLoading ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    <>
                      Proceed to Payment
                      <ChevronRight size={18} />
                    </>
                  )}
                </button>

                <p className="text-xs text-charcoal-400 text-center mt-3">
                  Secure checkout via Stripe. No account required.
                </p>
              </div>

              {/* Continue shopping */}
              <Link href="/menu" className="flex items-center justify-center gap-2 text-sm text-charcoal-400 hover:text-jade transition-colors">
                ← Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
