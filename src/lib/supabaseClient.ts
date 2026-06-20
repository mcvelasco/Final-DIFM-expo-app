import "react-native-url-polyfill/auto"
import { createClient } from "@supabase/supabase-js"
import AsyncStorage from "@react-native-async-storage/async-storage"

const supabaseUrl = "https://pmfqodemvrhfgtstsxcw.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBtZnFvZGVtdnJoZmd0c3RzeGN3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg5Mjk0MDcsImV4cCI6MjA5NDUwNTQwN30.rNTCH2yCB4hju-HsZpLhIF7CGj9XRnR7cdEMtjWTbew"

if (!supabaseUrl || !supabaseAnonKey) {
  // eslint-disable-next-line no-console
  console.warn(
    "[supabase] Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY. " +
      "Copy .env.example to .env and fill in your project credentials.",
  )
}

export const supabase = createClient(supabaseUrl ?? "", supabaseAnonKey ?? "", {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})

/**
 * Demo mode has no real auth wired up yet, so every task is attributed
 * to this fixed UUID. The schema.sql seeds a matching profile row.
 * Replace with `supabase.auth.getUser()` once you add real sign-in.
 */
export const DEMO_USER_ID = "00000000-0000-0000-0000-000000000001"
