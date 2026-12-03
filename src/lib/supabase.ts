import { createClient } from "@supabase/supabase-js";

// Values come from .env.local — never hardcode keys. Vite only exposes VITE_* vars to the browser.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** True once both Supabase values are present in .env.local. */
export const isSupabaseConfigured = Boolean(url && anonKey);

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.error(
    "[supabase] Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. Copy .env.example to .env.local, " +
      "fill in your project's values, then restart `pnpm dev`. Until then, live data will not load.",
  );
}

// A placeholder URL keeps the app rendering (instead of crashing at import time) when not configured;
// every request just fails until real values are provided.
export const supabase = createClient(url || "https://placeholder.supabase.co", anonKey || "placeholder-anon-key", {
  auth: { persistSession: true, autoRefreshToken: true },
});

/** Throws a Supabase error (so callers' try/catch works) or returns the data. */
export function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}