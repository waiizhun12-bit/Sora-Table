"use client";
// components/DeliveryChecker.tsx
// Postcode/ZIP code delivery availability checker.
// Calls /api/delivery/check and shows the result.

import { useState } from "react";
import {
  MapPin,
  CheckCircle2,
  XCircle,
  Loader2,
  Clock,
  Truck,
} from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { formatPrice } from "@/lib/utils";
import type { DeliveryInfo } from "@/types/cart";

const COUNTRY_OPTIONS = [
  { value: "MY", label: "Malaysia (MY)" },
  { value: "US", label: "United States (US)" },
];

export default function DeliveryChecker() {
  const setDeliveryInfo = useCartStore((s) => s.setDeliveryInfo);
  const setCustomerDetails = useCartStore((s) => s.setCustomerDetails);
  const customerDetails = useCartStore((s) => s.customerDetails);
  const currency = useCartStore((s) => s.currency);

  const [country, setCountry] = useState(customerDetails.country || "MY");
  const [postcode, setPostcode] = useState(customerDetails.postcode || "");
  const [result, setResult] = useState<DeliveryInfo | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCheck = async () => {
    if (!country || !postcode.trim()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/delivery/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country, postcode: postcode.trim() }),
      });
      const data: DeliveryInfo = await res.json();
      setResult(data);

      if (data.isDeliverable) {
        // Save delivery info and address details to cart store.
        setDeliveryInfo(data);
        setCustomerDetails({ country, postcode: postcode.trim() });
      } else {
        setDeliveryInfo(null);
        setCustomerDetails({ postcode: postcode.trim() });
      }
    } catch {
      setResult({
        isDeliverable: false,
        areaName: "",
        deliveryFee: 0,
        minimumOrderAmount: 0,
        estimatedDeliveryMinutes: 0,
        message: "Unable to check delivery zone. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {/* Country selector */}
        <select
          value={country}
          onChange={(e) => {
            setCountry(e.target.value);
            setResult(null);
            setDeliveryInfo(null);
            setCustomerDetails({ country: e.target.value, postcode: "" });
            setPostcode("");
          }}
          className="input max-w-[160px] text-sm"
        >
          {COUNTRY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Postcode input */}
        <div className="flex-1 relative">
          <MapPin
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400"
          />
          <input
            type="text"
            value={postcode}
            onChange={(e) => {
              setPostcode(e.target.value);
              setResult(null);
              setDeliveryInfo(null);
              setCustomerDetails({ postcode: e.target.value });
            }}
            onKeyDown={(e) => e.key === "Enter" && handleCheck()}
            placeholder={country === "MY" ? "e.g. 50450" : "e.g. 10001"}
            className="input pl-9 text-sm"
          />
        </div>

        {/* Check button */}
        <button
          onClick={handleCheck}
          disabled={loading || !postcode.trim()}
          className="btn-jade shrink-0 text-sm px-4"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : "Check"}
        </button>
      </div>

      {/* Result */}
      {result && (
        <div
          className={`p-4 rounded-xl flex items-start gap-3 text-sm ${
            result.isDeliverable
              ? "bg-jade-50 border border-jade-100"
              : "bg-terra-50 border border-terra-100"
          }`}
        >
          {result.isDeliverable ? (
            <CheckCircle2 size={18} className="text-jade shrink-0 mt-0.5" />
          ) : (
            <XCircle size={18} className="text-terra shrink-0 mt-0.5" />
          )}

          <div className="flex-1">
            <p
              className={
                result.isDeliverable ? "text-jade-dark" : "text-terra-dark"
              }
            >
              {result.message}
            </p>

            {result.isDeliverable && (
              <div className="flex flex-wrap gap-4 mt-2 text-charcoal-500 text-xs">
                <span className="flex items-center gap-1">
                  <Truck size={13} />
                  Delivery fee: {formatPrice(result.deliveryFee, currency)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={13} />~{result.estimatedDeliveryMinutes} min
                </span>
                {result.minimumOrderAmount > 0 && (
                  <span>
                    Min. order:{" "}
                    {formatPrice(result.minimumOrderAmount, currency)}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
