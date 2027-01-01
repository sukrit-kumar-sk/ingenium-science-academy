import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types";

export function isConfiguredSupabaseEnv(
  value: string | undefined
): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (
    trimmed.includes("your-project-ref") ||
    trimmed.includes("your-anon-key") ||
    trimmed.includes("your-service-role-key") ||
    trimmed === "https://example.supabase.co"
  ) {
    return false;
  }
  return true;
}

/**
 * Returns true when public Supabase URL and anon key are configured.
 * Allows auth UI and public pages to degrade cleanly before Supabase is linked.
 */
export function isSupabaseConfigured(): boolean {
  return (
    isConfiguredSupabaseEnv(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    isConfiguredSupabaseEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

/**
 * Creates a typed browser Supabase client via `@supabase/ssr`.
 * Returns `null` when Supabase env vars are not configured yet.
 */
export function createBrowserSupabaseClient(): SupabaseClient<Database> | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!isConfiguredSupabaseEnv(url) || !isConfiguredSupabaseEnv(anonKey)) {
    return null;
  }

  return createBrowserClient<Database>(url, anonKey);
}
