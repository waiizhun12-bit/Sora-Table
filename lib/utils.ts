// lib/utils.ts
// Shared utility functions

/**
 * Format a price as currency string.
 * e.g. formatPrice(12.5, 'USD') → '$12.50'
 */
export function formatPrice(amount: number, currency = 'USD'): string {
  const formatter = new Intl.NumberFormat(
    currency === 'MYR' ? 'ms-MY' : 'en-US',
    {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }
  );
  return formatter.format(amount);
}

/**
 * Generate a random order/reservation reference number.
 * e.g. 'ORD-20240115-A3F9'
 */
export function generateOrderNumber(prefix = 'ORD'): string {
  const date = new Date();
  const datePart = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `${prefix}-${datePart}-${random}`;
}

/**
 * Truncate text to a given length with ellipsis.
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '…';
}

/**
 * Format a date string to a readable format.
 * e.g. '2024-06-15' → 'Saturday, 15 June 2024'
 */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Format a time string.
 * e.g. '19:30:00' → '7:30 PM'
 */
export function formatTime(timeString: string): string {
  const [hours, minutes] = timeString.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Format a timestamp to relative time.
 * e.g. '2 hours ago'
 */
export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

/**
 * Capitalize first letter of each word.
 */
export function titleCase(str: string): string {
  return str
    .split(/[\s_-]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Get status badge color classes.
 */
export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    new: 'bg-blue-100 text-blue-700',
    preparing: 'bg-amber-100 text-amber-700',
    ready: 'bg-jade-100 text-jade-700',
    out_for_delivery: 'bg-purple-100 text-purple-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
    confirmed: 'bg-jade-100 text-jade-700',
    seated: 'bg-purple-100 text-purple-700',
    paid: 'bg-green-100 text-green-700',
    pending: 'bg-amber-100 text-amber-700',
    failed: 'bg-red-100 text-red-700',
    refunded: 'bg-gray-100 text-gray-700',
  };
  return map[status] ?? 'bg-gray-100 text-gray-700';
}

/**
 * Clamp a number between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Check if a string is a valid email address.
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Slugify a string.
 * e.g. 'Small Plates' → 'small-plates'
 */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Spicy level label helper.
 */
export function getSpicyLabel(level: number): string {
  const labels = ['', '🌶️ Mild', '🌶️🌶️ Medium', '🌶️🌶️🌶️ Hot', '🌶️🌶️🌶️🌶️ Extra Hot'];
  return labels[level] ?? '';
}
