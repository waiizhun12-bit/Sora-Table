"use client";
// app/admin/delivery-zones/page.tsx

import { useCallback, useEffect, useState } from "react";
import AdminHeader from "@/components/AdminHeader";
import { getSupabaseClient } from "@/lib/supabaseClient";
import type { DeliveryZone } from "@/types/database";
import {
  Plus,
  Pencil,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

type ZoneForm = {
  country: string;
  area_name: string;
  postcode_rule_type: "exact" | "prefix" | "range";
  postcode_value: string;
  postcode_start: string;
  postcode_end: string;
  delivery_fee: string;
  minimum_order_amount: string;
  estimated_delivery_minutes: string;
  is_active: boolean;
};

const EMPTY_FORM: ZoneForm = {
  country: "MY",
  area_name: "",
  postcode_rule_type: "range",
  postcode_value: "",
  postcode_start: "",
  postcode_end: "",
  delivery_fee: "0",
  minimum_order_amount: "0",
  estimated_delivery_minutes: "45",
  is_active: true,
};

export default function AdminDeliveryZonesPage() {
  const supabase = getSupabaseClient();
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ZoneForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchZones = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("delivery_zones")
      .select("*")
      .order("country")
      .order("area_name");
    setZones(data ?? []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchZones();
  }, [fetchZones]);

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  function openEdit(zone: DeliveryZone) {
    setEditingId(zone.id);
    setForm({
      country: zone.country,
      area_name: zone.area_name,
      postcode_rule_type: zone.postcode_rule_type,
      postcode_value: zone.postcode_value,
      postcode_start: zone.postcode_start ?? "",
      postcode_end: zone.postcode_end ?? "",
      delivery_fee: String(zone.delivery_fee),
      minimum_order_amount: String(zone.minimum_order_amount),
      estimated_delivery_minutes: String(zone.estimated_delivery_minutes),
      is_active: zone.is_active,
    });
    setShowForm(true);
  }

  async function handleSave() {
    if (!form.area_name.trim() || !form.country.trim()) {
      toast.error("Country and area name are required.");
      return;
    }
    setSaving(true);

    const payload = {
      country: form.country.trim().toUpperCase(),
      area_name: form.area_name.trim(),
      postcode_rule_type: form.postcode_rule_type,
      postcode_value: form.postcode_value.trim(),
      postcode_start: form.postcode_start.trim() || null,
      postcode_end: form.postcode_end.trim() || null,
      delivery_fee: parseFloat(form.delivery_fee) || 0,
      minimum_order_amount: parseFloat(form.minimum_order_amount) || 0,
      estimated_delivery_minutes:
        parseInt(form.estimated_delivery_minutes) || 45,
      is_active: form.is_active,
      updated_at: new Date().toISOString(),
    };

    if (editingId) {
      const { error } = await supabase
        .from("delivery_zones")
        .update(payload)
        .eq("id", editingId);
      if (!error) {
        toast.success("Zone updated");
        fetchZones();
        setShowForm(false);
      } else toast.error("Failed to update zone");
    } else {
      const { error } = await supabase.from("delivery_zones").insert(payload);
      if (!error) {
        toast.success("Zone added");
        fetchZones();
        setShowForm(false);
      } else toast.error("Failed to add zone");
    }
    setSaving(false);
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete "${name}"?`)) return;
    const { error } = await supabase
      .from("delivery_zones")
      .delete()
      .eq("id", id);
    if (!error) {
      toast.success("Zone deleted");
      fetchZones();
    }
  }

  async function toggleActive(id: string, current: boolean) {
    await supabase
      .from("delivery_zones")
      .update({ is_active: !current })
      .eq("id", id);
    setZones((prev) =>
      prev.map((z) => (z.id === id ? { ...z, is_active: !current } : z)),
    );
    toast.success(!current ? "Zone activated" : "Zone deactivated");
  }

  return (
    <div>
      <AdminHeader
        title="Delivery Zones"
        subtitle="Manage postcode-based delivery areas"
      />
      <div className="p-6">
        <div className="flex justify-end mb-5">
          <button onClick={openAdd} className="btn-jade text-sm px-4">
            <Plus size={15} /> Add Zone
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="card p-6 mb-6 animate-fade-in">
            <h3 className="font-serif font-semibold text-charcoal mb-4">
              {editingId ? "Edit Delivery Zone" : "Add Delivery Zone"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="label">Country Code *</label>
                <input
                  value={form.country}
                  onChange={(e) =>
                    setForm({ ...form, country: e.target.value })
                  }
                  className="input"
                  placeholder="MY or US"
                  maxLength={5}
                />
              </div>
              <div>
                <label className="label">Area Name *</label>
                <input
                  value={form.area_name}
                  onChange={(e) =>
                    setForm({ ...form, area_name: e.target.value })
                  }
                  className="input"
                  placeholder="Kuala Lumpur"
                />
              </div>
              <div>
                <label className="label">Rule Type</label>
                <select
                  value={form.postcode_rule_type}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      postcode_rule_type: e.target.value as any,
                    })
                  }
                  className="input"
                >
                  <option value="range">Range</option>
                  <option value="prefix">Prefix</option>
                  <option value="exact">Exact Match</option>
                </select>
              </div>

              {form.postcode_rule_type === "range" ? (
                <>
                  <div>
                    <label className="label">Postcode Start</label>
                    <input
                      value={form.postcode_start}
                      onChange={(e) =>
                        setForm({ ...form, postcode_start: e.target.value })
                      }
                      className="input"
                      placeholder="50000"
                    />
                  </div>
                  <div>
                    <label className="label">Postcode End</label>
                    <input
                      value={form.postcode_end}
                      onChange={(e) =>
                        setForm({ ...form, postcode_end: e.target.value })
                      }
                      className="input"
                      placeholder="59999"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="label">
                    {form.postcode_rule_type === "prefix"
                      ? "Prefix"
                      : "Exact Postcode"}
                  </label>
                  <input
                    value={form.postcode_value}
                    onChange={(e) =>
                      setForm({ ...form, postcode_value: e.target.value })
                    }
                    className="input"
                    placeholder={
                      form.postcode_rule_type === "prefix" ? "500" : "50480"
                    }
                  />
                </div>
              )}

              <div>
                <label className="label">Delivery Fee</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.delivery_fee}
                  onChange={(e) =>
                    setForm({ ...form, delivery_fee: e.target.value })
                  }
                  className="input"
                />
              </div>
              <div>
                <label className="label">Min. Order Amount</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.minimum_order_amount}
                  onChange={(e) =>
                    setForm({ ...form, minimum_order_amount: e.target.value })
                  }
                  className="input"
                />
              </div>
              <div>
                <label className="label">Est. Delivery (minutes)</label>
                <input
                  type="number"
                  value={form.estimated_delivery_minutes}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      estimated_delivery_minutes: e.target.value,
                    })
                  }
                  className="input"
                />
              </div>
              <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-1 pt-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      setForm({ ...form, is_active: e.target.checked })
                    }
                    className="w-4 h-4 accent-jade"
                  />
                  <span className="text-sm font-medium">Active</span>
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-5">
              <button
                onClick={handleSave}
                disabled={saving}
                className="btn-jade text-sm"
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : null}
                {saving ? "Saving…" : editingId ? "Save Changes" : "Add Zone"}
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="btn-ghost text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Zones table */}
        <div className="card overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-charcoal-400">
              Loading zones…
            </div>
          ) : zones.length === 0 ? (
            <div className="p-8 text-center text-charcoal-400">
              No delivery zones configured.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full admin-table">
                <thead className="bg-cream-50">
                  <tr>
                    <th className="text-left">Country</th>
                    <th className="text-left">Area</th>
                    <th className="text-left">Rule Type</th>
                    <th className="text-left">Postcode Range</th>
                    <th className="text-right">Fee</th>
                    <th className="text-right">Min. Order</th>
                    <th className="text-right">Est. (min)</th>
                    <th className="text-center">Active</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100">
                  {zones.map((zone) => (
                    <tr key={zone.id}>
                      <td>
                        <span className="font-mono font-bold text-charcoal">
                          {zone.country}
                        </span>
                      </td>
                      <td className="font-medium text-sm">{zone.area_name}</td>
                      <td>
                        <span className="badge badge-gray text-[10px]">
                          {zone.postcode_rule_type}
                        </span>
                      </td>
                      <td className="text-sm text-charcoal-500 font-mono">
                        {zone.postcode_rule_type === "range"
                          ? `${zone.postcode_start} – ${zone.postcode_end}`
                          : zone.postcode_value}
                      </td>
                      <td className="text-right text-sm font-medium">
                        {zone.delivery_fee}
                      </td>
                      <td className="text-right text-sm">
                        {zone.minimum_order_amount}
                      </td>
                      <td className="text-right text-sm">
                        {zone.estimated_delivery_minutes}
                      </td>
                      <td className="text-center">
                        <button
                          onClick={() => toggleActive(zone.id, zone.is_active)}
                          className={
                            zone.is_active ? "text-jade" : "text-charcoal-400"
                          }
                        >
                          {zone.is_active ? (
                            <ToggleRight size={22} />
                          ) : (
                            <ToggleLeft size={22} />
                          )}
                        </button>
                      </td>
                      <td>
                        <div className="flex gap-1">
                          <button
                            onClick={() => openEdit(zone)}
                            className="p-1.5 rounded text-charcoal-400 hover:text-jade hover:bg-jade-50"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() =>
                              handleDelete(zone.id, zone.area_name)
                            }
                            className="p-1.5 rounded text-charcoal-400 hover:text-terra hover:bg-terra-50"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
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
