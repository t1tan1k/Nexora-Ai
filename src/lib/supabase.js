import { createClient } from '@supabase/supabase-js'
import { cleanUrl, SUPABASE_KEY, SUPABASE_URL } from './supabaseConfig'

// To use another Supabase project, set BOTH VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.
const envUrl = import.meta.env.VITE_SUPABASE_URL
const envKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const useEnv = Boolean(envUrl && envKey)

export const supabase = createClient(cleanUrl(useEnv ? envUrl : SUPABASE_URL), (useEnv ? envKey : SUPABASE_KEY).trim(), {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})
