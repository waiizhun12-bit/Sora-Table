'use client';
// app/admin/settings/page.tsx
// Restaurant-wide settings editable by admin.

import { restaurantConfig, restaurantOpeningHoursText } from '@/config/restaurant';
import { useCallback, useEffect, useState } from 'react';
import AdminHeader from '@/components/AdminHeader';
import AdminImageUpload from '@/components/AdminImageUpload';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { STORAGE_BUCKETS } from '@/lib/storage';
import type { RestaurantSettings } from '@/types/database';
import { Loader2, Save, AlertCircle, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

type SettingValue = string | number | string[] | null;

export default function AdminSettingsPage() {
  const supabase = getSupabaseClient();
  const [settings, setSettings] = useState<Partial<RestaurantSettings>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settingsId, setSettingsId] = useState<string | null>(null);

  const fetchSettings = useCallback(async () => {
    setLoading(true);

    const { data, error } = await supabase.from('restaurant_settings').select('*').single();

    if (error) {
      console.error('Failed to load settings:', error);
      toast.error('Failed to load settings. Please check Supabase setup.');
    }

    if (data) {
      setSettings(data);
      setSettingsId(data.id);
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  function update(key: keyof RestaurantSettings, value: SettingValue) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    setSaving(true);

    const payload = {
      ...settings,
      restaurant_name: settings.restaurant_name || restaurantConfig.name,
      phone: settings.phone || restaurantConfig.phone,
      email: settings.email || restaurantConfig.email,
      address: settings.address || restaurantConfig.address,
      whatsapp_number: settings.whatsapp_number || restaurantConfig.whatsapp.replace(/\D/g, ''),
      opening_hours: settings.opening_hours || restaurantOpeningHoursText,
      logo_url: settings.logo_url || null,
      gallery_image_urls: Array.isArray(settings.gallery_image_urls) ? settings.gallery_image_urls : [],
      currency: settings.currency || restaurantConfig.currency,
      tax_percentage: Number(settings.tax_percentage ?? restaurantConfig.taxPercentage) || 0,
      service_fee_percentage: Number(settings.service_fee_percentage ?? restaurantConfig.serviceFeePercentage) || 0,
      default_delivery_fee: Number(settings.default_delivery_fee) || 0,
      minimum_delivery_amount: Number(settings.minimum_delivery_amount) || 0,
      updated_at: new Date().toISOString(),
    };

    try {
      if (settingsId) {
        const { error } = await supabase.from('restaurant_settings').update(payload).eq('id', settingsId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('restaurant_settings').insert(payload);
        if (error) throw error;
      }

      toast.success('Settings saved successfully');
      await fetchSettings();
    } catch (error) {
      toast.error('Failed to save settings');
      console.error('Failed to save settings:', error);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div>
        <AdminHeader title="Settings" />
        <div className="p-6 flex justify-center pt-20">
          <Loader2 size={28} className="animate-spin text-jade" />
        </div>
      </div>
    );
  }

  const galleryImages = Array.isArray(settings.gallery_image_urls) ? settings.gallery_image_urls : [];
  const logoUrl = settings.logo_url || '';

  const Field = ({
    label, name, type = 'text', placeholder = '', hint = '',
  }: {
    label: string; name: keyof RestaurantSettings; type?: string; placeholder?: string; hint?: string;
  }) => (
    <div>
      <label className="label">{label}</label>
      <input
        type={type}
        value={(settings[name] as string | number) ?? ''}
        onChange={(e) => update(name, e.target.value)}
        placeholder={placeholder}
        className="input"
        step={type === 'number' ? '0.01' : undefined}
      />
      {hint && <p className="text-xs text-charcoal-400 mt-1">{hint}</p>}
    </div>
  );

  return (
    <div>
      <AdminHeader title="Settings" subtitle="Configure your restaurant details, website images, and fees" />
      <div className="p-6 max-w-3xl space-y-6">

        {/* Restaurant Info */}
        <section className="card p-6 space-y-4">
          <h2 className="font-serif text-lg font-semibold text-charcoal">Restaurant Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Restaurant Name" name="restaurant_name" placeholder={restaurantConfig.name} />
            <Field label="Phone" name="phone" placeholder={restaurantConfig.phone} />
            <Field label="Email" name="email" type="email" placeholder={restaurantConfig.email} />
            <Field label="WhatsApp Number" name="whatsapp_number" placeholder={restaurantConfig.whatsapp.replace(/\D/g, '')} hint="International format, no + sign" />
          </div>
          <div>
            <label className="label">Address</label>
            <textarea
              value={(settings.address as string) ?? ''}
              onChange={(e) => update('address', e.target.value)}
              rows={2}
              placeholder={restaurantConfig.address}
              className="input resize-none"
            />
          </div>
          <div>
            <label className="label">Opening Hours</label>
            <textarea
              value={(settings.opening_hours as string) ?? ''}
              onChange={(e) => update('opening_hours', e.target.value)}
              rows={3}
              placeholder={restaurantOpeningHoursText}
              className="input resize-none"
            />
          </div>
        </section>

        {/* Website Media */}
        <section className="card p-6 space-y-5">
          <div>
            <h2 className="font-serif text-lg font-semibold text-charcoal">Website Images</h2>
            <p className="text-charcoal-400 text-sm mt-1">
              Upload client images to Supabase Storage. The website uses these uploaded images first, then falls back to the template images.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="label">Logo URL</label>
              <input
                value={logoUrl}
                onChange={(e) => update('logo_url', e.target.value)}
                placeholder={restaurantConfig.logo}
                className="input"
              />
            </div>
            <AdminImageUpload
              label="Upload Logo"
              value={logoUrl}
              bucket={STORAGE_BUCKETS.brand}
              folder="logo"
              buttonText="Upload logo"
              helperText="Recommended: square PNG/WebP logo, 512 x 512 or larger."
              onUploaded={(url) => update('logo_url', url)}
              onClear={() => update('logo_url', '')}
            />
          </div>

          <div className="space-y-3">
            <AdminImageUpload
              label="Upload Gallery Image"
              bucket={STORAGE_BUCKETS.gallery}
              folder="restaurant-gallery"
              buttonText="Add gallery image"
              helperText="Uploaded gallery images appear on the About page after saving settings."
              onUploaded={(url) => update('gallery_image_urls', [...galleryImages, url])}
            />

            {galleryImages.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {galleryImages.map((url, index) => (
                  <div key={`${url}-${index}`} className="relative overflow-hidden rounded-xl border border-cream-200 bg-cream-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={`Gallery ${index + 1}`} className="h-24 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => update('gallery_image_urls', galleryImages.filter((_, i) => i !== index))}
                      className="absolute right-1.5 top-1.5 rounded-lg bg-white/90 p-1.5 text-terra shadow-sm hover:bg-terra hover:text-white"
                      aria-label="Remove gallery image"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-charcoal-400">
                No uploaded gallery images yet. The About page will use template gallery images until you add and save uploaded images.
              </p>
            )}
          </div>
        </section>

        {/* Currency & Fees */}
        <section className="card p-6 space-y-4">
          <h2 className="font-serif text-lg font-semibold text-charcoal">Currency & Fees</h2>
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex gap-2 text-sm text-amber-800">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <p>Tax and service fee are applied as percentages of the subtotal. Changing these will affect new orders immediately. Ensure they match your Stripe tax configuration if applicable.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Currency</label>
              <select
                value={(settings.currency as string) ?? restaurantConfig.currency}
                onChange={(e) => update('currency', e.target.value)}
                className="input"
              >
                <option value="USD">USD - US Dollar</option>
                <option value="MYR">MYR - Malaysian Ringgit</option>
                <option value="SGD">SGD - Singapore Dollar</option>
                <option value="GBP">GBP - British Pound</option>
                <option value="EUR">EUR - Euro</option>
                <option value="AUD">AUD - Australian Dollar</option>
              </select>
            </div>
            <Field
              label="Tax (%)"
              name="tax_percentage"
              type="number"
              placeholder={String(restaurantConfig.taxPercentage)}
              hint="e.g. 6 for 6% SST (Malaysia) or 8 for 8% sales tax"
            />
            <Field
              label="Service Fee (%)"
              name="service_fee_percentage"
              type="number"
              placeholder={String(restaurantConfig.serviceFeePercentage)}
              hint="e.g. 5 for 5% service charge"
            />
            <Field
              label="Default Delivery Fee"
              name="default_delivery_fee"
              type="number"
              placeholder="5.00"
              hint="Used when no zone-specific fee is set"
            />
            <Field
              label="Minimum Delivery Order"
              name="minimum_delivery_amount"
              type="number"
              placeholder="20.00"
              hint="Minimum subtotal required for delivery"
            />
          </div>
        </section>

        {/* Announcements */}
        <section className="card p-6 space-y-4">
          <h2 className="font-serif text-lg font-semibold text-charcoal">Website Announcement</h2>
          <p className="text-charcoal-400 text-sm">
            An optional banner message shown to customers on the website. Leave blank to hide.
          </p>
          <div>
            <label className="label">Announcement Message</label>
            <input
              value={(settings.announcement_message as string) ?? ''}
              onChange={(e) => update('announcement_message', e.target.value)}
              placeholder="e.g. New Year special - 20% off all orders this weekend!"
              className="input"
            />
          </div>
        </section>

        {/* Stripe Note */}
        <section className="card p-6 bg-cream-100 border border-cream-200">
          <h2 className="font-serif text-lg font-semibold text-charcoal mb-2">Stripe Payment</h2>
          <p className="text-charcoal-500 text-sm leading-relaxed">
            Stripe API keys are configured via environment variables, not stored in the database.
            To switch between test and live mode, update <code className="bg-cream-200 px-1 rounded text-xs">STRIPE_SECRET_KEY</code> and
            {' '}<code className="bg-cream-200 px-1 rounded text-xs">NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> in your
            <code className="bg-cream-200 px-1 rounded text-xs">.env.local</code> file and redeploy.
          </p>
          <p className="text-charcoal-400 text-xs mt-2">
            Note: Stripe charges transaction fees on live payments. This is a third-party fee, not charged by {restaurantConfig.name}.
          </p>
        </section>

        {/* Save button */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-jade px-8"
          >
            {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
}
