'use client';
// components/AdminImageUpload.tsx
// Reusable image upload field for admin pages.

import { useRef, useState } from 'react';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { uploadPublicImage, type StorageBucket } from '@/lib/storage';
import { Loader2, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';

type Props = {
  label: string;
  value?: string | null;
  bucket: StorageBucket;
  folder?: string;
  helperText?: string;
  buttonText?: string;
  onUploaded: (url: string) => void;
  onClear?: () => void;
};

export default function AdminImageUpload({
  label,
  value,
  bucket,
  folder,
  helperText = 'JPG, PNG, WebP, or GIF. Max 5MB.',
  buttonText = 'Upload image',
  onUploaded,
  onClear,
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const supabase = getSupabaseClient();

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);

    try {
      const { publicUrl } = await uploadPublicImage({ supabase, file, bucket, folder });
      onUploaded(publicUrl);
      toast.success('Image uploaded');
    } catch (error) {
      console.error('Image upload failed:', error);
      toast.error(error instanceof Error ? error.message : 'Image upload failed');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  return (
    <div className="space-y-2">
      <label className="label">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        {value ? (
          <div className="relative h-20 w-20 overflow-hidden rounded-xl border border-cream-200 bg-cream-100 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt={label} className="h-full w-full object-cover" />
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="btn-jade text-sm"
          >
            {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
            {uploading ? 'Uploading...' : buttonText}
          </button>
          {value && onClear ? (
            <button type="button" onClick={onClear} className="btn-ghost text-sm">
              <X size={15} /> Clear
            </button>
          ) : null}
        </div>
      </div>
      {helperText ? <p className="text-xs text-charcoal-400">{helperText}</p> : null}
    </div>
  );
}
