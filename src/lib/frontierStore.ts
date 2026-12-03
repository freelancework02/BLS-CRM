import fs from 'fs'
import path from 'path'
import { createAdminClient } from './supabase/admin'

export interface FrontierEntry {
  id: string
  frontier_code: string
  entry_person_name: string
  department: string
  borrower_name: string
  report_work_done: string
  created_by_id?: string
  created_at: string
}

const STORE_PATH = path.join(process.cwd(), 'data', 'frontier_store.json')

let cachedEntries: FrontierEntry[] | null = null
let lastMtime = 0

function loadLocal(): FrontierEntry[] {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const stats = fs.statSync(STORE_PATH)
      if (cachedEntries && stats.mtimeMs === lastMtime) {
        return cachedEntries
      }
      const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf-8'))
      if (parsed && Array.isArray(parsed.entries)) {
        cachedEntries = parsed.entries
        lastMtime = stats.mtimeMs
        return cachedEntries!
      }
    }
  } catch (err) {
    console.error('Failed to load frontier store:', err)
  }
  return cachedEntries || []
}

function persistLocal(entries: FrontierEntry[]) {
  try {
    const dir = path.dirname(STORE_PATH)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(STORE_PATH, JSON.stringify({ entries }, null, 2), 'utf-8')
    cachedEntries = entries
    lastMtime = fs.statSync(STORE_PATH).mtimeMs
  } catch (err) {
    console.error('Failed to persist frontier store:', err)
  }
}

export interface FrontierQueryParams {
  department?: string
  search?: string
}

function computeFrontierResult(all: FrontierEntry[], params: FrontierQueryParams) {
  const todayStr = new Date().toISOString().slice(0, 10)
  const deptCounts: Record<string, number> = {}
  const personCounts: Record<string, number> = {}
  let todayCount = 0

  all.forEach((e) => {
    const d = e.department || 'Other'
    deptCounts[d] = (deptCounts[d] || 0) + 1
    const p = e.entry_person_name || 'Staff'
    personCounts[p] = (personCounts[p] || 0) + 1
    if ((e.created_at || '').slice(0, 10) === todayStr) {
      todayCount++
    }
  })

  let filtered = all
  if (params.department && params.department !== 'all') {
    const target = params.department.toLowerCase()
    filtered = filtered.filter((e) => (e.department || '').toLowerCase() === target)
  }

  if (params.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase()
    filtered = filtered.filter(
      (e) =>
        e.frontier_code.toLowerCase().includes(q) ||
        e.entry_person_name.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        e.borrower_name.toLowerCase().includes(q) ||
        e.report_work_done.toLowerCase().includes(q)
    )
  }

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  return {
    entries: sorted,
    stats: {
      total: all.length,
      todayCount,
      uniquePersons: Object.keys(personCounts).length,
      deptCounts,
      personCounts,
    },
  }
}

export async function getFrontierEntriesAsync(params: FrontierQueryParams = {}) {
  try {
    const admin = createAdminClient()
    if (admin) {
      const { data, error } = await admin
        .from('crm_frontier_entries')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1000)
      if (!error && Array.isArray(data)) {
        return computeFrontierResult(data as FrontierEntry[], params)
      }
    }
  } catch {
    // fallback to local JSON
  }
  return computeFrontierResult(loadLocal(), params)
}

export async function createFrontierEntryAsync(input: {
  entry_person_name: string
  department: string
  borrower_name: string
  report_work_done: string
  created_by_id?: string
}): Promise<FrontierEntry> {
  const now = new Date().toISOString()
  const year = new Date().getFullYear()
  const id = `frt-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`

  try {
    const admin = createAdminClient()
    if (admin) {
      const { count } = await admin
        .from('crm_frontier_entries')
        .select('id', { count: 'exact', head: true })
      const seq = (count || 0) + 1
      const entry: FrontierEntry = {
        id,
        frontier_code: `FRT-${year}-${String(seq).padStart(4, '0')}`,
        entry_person_name: input.entry_person_name.trim(),
        department: input.department.trim(),
        borrower_name: input.borrower_name.trim(),
        report_work_done: input.report_work_done.trim(),
        created_by_id: input.created_by_id || '',
        created_at: now,
      }
      const { data, error } = await admin
        .from('crm_frontier_entries')
        .insert(entry)
        .select('*')
        .single()
      if (!error && data) {
        return data as FrontierEntry
      }
    }
  } catch {
    // fallback
  }

  const all = [...loadLocal()]
  const entry: FrontierEntry = {
    id,
    frontier_code: `FRT-${year}-${String(all.length + 1).padStart(4, '0')}`,
    entry_person_name: input.entry_person_name.trim(),
    department: input.department.trim(),
    borrower_name: input.borrower_name.trim(),
    report_work_done: input.report_work_done.trim(),
    created_by_id: input.created_by_id || '',
    created_at: now,
  }
  all.unshift(entry)
  persistLocal(all)
  return entry
}

export async function deleteFrontierEntryAsync(id: string): Promise<boolean> {
  try {
    const admin = createAdminClient()
    if (admin) {
      const { error } = await admin.from('crm_frontier_entries').delete().eq('id', id)
      if (!error) return true
    }
  } catch {
    // fallback
  }
  const all = [...loadLocal()]
  const idx = all.findIndex((e) => e.id === id)
  if (idx === -1) return false
  all.splice(idx, 1)
  persistLocal(all)
  return true
}
