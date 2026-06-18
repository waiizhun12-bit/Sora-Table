// types/database.ts
// TypeScript types that mirror the Supabase Postgres schema

export type Profile = {
  id: string;
  role: string;
  created_at: string;
};

export type MenuCategory = {
  id: string;
  name: string;
  slug: string;
  display_order: number;
  created_at: string;
};

export type MenuItemAvailability = 'available' | 'sold_out' | 'hidden';

export type MenuItem = {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  image_url: string | null;
  is_available: boolean;
  availability_status: MenuItemAvailability;
  is_popular: boolean;
  is_chefs_pick: boolean;
  badges: string[] | null;
  spicy_level: number;
  created_at: string;
  updated_at: string;
  // Joined field from menu_categories
  menu_categories?: MenuCategory;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  created_at: string;
};

export type DeliveryZone = {
  id: string;
  country: string;
  area_name: string;
  postcode_rule_type: 'exact' | 'prefix' | 'range';
  postcode_value: string;
  postcode_start: string | null;
  postcode_end: string | null;
  delivery_fee: number;
  minimum_order_amount: number;
  estimated_delivery_minutes: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Order = {
  id: string;
  order_number: string;
  customer_id: string;
  order_type: 'dine-in' | 'takeaway' | 'delivery';
  status: OrderStatus;
  payment_status: PaymentStatus;
  stripe_checkout_session_id: string | null;
  order_notification_email_sent_at: string | null;
  subtotal: number;
  tax_amount: number;
  service_fee: number;
  delivery_fee: number;
  discount_amount: number;
  total_amount: number;
  currency: string;
  country: string | null;
  address_line_1: string | null;
  address_line_2: string | null;
  city: string | null;
  state: string | null;
  postcode: string | null;
  delivery_zone_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  customers?: Customer;
  order_items?: OrderItem[];
};

export type OrderStatus =
  | 'new'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type OrderItem = {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  item_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  special_instructions: string | null;
  created_at: string;
};

export type Reservation = {
  id: string;
  reservation_number: string;
  customer_id: string;
  date: string;
  time: string;
  pax: number;
  notes: string | null;
  occasion: string | null;
  seating_preference: string | null;
  status: ReservationStatus;
  created_at: string;
  updated_at: string;
  // Joined fields
  customers?: Customer;
};

export type ReservationStatus =
  | 'new'
  | 'confirmed'
  | 'seated'
  | 'completed'
  | 'cancelled';

export type ContactMessage = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  message: string;
  status: string;
  created_at: string;
};

export type RestaurantSettings = {
  id: string;
  restaurant_name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  whatsapp_number: string | null;
  opening_hours: string | null;
  logo_url: string | null;
  gallery_image_urls: string[] | null;
  currency: string;
  tax_percentage: number;
  service_fee_percentage: number;
  default_delivery_fee: number;
  minimum_delivery_amount: number;
  announcement_message: string | null;
  created_at: string;
  updated_at: string;
};

export type PromoCode = {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  minimum_order_amount: number;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
};
