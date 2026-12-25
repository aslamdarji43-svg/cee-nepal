import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "./config";

/**
 * Cookie-less public Supabase client for read-only published catalog queries
 * wrapped in Next.js server caches (`unstable_cache`).
 * Uses only the public anon key and enforces published-only RLS policies.
 */
export function createPublicSupabaseClient() {
  const config = getSupabaseConfig();
  if (!config) return null;

  return createClient(config.url, config.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
