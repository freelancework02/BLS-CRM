import { createClient as createSupabaseClient } from '@supabase/supabase-js'

const DEFAULT_SUPABASE_URL = 'https://kqxzmzzzknfmzetwekov.supabase.co'

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  if (!serviceKey) {
    return null
  }
  return createSupabaseClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}
