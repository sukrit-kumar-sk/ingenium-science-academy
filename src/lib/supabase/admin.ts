import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types";
import { isConfiguredSupabaseEnv } from "./browser";

/**
 * Server-only check for Supabase service role availability.
 * NEVER import this module from a Client Component.
 */
export function isSupabaseAdminConfigured(): boolean {
  if (typeof window !== "undefined") {
    throw new Error(
      "isSupabaseAdminConfigured() cannot be called from browser code."
    );
  }

  return (
    isConfiguredSupabaseEnv(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    isConfiguredSupabaseEnv(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

/**
 * Creates a privileged server-only Supabase admin client using
 * `SUPABASE_SERVICE_ROLE_KEY`. Bypasses RLS — use strictly inside trusted
 * server routes/actions after explicit authorization checks.
 *
 * Returns `null` when env vars are not configured yet.
 */
export function createAdminSupabaseClient(): SupabaseClient<Database> | null {
  if (typeof window !== "undefined") {
    throw new Error(
      "createAdminSupabaseClient() cannot be used in browser code."
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (
    !isConfiguredSupabaseEnv(url) ||
    !isConfiguredSupabaseEnv(serviceRoleKey)
  ) {
    return null;
  }

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}
