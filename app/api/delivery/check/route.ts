// app/api/delivery/check/route.ts
// API route to check if a postcode/ZIP is in a supported delivery zone.
// Queries active zones from Supabase and uses the delivery utility to check.

import { NextRequest, NextResponse } from 'next/server';
import { createServiceRoleClient, hasSupabaseServerEnv } from '@/lib/supabaseServer';
import { checkDeliveryZone, demoDeliveryZones } from '@/lib/delivery';

export async function POST(request: NextRequest) {
  try {
    const { country, postcode } = await request.json();

    if (!country || !postcode) {
      return NextResponse.json(
        { error: 'country and postcode are required' },
        { status: 400 }
      );
    }

    if (!hasSupabaseServerEnv()) {
      return NextResponse.json(checkDeliveryZone(country, postcode, demoDeliveryZones));
    }

    // Fetch all active delivery zones from Supabase
    const supabase = createServiceRoleClient();
    const { data: zones, error } = await supabase
      .from('delivery_zones')
      .select('*')
      .eq('is_active', true);

    if (error) {
      console.error('Failed to fetch delivery zones:', error);
      return NextResponse.json(checkDeliveryZone(country, postcode, demoDeliveryZones));
    }

    // Use the delivery utility to check the postcode
    const result = checkDeliveryZone(country, postcode, zones ?? []);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Delivery check error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
