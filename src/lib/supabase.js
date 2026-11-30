import { createClient } from "@supabase/supabase-js";

const rawSupabaseUrl = (import.meta.env?.VITE_SUPABASE_URL || "").trim();
const supabaseUrl = rawSupabaseUrl.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
const supabaseAnonKey = (import.meta.env?.VITE_SUPABASE_ANON_KEY || "").trim();
const isTestMode = import.meta.env?.MODE === "test";

export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabaseAnonKey && !isTestMode);
}

export function getSupabaseProjectInfo() {
  return {
    url: supabaseUrl,
    restUrl: supabaseUrl ? `${supabaseUrl.replace(/\/$/, "")}/rest/v1/` : "",
    configured: isSupabaseConfigured(),
  };
}

export const supabase =
  supabaseUrl && supabaseAnonKey && !isTestMode
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
        realtime: {
          params: {
            eventsPerSecond: 5,
          },
        },
      })
    : null;
