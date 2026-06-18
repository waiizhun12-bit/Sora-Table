'use client';

import { useEffect, useState } from 'react';
import { restaurantConfig } from '@/config/restaurant';
import { getSupabaseClient } from '@/lib/supabaseClient';

type RestaurantAssets = {
  logo: string;
  gallery: string[];
};

const fallbackAssets: RestaurantAssets = {
  logo: restaurantConfig.logo,
  gallery: restaurantConfig.images.gallery,
};

export function useRestaurantAssets() {
  const [assets, setAssets] = useState<RestaurantAssets>(fallbackAssets);

  useEffect(() => {
    let active = true;

    async function fetchAssets() {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('restaurant_settings')
        .select('logo_url, gallery_image_urls')
        .single();

      if (!active) return;

      if (error) {
        // Keep config fallbacks when the optional media columns are not migrated yet.
        console.warn('Restaurant media settings could not be loaded:', error.message);
        return;
      }

      setAssets({
        logo: data?.logo_url || restaurantConfig.logo,
        gallery: Array.isArray(data?.gallery_image_urls) && data.gallery_image_urls.length > 0
          ? data.gallery_image_urls
          : restaurantConfig.images.gallery,
      });
    }

    fetchAssets();

    return () => {
      active = false;
    };
  }, []);

  return assets;
}
