import { createBrowserClient } from '@supabase/ssr'

const DEFAULT_SUPABASE_URL = 'https://kqxzmzzzknfmzetwekov.supabase.co'
const DEFAULT_SUPABASE_ANON = 'sb_publishable_CuZerywEIjrZyLtYortmig_jVYAjlOT'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON
  )
}
