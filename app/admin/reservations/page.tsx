"use client";
// app/admin/reservations/page.tsx

import { useCallback, useEffect, useState } from "react";
import AdminHeader from "@/components/AdminHeader";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { formatDate, formatTime, titleCase, getStatusColor } from "@/lib/utils";
import type { Reservation } from "@/types/database";
import toast from "react-hot-toast";
import { RefreshCw } from "lucide-react";

const STATUSES = ["new", "confirmed", "seated", "completed", "cancelled"];

export default function AdminReservationsPage() {
  const supabase = getSupabaseClient();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");

  const fetchReservations = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("reservations")
      .select("*, customers(name, phone, email)")
      .order("date", { ascending: false })
      .order("time", { ascending: true });
    setReservations(data ?? []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  async function updateStatus(id: string, status: string) {
    const { error } = await supabase
      .from("reservations")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (!error) {
      setReservations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: status as any } : r)),
      );
      toast.success("Reservation updated");
    }
  }

  const filtered =
    filterStatus === "all"
      ? reservations
      : reservations.filter((r) => r.status === filterStatus);

  const occasionLabels: Record<string, string> = {
    birthday: "🎂 Birthday",
    anniversary: "💑 Anniversary",
    business: "💼 Business",
    casual: "😊 Casual",
    family: "👨‍👩‍👧 Family",
  };

  const seatingLabels: Record<string, string> = {
    indoor: "🏠 Indoor",
    outdoor: "🌿 Outdoor",
    no_preference: "— No Pref",
  };

  return (
    <div>
      <AdminHeader
        title="Reservations"
        subtitle="View and manage all table bookings"
      />

      <div className="p-6">
        <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
          <div className="flex gap-2 flex-wrap">
            {["all", ...STATUSES].map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filterStatus === s
                    ? "bg-charcoal text-white"
                    : "bg-white text-charcoal-500 border border-cream-200 hover:border-charcoal-300"
                }`}
              >
                {s === "all" ? "All" : titleCase(s)}
              </button>
            ))}
          </div>
          <button
            onClick={fetchReservations}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-charcoal-500 border border-cream-200 rounded-lg bg-white"
          >
            <RefreshCw size={13} /> Refresh
          </button>
        </div>

        <div className="card overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-charcoal-400">
              Loading reservations…
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-charcoal-400">
              No reservations found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full admin-table">
                <thead className="bg-cream-50">
                  <tr>
                    <th className="text-left">Ref #</th>
                    <th className="text-left">Guest</th>
                    <th className="text-left">Date</th>
                    <th className="text-left">Time</th>
                    <th className="text-left">Pax</th>
                    <th className="text-left">Occasion</th>
                    <th className="text-left">Seating</th>
                    <th className="text-left">Notes</th>
                    <th className="text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100">
                  {filtered.map((res) => (
                    <tr key={res.id}>
                      <td className="font-mono text-xs font-semibold text-jade">
                        {res.reservation_number}
                      </td>
                      <td>
                        <p className="font-medium text-sm">
                          {res.customers?.name}
                        </p>
                        <p className="text-charcoal-400 text-xs">
                          {res.customers?.phone}
                        </p>
                      </td>
                      <td className="text-sm">
                        {formatDate(res.date).split(",")[0] +
                          "," +
                          formatDate(res.date).split(",").slice(1).join(",")}
                      </td>
                      <td className="text-sm">{formatTime(res.time)}</td>
                      <td className="text-sm font-medium">{res.pax}</td>
                      <td className="text-xs">
                        {res.occasion
                          ? (occasionLabels[res.occasion] ?? res.occasion)
                          : "—"}
                      </td>
                      <td className="text-xs">
                        {res.seating_preference
                          ? (seatingLabels[res.seating_preference] ??
                            res.seating_preference)
                          : "—"}
                      </td>
                      <td className="text-xs text-charcoal-400 max-w-[150px] truncate">
                        {res.notes ?? "—"}
                      </td>
                      <td>
                        <select
                          value={res.status}
                          onChange={(e) => updateStatus(res.id, e.target.value)}
                          className="text-xs border border-cream-200 rounded-lg px-2 py-1 bg-white"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {titleCase(s)}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
