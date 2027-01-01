import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types";

function isConfiguredEnvValue(value: string | undefined): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (
    trimmed.includes("your-project-ref") ||
    trimmed.includes("your-anon-key") ||
    trimmed === "https://example.supabase.co"
  ) {
    return false;
  }
  return true;
}

/**
 * Creates a read/insert-only public Supabase client using the anon key.
 * Returns null gracefully when Supabase env vars are not configured yet so
 * public marketing pages can fall back cleanly to local seed data.
 */
export function createPublicSupabaseClient(): SupabaseClient<Database> | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!isConfiguredEnvValue(url) || !isConfiguredEnvValue(anonKey)) {
    return null;
  }

  return createClient<Database>(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
