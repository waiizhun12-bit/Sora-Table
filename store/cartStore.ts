// store/cartStore.ts
// Zustand cart store with localStorage persistence
// This manages all cart state globally across the app

import { create } from "zustand";
import { restaurantConfig } from "@/config/restaurant";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  CartItem,
  OrderType,
  CustomerDetails,
  AppliedPromo,
  DeliveryInfo,
} from "@/types/cart";

// ─── State shape ────────────────────────────────────────────────────────────

interface CartState {
  items: CartItem[];
  orderType: OrderType;
  customerDetails: CustomerDetails;
  deliveryInfo: DeliveryInfo | null;
  appliedPromo: AppliedPromo | null;
  taxRate: number; // e.g. 0.06 = 6%
  serviceFeeRate: number; // e.g. 0.05 = 5%
  currency: string;

  // ── Actions ──
  addItem: (item: Omit<CartItem, "quantity" | "special_instructions">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  updateInstructions: (id: string, instructions: string) => void;
  clearCart: () => void;
  setOrderType: (type: OrderType) => void;
  setCustomerDetails: (details: Partial<CustomerDetails>) => void;
  setDeliveryInfo: (info: DeliveryInfo | null) => void;
  setAppliedPromo: (promo: AppliedPromo | null) => void;
  setTaxRate: (rate: number) => void;
  setServiceFeeRate: (rate: number) => void;
  setCurrency: (currency: string) => void;

  // ── Computed getters ──
  getSubtotal: () => number;
  getTaxAmount: () => number;
  getServiceFee: () => number;
  getDeliveryFee: () => number;
  getDiscountAmount: () => number;
  getTotal: () => number;
  getItemCount: () => number;
}

// ─── Default customer details ────────────────────────────────────────────────

const defaultCustomerDetails: CustomerDetails = {
  name: "",
  phone: "",
  email: "",
  country: "",
  address_line_1: "",
  address_line_2: "",
  city: "",
  state: "",
  postcode: "",
  notes: "",
};

// ─── Store ──────────────────────────────────────────────────────────────────

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      orderType: "dine-in",
      customerDetails: defaultCustomerDetails,
      deliveryInfo: null,
      appliedPromo: null,
      taxRate: restaurantConfig.taxPercentage / 100,
      serviceFeeRate: restaurantConfig.serviceFeePercentage / 100,
      currency: restaurantConfig.currency,

      // ── Add item or increment quantity if already in cart ──
      addItem: (item) => {
        set((state) => {
          const existing = state.items.find((i) => i.id === item.id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              { ...item, quantity: 1, special_instructions: "" },
            ],
          };
        });
      },

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        })),

      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }
        set((state) => ({
          items: state.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
        }));
      },

      updateInstructions: (id, instructions) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id ? { ...i, special_instructions: instructions } : i,
          ),
        })),

      clearCart: () =>
        set({
          items: [],
          appliedPromo: null,
          deliveryInfo: null,
          customerDetails: defaultCustomerDetails,
        }),

      setOrderType: (type) =>
        set((state) => ({
          orderType: type,
          deliveryInfo: null,
          customerDetails:
            type === "delivery"
              ? state.customerDetails
              : {
                  ...state.customerDetails,
                  country: "",
                  address_line_1: "",
                  address_line_2: "",
                  city: "",
                  state: "",
                  postcode: "",
                },
        })),

      setCustomerDetails: (details) =>
        set((state) => ({
          customerDetails: { ...state.customerDetails, ...details },
        })),

      setDeliveryInfo: (info) => set({ deliveryInfo: info }),

      setAppliedPromo: (promo) => set({ appliedPromo: promo }),

      setTaxRate: (rate) => set({ taxRate: rate }),

      setServiceFeeRate: (rate) => set({ serviceFeeRate: rate }),

      setCurrency: (currency) => set({ currency }),

      // ── Computed values ──────────────────────────────────────────────────

      getSubtotal: () => {
        const { items } = get();
        return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      },

      getTaxAmount: () => {
        const { getSubtotal, taxRate } = get();
        return getSubtotal() * taxRate;
      },

      getServiceFee: () => {
        const { getSubtotal, serviceFeeRate } = get();
        return getSubtotal() * serviceFeeRate;
      },

      getDeliveryFee: () => {
        const { orderType, deliveryInfo } = get();
        if (orderType !== "delivery" || !deliveryInfo) return 0;
        return deliveryInfo.deliveryFee;
      },

      getDiscountAmount: () => {
        const { appliedPromo, getSubtotal } = get();
        if (!appliedPromo) return 0;
        const subtotal = getSubtotal();
        const rawDiscount =
          appliedPromo.discountType === "percentage"
            ? subtotal * (appliedPromo.discountValue / 100)
            : appliedPromo.discountValue;
        // Never allow a promo discount to exceed the food subtotal.
        return Math.min(rawDiscount, subtotal);
      },

      getTotal: () => {
        const {
          getSubtotal,
          getTaxAmount,
          getServiceFee,
          getDeliveryFee,
          getDiscountAmount,
        } = get();
        return (
          getSubtotal() +
          getTaxAmount() +
          getServiceFee() +
          getDeliveryFee() -
          getDiscountAmount()
        );
      },

      getItemCount: () => {
        const { items } = get();
        return items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name: "sora-table-cart", // localStorage key
      storage: createJSONStorage(() => localStorage),
      // Only persist items and settings, not computed state
      partialize: (state) => ({
        items: state.items,
        orderType: state.orderType,
        customerDetails: state.customerDetails,
        deliveryInfo: state.deliveryInfo,
        appliedPromo: state.appliedPromo,
        currency: state.currency,
        taxRate: state.taxRate,
        serviceFeeRate: state.serviceFeeRate,
      }),
    },
  ),
);
