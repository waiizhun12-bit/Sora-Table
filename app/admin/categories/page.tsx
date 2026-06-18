'use client';
// app/admin/categories/page.tsx
// Admin CRUD management for menu categories and display order.

import { useCallback, useEffect, useMemo, useState } from 'react';
import AdminHeader from '@/components/AdminHeader';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { slugify } from '@/lib/utils';
import type { MenuCategory } from '@/types/database';
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

type CategoryWithCount = MenuCategory & {
  item_count: number;
};

const EMPTY_NAME = '';

function makeUniqueSlug(name: string, categories: MenuCategory[], currentId?: string) {
  const baseSlug = slugify(name) || `category-${Date.now()}`;
  let slug = baseSlug;
  let counter = 2;

  while (categories.some((category) => category.id !== currentId && category.slug === slug)) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  return slug;
}

function normalizeOrder(categories: MenuCategory[]) {
  return [...categories]
    .sort((a, b) => a.display_order - b.display_order || a.name.localeCompare(b.name))
    .map((category, index) => ({
      ...category,
      display_order: (index + 1) * 10,
    }));
}

export default function AdminCategoriesPage() {
  const supabase = getSupabaseClient();
  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState(EMPTY_NAME);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(EMPTY_NAME);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reorderingId, setReorderingId] = useState<string | null>(null);

  const orderedCategories = useMemo(
    () => [...categories].sort((a, b) => a.display_order - b.display_order || a.name.localeCompare(b.name)),
    [categories]
  );

  const fetchCategories = useCallback(async () => {
    setLoading(true);

    try {
      const [categoryRes, itemRes] = await Promise.all([
        supabase.from('menu_categories').select('*').order('display_order', { ascending: true }),
        supabase.from('menu_items').select('id, category_id'),
      ]);

      if (categoryRes.error) throw categoryRes.error;
      if (itemRes.error) throw itemRes.error;

      const items = itemRes.data ?? [];
      const itemCounts = new Map<string, number>();

      items.forEach((item) => {
        if (!item.category_id) return;
        itemCounts.set(item.category_id, (itemCounts.get(item.category_id) ?? 0) + 1);
      });

      setCategories(
        (categoryRes.data ?? []).map((category) => ({
          ...category,
          item_count: itemCounts.get(category.id) ?? 0,
        }))
      );
    } catch (error) {
      console.error('Failed to load categories:', error);
      toast.error('Failed to load categories. Please check Supabase setup.');
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  async function addCategory() {
    const name = newName.trim();

    if (!name) {
      toast.error('Category name is required.');
      return;
    }

    setSaving(true);

    const nextDisplayOrder = orderedCategories.length
      ? Math.max(...orderedCategories.map((category) => category.display_order)) + 10
      : 10;

    try {
      const { error } = await supabase.from('menu_categories').insert({
        name,
        slug: makeUniqueSlug(name, orderedCategories),
        display_order: nextDisplayOrder,
      });

      if (error) throw error;

      toast.success('Category added');
      setNewName(EMPTY_NAME);
      await fetchCategories();
    } catch (error) {
      console.error('Failed to add category:', error);
      toast.error('Failed to add category');
    } finally {
      setSaving(false);
    }
  }

  function startEdit(category: MenuCategory) {
    setEditingId(category.id);
    setEditingName(category.name);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingName(EMPTY_NAME);
  }

  async function saveCategory(category: MenuCategory) {
    const name = editingName.trim();

    if (!name) {
      toast.error('Category name is required.');
      return;
    }

    setSaving(true);

    try {
      const { error } = await supabase
        .from('menu_categories')
        .update({
          name,
          slug: makeUniqueSlug(name, orderedCategories, category.id),
        })
        .eq('id', category.id);

      if (error) throw error;

      toast.success('Category updated');
      cancelEdit();
      await fetchCategories();
    } catch (error) {
      console.error('Failed to update category:', error);
      toast.error('Failed to update category');
    } finally {
      setSaving(false);
    }
  }

  async function deleteCategory(category: CategoryWithCount) {
    const warning = category.item_count > 0
      ? `Delete "${category.name}"? ${category.item_count} menu item${category.item_count === 1 ? '' : 's'} will become Uncategorized.`
      : `Delete "${category.name}"?`;

    if (!confirm(warning)) return;

    setDeletingId(category.id);

    try {
      const { error } = await supabase.from('menu_categories').delete().eq('id', category.id);

      if (error) throw error;

      toast.success('Category deleted');
      await fetchCategories();
    } catch (error) {
      console.error('Failed to delete category:', error);
      toast.error('Failed to delete category');
    } finally {
      setDeletingId(null);
    }
  }

  async function moveCategory(categoryId: string, direction: 'up' | 'down') {
    const currentIndex = orderedCategories.findIndex((category) => category.id === categoryId);
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= orderedCategories.length) return;

    const reordered = [...orderedCategories];
    [reordered[currentIndex], reordered[targetIndex]] = [reordered[targetIndex], reordered[currentIndex]];
    const normalized = normalizeOrder(reordered);

    setReorderingId(categoryId);

    try {
      const updates = await Promise.all(
        normalized.map((category) => (
          supabase
            .from('menu_categories')
            .update({ display_order: category.display_order })
            .eq('id', category.id)
        ))
      );

      const failedUpdate = updates.find((result) => result.error);
      if (failedUpdate?.error) throw failedUpdate.error;

      setCategories((previous) => normalized.map((category) => {
        const previousCategory = previous.find((item) => item.id === category.id);
        return {
          ...category,
          item_count: previousCategory?.item_count ?? 0,
        };
      }));
      toast.success('Display order updated');
    } catch (error) {
      console.error('Failed to update category order:', error);
      toast.error('Failed to update category order');
      await fetchCategories();
    } finally {
      setReorderingId(null);
    }
  }

  return (
    <div>
      <AdminHeader
        title="Category Management"
        subtitle="Add, edit, delete, and reorder menu categories"
      />

      <div className="p-6 space-y-6">
        <section className="card p-6">
          <h2 className="font-serif text-lg font-semibold text-charcoal mb-1">Add Category</h2>
          <p className="text-sm text-charcoal-400 mb-4">
            Categories appear on the public menu in the display order below.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') addCategory();
              }}
              className="input"
              placeholder="e.g. Desserts, Lunch Sets, Drinks"
            />
            <button
              type="button"
              onClick={addCategory}
              disabled={saving}
              className="btn-jade shrink-0"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
              Add Category
            </button>
          </div>
        </section>

        <section className="card overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-cream-200">
            <div>
              <h2 className="font-serif text-lg font-semibold text-charcoal">Menu Categories</h2>
              <p className="text-xs text-charcoal-400">
                Use the arrows to change the order customers see on the menu page.
              </p>
            </div>
            <span className="badge-gray">{orderedCategories.length} categories</span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-charcoal-400">
              <Loader2 size={24} className="animate-spin text-jade mx-auto mb-3" />
              Loading categories...
            </div>
          ) : orderedCategories.length === 0 ? (
            <div className="p-12 text-center text-charcoal-400">
              <p className="font-serif text-xl text-charcoal mb-2">No categories yet</p>
              <p className="text-sm">Add your first category above before adding menu items.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full admin-table">
                <thead className="bg-cream-50">
                  <tr>
                    <th className="text-left">Order</th>
                    <th className="text-left">Category</th>
                    <th className="text-left">Menu Items</th>
                    <th className="text-left">Slug</th>
                    <th className="text-center">Move</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100">
                  {orderedCategories.map((category, index) => {
                    const isEditing = editingId === category.id;
                    const isBusy = saving || deletingId === category.id || reorderingId === category.id;

                    return (
                      <tr key={category.id}>
                        <td className="font-mono text-xs text-charcoal-400">
                          {index + 1}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              value={editingName}
                              onChange={(event) => setEditingName(event.target.value)}
                              onKeyDown={(event) => {
                                if (event.key === 'Enter') saveCategory(category);
                                if (event.key === 'Escape') cancelEdit();
                              }}
                              className="input py-2 text-sm"
                              autoFocus
                            />
                          ) : (
                            <p className="font-medium text-charcoal">{category.name}</p>
                          )}
                        </td>
                        <td>
                          <span className="badge-gray">
                            {category.item_count} item{category.item_count === 1 ? '' : 's'}
                          </span>
                        </td>
                        <td className="font-mono text-xs text-charcoal-400">
                          {category.slug}
                        </td>
                        <td>
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveCategory(category.id, 'up')}
                              disabled={isBusy || index === 0}
                              className="p-1.5 rounded-lg text-charcoal-400 hover:text-jade hover:bg-jade-50 disabled:opacity-30 disabled:cursor-not-allowed"
                              aria-label={`Move ${category.name} up`}
                            >
                              {reorderingId === category.id ? <Loader2 size={14} className="animate-spin" /> : <ArrowUp size={14} />}
                            </button>
                            <button
                              type="button"
                              onClick={() => moveCategory(category.id, 'down')}
                              disabled={isBusy || index === orderedCategories.length - 1}
                              className="p-1.5 rounded-lg text-charcoal-400 hover:text-jade hover:bg-jade-50 disabled:opacity-30 disabled:cursor-not-allowed"
                              aria-label={`Move ${category.name} down`}
                            >
                              <ArrowDown size={14} />
                            </button>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center justify-center gap-1">
                            {isEditing ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => saveCategory(category)}
                                  disabled={saving}
                                  className="p-1.5 rounded-lg text-charcoal-400 hover:text-jade hover:bg-jade-50 disabled:opacity-50"
                                  aria-label={`Save ${category.name}`}
                                >
                                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                                </button>
                                <button
                                  type="button"
                                  onClick={cancelEdit}
                                  className="p-1.5 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-cream-100"
                                  aria-label="Cancel edit"
                                >
                                  <X size={14} />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => startEdit(category)}
                                  className="p-1.5 rounded-lg text-charcoal-400 hover:text-jade hover:bg-jade-50"
                                  aria-label={`Edit ${category.name}`}
                                >
                                  <Pencil size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteCategory(category)}
                                  disabled={deletingId === category.id}
                                  className="p-1.5 rounded-lg text-charcoal-400 hover:text-terra hover:bg-terra-50 disabled:opacity-50"
                                  aria-label={`Delete ${category.name}`}
                                >
                                  {deletingId === category.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
