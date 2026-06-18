'use client';
// app/admin/menu/page.tsx
// CRUD management for menu items.

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import AdminHeader from '@/components/AdminHeader';
import { getSupabaseClient } from '@/lib/supabaseClient';
import type { MenuItem, MenuCategory, MenuItemAvailability } from '@/types/database';
import { formatPrice } from '@/lib/utils';
import { restaurantConfig } from '@/config/restaurant';
import AdminImageUpload from '@/components/AdminImageUpload';
import { STORAGE_BUCKETS } from '@/lib/storage';
import { Plus, Pencil, Trash2, Loader2, Star, ChefHat, Flame, Tags } from 'lucide-react';
import toast from 'react-hot-toast';

type MenuItemWithCategory = MenuItem & {
  menu_categories?: Pick<MenuCategory, 'name'> | null;
};

type ItemForm = {
  name: string;
  description: string;
  price: string;
  category_id: string;
  image_url: string;
  availability_status: MenuItemAvailability;
  is_popular: boolean;
  is_chefs_pick: boolean;
  spicy_level: number;
  badges: string;
};

const EMPTY_FORM: ItemForm = {
  name: '',
  description: '',
  price: '',
  category_id: '',
  image_url: '',
  availability_status: 'available',
  is_popular: false,
  is_chefs_pick: false,
  spicy_level: 0,
  badges: '',
};

const AVAILABILITY_OPTIONS: Array<{
  value: MenuItemAvailability;
  label: string;
  description: string;
  badgeClass: string;
  activeClass: string;
}> = [
  {
    value: 'available',
    label: 'Available',
    description: 'Visible and orderable',
    badgeClass: 'bg-green-100 text-green-700',
    activeClass: 'bg-green-600 text-white border-green-600',
  },
  {
    value: 'sold_out',
    label: 'Sold out',
    description: 'Visible, but cannot be ordered',
    badgeClass: 'bg-amber-100 text-amber-700',
    activeClass: 'bg-amber-500 text-white border-amber-500',
  },
  {
    value: 'hidden',
    label: 'Hidden',
    description: 'Not shown on public menu',
    badgeClass: 'bg-charcoal text-white',
    activeClass: 'bg-charcoal text-white border-charcoal',
  },
];

function getItemStatus(item: Pick<MenuItem, 'availability_status' | 'is_available'>): MenuItemAvailability {
  return item.availability_status ?? (item.is_available ? 'available' : 'hidden');
}

function getStatusMeta(status: MenuItemAvailability) {
  return AVAILABILITY_OPTIONS.find((option) => option.value === status) ?? AVAILABILITY_OPTIONS[0];
}

