// lib/delivery.ts
// Delivery zone checking utility
// Checks whether a given country + postcode is in a supported delivery zone

import type { DeliveryZone } from "@/types/database";
import type { DeliveryInfo } from "@/types/cart";

export const demoDeliveryZones: DeliveryZone[] = [
  {
    id: "demo-kl-city-centre",
    country: "MY",
    area_name: "Kuala Lumpur City Centre",
    postcode_rule_type: "range",
    postcode_value: "",
    postcode_start: "50000",
    postcode_end: "59999",
    delivery_fee: 5,
    minimum_order_amount: 30,
    estimated_delivery_minutes: 30,
    is_active: true,
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
  },
  {
    id: "demo-petaling-jaya",
    country: "MY",
    area_name: "Petaling Jaya",
    postcode_rule_type: "range",
    postcode_value: "",
    postcode_start: "46000",
    postcode_end: "46999",
    delivery_fee: 6,
    minimum_order_amount: 30,
    estimated_delivery_minutes: 35,
    is_active: true,
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
  },
];

// ─── Postcode matching logic ─────────────────────────────────────────────────

/**
 * Check if a postcode matches a delivery zone rule.
 * Supports three rule types:
 *  - 'exact'  : postcode must exactly equal postcode_value
 *  - 'prefix' : postcode must start with postcode_value
 *  - 'range'  : postcode must be between postcode_start and postcode_end (lexicographic)
 */
function matchesZone(postcode: string, zone: DeliveryZone): boolean {
  const normalized = postcode.trim().toUpperCase();

  switch (zone.postcode_rule_type) {
    case "exact":
      return normalized === zone.postcode_value.toUpperCase();

    case "prefix":
      return normalized.startsWith(zone.postcode_value.toUpperCase());

    case "range":
      if (!zone.postcode_start || !zone.postcode_end) return false;
      // Numeric range check — works for both ZIP codes and Malaysian postcodes
      const code = parseInt(normalized, 10);
      const start = parseInt(zone.postcode_start, 10);
      const end = parseInt(zone.postcode_end, 10);
      if (!isNaN(code) && !isNaN(start) && !isNaN(end)) {
        return code >= start && code <= end;
      }
      // Fallback: lexicographic comparison for non-numeric postcodes
      return (
        normalized >= zone.postcode_start.toUpperCase() &&
        normalized <= zone.postcode_end.toUpperCase()
      );

    default:
      return false;
  }
}

// ─── Main checker function ───────────────────────────────────────────────────

/**
 * Check whether a country + postcode combination is in a supported delivery zone.
 *
 * @param country  - Country code or name (e.g. 'MY' or 'Malaysia')
 * @param postcode - Postcode / ZIP code entered by the customer
 * @param zones    - Active delivery zones fetched from Supabase
 * @returns DeliveryInfo object with availability, fee, and message
 */
export function checkDeliveryZone(
  country: string,
  postcode: string,
  zones: DeliveryZone[],
): DeliveryInfo {
  if (!country || !postcode) {
    return {
      isDeliverable: false,
      areaName: "",
      deliveryFee: 0,
      minimumOrderAmount: 0,
      estimatedDeliveryMinutes: 0,
      message: "Please enter your country and postcode.",
    };
  }

  // Normalize inputs
  const normalizedCountry = country.trim().toUpperCase();
  const normalizedPostcode = postcode.trim();

  // Filter active zones that match the country
  const countryZones = zones.filter((z) => {
    const zoneCountry = z.country.trim().toUpperCase();
    // Accept both country code (MY, US) and full name (Malaysia, United States)
    return (
      zoneCountry === normalizedCountry ||
      (normalizedCountry === "MY" && zoneCountry === "MALAYSIA") ||
      (normalizedCountry === "MALAYSIA" && zoneCountry === "MY") ||
      (normalizedCountry === "US" &&
        (zoneCountry === "UNITED STATES" || zoneCountry === "USA")) ||
      (normalizedCountry === "UNITED STATES" &&
        (zoneCountry === "US" || zoneCountry === "USA"))
    );
  });

  // Find a matching zone
  const matched = countryZones.find((z) => matchesZone(normalizedPostcode, z));

  if (!matched) {
    return {
      isDeliverable: false,
      areaName: "",
      deliveryFee: 0,
      minimumOrderAmount: 0,
      estimatedDeliveryMinutes: 0,
      message: `Sorry, we don't deliver to ${postcode} yet. You can choose Takeaway instead.`,
    };
  }

  // Build success message
  const currency = getCurrencyForCountry(normalizedCountry);
  const minOrderText =
    matched.minimum_order_amount > 0
      ? ` Minimum order is ${currency}${matched.minimum_order_amount.toFixed(2)}.`
      : "";

  return {
    isDeliverable: true,
    areaName: matched.area_name,
    deliveryFee: matched.delivery_fee,
    minimumOrderAmount: matched.minimum_order_amount,
    estimatedDeliveryMinutes: matched.estimated_delivery_minutes,
    message: `Great news — we deliver to ${matched.area_name} (${postcode}).${minOrderText}`,
    zoneId: matched.id,
  };
}

// ─── Helper ──────────────────────────────────────────────────────────────────

function getCurrencyForCountry(country: string): string {
  const map: Record<string, string> = {
    MY: "RM",
    MALAYSIA: "RM",
    US: "$",
    USA: "$",
    "UNITED STATES": "$",
  };
  return map[country] ?? "";
}
