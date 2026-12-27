// The Supabase project the site uses. Shared by the browser code (src/lib/supabase.js) and the chat server (api/chat.js).
// The publishable key is meant to be public: what it may do is limited by the row level security rules (supabase/setup.sql).
export const SUPABASE_URL = 'https://oohtcntyanhsgdpvxrqb.supabase.co'
export const SUPABASE_KEY = 'sb_publishable_VQs40jWeMcMlbwlw8OQIqQ_XFCMwu0h'

/** People often paste the "API URL" with /rest/v1/ on the end; we need only the project address. */
export const cleanUrl = (url) =>
  String(url)
    .trim()
    .replace(/\/(rest|auth)\/v1\/?$/, '')
    .replace(/\/+$/, '')
