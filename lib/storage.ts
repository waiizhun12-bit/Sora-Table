// lib/storage.ts
// Shared Supabase Storage helpers for image uploads.

import type { SupabaseClient } from '@supabase/supabase-js';

export const STORAGE_BUCKETS = {
  menu: 'menu-images',
  brand: 'brand-assets',
  gallery: 'gallery-images',
} as const;

export type StorageBucket = (typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS];

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

function sanitizeFileName(fileName: string) {
  const lastDot = fileName.lastIndexOf('.');
  const rawName = lastDot >= 0 ? fileName.slice(0, lastDot) : fileName;
  const extension = lastDot >= 0 ? fileName.slice(lastDot + 1).toLowerCase() : 'jpg';

  const safeName = rawName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'image';

  return `${safeName}.${extension}`;
}

function validateImageFile(file: File) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Please upload a JPG, PNG, WebP, or GIF image.');
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error('Image is too large. Maximum size is 5MB.');
  }
}

export async function uploadPublicImage({
  supabase,
  file,
  bucket,
  folder,
}: {
  supabase: SupabaseClient;
  file: File;
  bucket: StorageBucket;
  folder?: string;
}) {
  validateImageFile(file);

  const safeFileName = sanitizeFileName(file.name);
  const uniqueName = `${Date.now()}-${crypto.randomUUID()}-${safeFileName}`;
  const path = folder ? `${folder.replace(/^\/+|\/+$/g, '')}/${uniqueName}` : uniqueName;

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) throw error;

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);

  return {
    path,
    publicUrl: data.publicUrl,
  };
}
