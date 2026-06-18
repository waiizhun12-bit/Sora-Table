// types/cart.ts
// Cart state types used by Zustand store

export type CartItem = {
  id: string;           // menu_item id
  name: string;
  price: number;
  quantity: number;
  image_url: string | null;
  special_instructions: string;
};

export type OrderType = 'dine-in' | 'takeaway' | 'delivery';

export type CustomerDetails = {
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

export type AppliedPromo = {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  discountAmount: number;
};

export type DeliveryInfo = {
  isDeliverable: boolean;
  areaName: string;
  deliveryFee: number;
  minimumOrderAmount: number;
  estimatedDeliveryMinutes: number;
  message: string;
  zoneId?: string;
};
