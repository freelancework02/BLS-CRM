import { createBrowserClient } from '@supabase/ssr'

const DEFAULT_SUPABASE_URL = 'https://dnpgvnnkxeszmpjnonqd.supabase.co'
const DEFAULT_SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRucGd2bm5reGVzem1wam5vbnFkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY2Mzc4ODYsImV4cCI6MjEwMjIxMzg4Nn0._rODpXEPv-oR89TLau2SSL2NHkLh-jOWdWRWrl6aeso'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON
  )
}
