import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "@/types";
import { isConfiguredSupabaseEnv } from "./browser";

/**
 * Creates a typed server Supabase client wired to Next.js 16 async `cookies()`.
 * Safe in Server Components, Server Actions, and Route Handlers.
 * Returns `null` when Supabase env vars are not configured yet.
 */
export async function createServerSupabaseClient(): Promise<SupabaseClient<Database> | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!isConfiguredSupabaseEnv(url) || !isConfiguredSupabaseEnv(anonKey)) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components cannot mutate response cookies directly;
          // `src/proxy.ts` handles refreshing auth cookies on requests.
        }
      },
    },
  });
}