export default function AdminMenuPage() {
  const supabase = getSupabaseClient();
  const [items, setItems] = useState<MenuItemWithCategory[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ItemForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [currency, setCurrency] = useState(restaurantConfig.currency);
  const [filterCat, setFilterCat] = useState<string | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);

    try {
      const [itemsRes, catsRes, settingsRes] = await Promise.all([
        supabase.from('menu_items').select('*, menu_categories(name)').order('created_at', { ascending: false }),
        supabase.from('menu_categories').select('*').order('display_order'),
        supabase.from('restaurant_settings').select('currency').single(),
      ]);

      if (itemsRes.error) throw itemsRes.error;
      if (catsRes.error) throw catsRes.error;

      setItems((itemsRes.data ?? []) as MenuItemWithCategory[]);
      setCategories(catsRes.data ?? []);
      setCurrency(settingsRes.data?.currency ?? restaurantConfig.currency);
    } catch (error) {
      console.error('Failed to load menu data:', error);
      toast.error('Failed to load menu data. Please check Supabase setup.');
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  function openEdit(item: MenuItem) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      description: item.description ?? '',
      price: String(item.price),
      category_id: item.category_id ?? '',
      image_url: item.image_url ?? '',
      availability_status: getItemStatus(item),
      is_popular: item.is_popular,
      is_chefs_pick: item.is_chefs_pick,
      spicy_level: item.spicy_level,
      badges: (item.badges ?? []).join(', '),
    });
    setShowForm(true);
  }

  async function handleSave() {
    const price = Number.parseFloat(form.price);

    if (!form.name.trim() || !form.price || !form.category_id) {
      toast.error('Name, price, and category are required.');
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      toast.error('Please enter a valid price.');
      return;
    }

    setSaving(true);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      price,
      category_id: form.category_id,
      image_url: form.image_url.trim() || null,
      availability_status: form.availability_status,
      is_available: form.availability_status === 'available',
      is_popular: form.is_popular,
      is_chefs_pick: form.is_chefs_pick,
      spicy_level: Math.min(4, Math.max(0, form.spicy_level)),
      badges: form.badges ? form.badges.split(',').map((b) => b.trim()).filter(Boolean) : [],
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingId) {
        const { error } = await supabase.from('menu_items').update(payload).eq('id', editingId);
        if (error) throw error;
        toast.success('Item updated');
      } else {
        const { error } = await supabase.from('menu_items').insert({ ...payload, currency });
        if (error) throw error;
        toast.success('Item added');
      }

      await fetchData();
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (error) {
      console.error('Failed to save menu item:', error);
      toast.error(editingId ? 'Failed to update item' : 'Failed to add item');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete "${name}"?`)) return;

    const { error } = await supabase.from('menu_items').delete().eq('id', id);

    if (error) {
      console.error('Failed to delete menu item:', error);
      toast.error('Failed to delete item');
      return;
    }

    toast.success('Item deleted');
    await fetchData();
  }

  async function updateAvailabilityStatus(id: string, status: MenuItemAvailability) {
    setUpdatingStatusId(id);

    const { error } = await supabase
      .from('menu_items')
      .update({
        availability_status: status,
        is_available: status === 'available',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    setUpdatingStatusId(null);

    if (error) {
      console.error('Failed to update item availability:', error);
      toast.error('Failed to update item status');
      return;
    }

    setItems((prev) => prev.map((item) => (
      item.id === id
        ? { ...item, availability_status: status, is_available: status === 'available' }
        : item
    )));
    toast.success(`Item marked ${getStatusMeta(status).label.toLowerCase()}`);
  }

  const filtered = filterCat ? items.filter((i) => i.category_id === filterCat) : items;

  return (
    <div>
      <AdminHeader title="Menu Management" subtitle="Add, edit, and manage menu items" />
      <div className="p-6">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setFilterCat(null)} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${!filterCat ? 'bg-charcoal text-white' : 'bg-white text-charcoal-500 border border-cream-200'}`}>
              All
            </button>
            {categories.map((c) => (
              <button key={c.id} onClick={() => setFilterCat(c.id)} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${filterCat === c.id ? 'bg-jade text-white' : 'bg-white text-charcoal-500 border border-cream-200'}`}>
                {c.name}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Link href="/admin/categories" className="btn-ghost text-sm px-4 bg-white border border-cream-200">
              <Tags size={15} /> Manage Categories
            </Link>
            <button onClick={openAdd} className="btn-jade text-sm px-4">
              <Plus size={15} /> Add Item
            </button>
          </div>
        </div>

        {/* Form */}
        {showForm && (
          <div className="card p-6 mb-6 animate-fade-in">
            <h3 className="font-serif font-semibold text-charcoal mb-4">
              {editingId ? 'Edit Item' : 'Add New Item'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Name *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" placeholder="Dish name" />
              </div>
              <div>
                <label className="label">Category *</label>
                <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="input">
                  <option value="">Select category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Price * ({currency})</label>
                <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input" placeholder="0.00" />
              </div>
              <div>
                <label className="label">Spicy Level (0-4)</label>
                <input type="number" min="0" max="4" value={form.spicy_level} onChange={(e) => setForm({ ...form, spicy_level: parseInt(e.target.value) || 0 })} className="input" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Item Status</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {AVAILABILITY_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setForm({ ...form, availability_status: option.value })}
                      className={`rounded-xl border px-3 py-3 text-left transition-all ${
                        form.availability_status === option.value
                          ? option.activeClass
                          : 'border-cream-200 bg-white text-charcoal hover:border-jade/40'
                      }`}
                    >
                      <span className="block text-sm font-semibold">{option.label}</span>
                      <span className={`block text-xs ${form.availability_status === option.value ? 'text-white/80' : 'text-charcoal-400'}`}>
                        {option.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="input resize-none" placeholder="Short description" />
              </div>
              <div className="sm:col-span-2 space-y-3">
                <div>
                  <label className="label">Image Path or URL</label>
                  <input
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    className="input"
                    placeholder={restaurantConfig.images.fallbackFood}
                  />
                  <p className="text-xs text-charcoal-400 mt-1">
                    Paste an existing image URL/path, or upload a new menu image below.
                  </p>
                </div>
                <AdminImageUpload
                  label="Upload Menu Image"
                  value={form.image_url}
                  bucket={STORAGE_BUCKETS.menu}
                  folder="items"
                  buttonText="Upload menu image"
                  onUploaded={(url) => setForm((prev) => ({ ...prev, image_url: url }))}
                  onClear={() => setForm((prev) => ({ ...prev, image_url: '' }))}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Dietary Badges (comma-separated)</label>
                <input value={form.badges} onChange={(e) => setForm({ ...form, badges: e.target.value })} className="input" placeholder="vegan, halal, gluten-free" />
              </div>
              <div className="sm:col-span-2 flex flex-wrap gap-4">
                {[
                  { key: 'is_popular', label: 'Popular' },
                  { key: 'is_chefs_pick', label: "Chef's Pick" },
                ].map(({ key, label }) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form[key as keyof ItemForm] as boolean} onChange={(e) => setForm({ ...form, [key]: e.target.checked })} className="w-4 h-4 accent-jade" />
                    <span className="text-sm font-medium text-charcoal">{label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={handleSave} disabled={saving} className="btn-jade text-sm">
                {saving ? <Loader2 size={15} className="animate-spin" /> : null}
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Item'}
              </button>
              <button onClick={() => setShowForm(false)} className="btn-ghost text-sm">Cancel</button>
            </div>
          </div>
        )}

        {/* Items table */}
        <div className="card overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-charcoal-400">Loading menu items...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full admin-table">
                <thead className="bg-cream-50">
                  <tr>
                    <th className="text-left">Item</th>
                    <th className="text-left">Category</th>
                    <th className="text-right">Price</th>
                    <th className="text-left">Badges</th>
                    <th className="text-center">Status</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100">
                  {filtered.map((item) => {
                    const status = getItemStatus(item);
                    const statusMeta = getStatusMeta(status);

                    return (
                      <tr key={item.id}>
                        <td>
                          <div className="flex items-center gap-2">
                            <div>
                              <p className="font-medium text-charcoal text-sm">{item.name}</p>
                              <div className="flex gap-1 mt-0.5">
                                {item.is_popular && <Star size={11} className="text-amber-400 fill-current" />}
                                {item.is_chefs_pick && <ChefHat size={11} className="text-jade" />}
                                {item.spicy_level > 0 && (
                                  <span className="flex">
                                    {Array.from({ length: item.spicy_level }).map((_, i) => (
                                      <Flame key={i} size={11} className="text-orange-400 fill-current" />
                                    ))}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="text-xs text-charcoal-500">
                          {item.menu_categories?.name ?? 'Uncategorized'}
                        </td>
                        <td className="text-right font-semibold text-sm">
                          {formatPrice(item.price, currency)}
                        </td>
                        <td>
                          <div className="flex flex-wrap gap-1">
                            {(item.badges ?? []).map((b) => (
                              <span key={b} className="badge badge-green text-[10px]">{b}</span>
                            ))}
                          </div>
                        </td>
                        <td>
                          <div className="flex flex-col items-center gap-2">
                            <span className={`status-badge text-[10px] ${statusMeta.badgeClass}`}>
                              {statusMeta.label}
                            </span>
                            <div className="flex items-center justify-center gap-1">
                              {AVAILABILITY_OPTIONS.map((option) => (
                                <button
                                  key={option.value}
                                  type="button"
                                  disabled={updatingStatusId === item.id || status === option.value}
                                  onClick={() => updateAvailabilityStatus(item.id, option.value)}
                                  className={`rounded-md border px-2 py-1 text-[10px] font-medium transition-colors disabled:cursor-not-allowed ${
                                    status === option.value
                                      ? option.activeClass
                                      : 'border-cream-200 bg-white text-charcoal-500 hover:border-jade hover:text-jade'
                                  }`}
                                >
                                  {option.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center justify-center gap-1">
                            <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg text-charcoal-400 hover:text-jade hover:bg-jade-50">
                              <Pencil size={14} />
                            </button>
                            <button onClick={() => handleDelete(item.id, item.name)} className="p-1.5 rounded-lg text-charcoal-400 hover:text-terra hover:bg-terra-50">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
