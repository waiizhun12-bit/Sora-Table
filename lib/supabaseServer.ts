// lib/supabaseServer.ts
// Supabase client for use in server components and API route handlers.
// The service-role key bypasses RLS — only use server-side.

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const fallbackSupabaseUrl = "https://placeholder.supabase.co";
const fallbackSupabaseAnonKey = "placeholder-anon-key";

export function hasSupabaseServerEnv() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

// ── For Server Components (reads cookies, respects RLS) ─────────────────────
export async function createServerComponentClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || fallbackSupabaseUrl,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || fallbackSupabaseAnonKey,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    },
  );
}

// ── For API Route Handlers (uses service role — bypasses RLS) ───────────────
// WARNING: Never expose SUPABASE_SERVICE_ROLE_KEY to the browser.
// Only use this in app/api/ route handlers.
export function createServiceRoleClient() {
  if (!hasSupabaseServerEnv()) {
    throw new Error(
      "Supabase server environment variables are missing. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local.",
    );
  }

  const { createClient } = require("@supabase/supabase-js");
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
}
