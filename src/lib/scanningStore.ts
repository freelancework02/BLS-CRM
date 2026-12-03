import fs from 'fs'
import path from 'path'
import { createAdminClient } from './supabase/admin'

export interface ScanningEntry {
  id: string
  scan_code: string
  entry_person_name: string
  department: string
  document_name: string
  documents_scanned: number
  created_by_id?: string
  created_at: string
}

const STORE_PATH = path.join(process.cwd(), 'data', 'scanning_store.json')

let cachedEntries: ScanningEntry[] | null = null
let lastMtime = 0

function loadLocal(): ScanningEntry[] {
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
    console.error('Failed to load scanning store:', err)
  }
  return cachedEntries || []
}

function persistLocal(entries: ScanningEntry[]) {
  try {
    const dir = path.dirname(STORE_PATH)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(STORE_PATH, JSON.stringify({ entries }, null, 2), 'utf-8')
    cachedEntries = entries
    lastMtime = fs.statSync(STORE_PATH).mtimeMs
  } catch (err) {
    console.error('Failed to persist scanning store:', err)
  }
}

export interface ScanningQueryParams {
  department?: string
  search?: string
}

function computeScanningResult(all: ScanningEntry[], params: ScanningQueryParams) {
  const todayStr = new Date().toISOString().slice(0, 10)
  const deptDocs: Record<string, number> = {}
  const deptScans: Record<string, number> = {}
  const personDocs: Record<string, number> = {}
  let totalDocuments = 0
  let todayScans = 0
  let todayDocuments = 0

  all.forEach((e) => {
    const count = Number(e.documents_scanned) || 0
    totalDocuments += count
    const d = e.department || 'Other'
    deptDocs[d] = (deptDocs[d] || 0) + count
    deptScans[d] = (deptScans[d] || 0) + 1
    const p = e.entry_person_name || 'Staff'
    personDocs[p] = (personDocs[p] || 0) + count
    if ((e.created_at || '').slice(0, 10) === todayStr) {
      todayScans++
      todayDocuments += count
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
        e.scan_code.toLowerCase().includes(q) ||
        e.entry_person_name.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        e.document_name.toLowerCase().includes(q)
    )
  }

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  return {
    entries: sorted,
    stats: {
      totalScans: all.length,
      totalDocuments,
      todayScans,
      todayDocuments,
      deptDocs,
      deptScans,
      personDocs,
    },
  }
}

export async function getScanningEntriesAsync(params: ScanningQueryParams = {}) {
  try {
    const admin = createAdminClient()
    if (admin) {
      const { data, error } = await admin
        .from('crm_scanning_entries')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1000)
      if (!error && Array.isArray(data)) {
        return computeScanningResult(data as ScanningEntry[], params)
      }
    }
  } catch {
    // fallback to local JSON
  }
  return computeScanningResult(loadLocal(), params)
}

export async function createScanningEntryAsync(input: {
  entry_person_name: string
  department: string
  document_name: string
  documents_scanned: number
  created_by_id?: string
}): Promise<ScanningEntry> {
  const now = new Date().toISOString()
  const year = new Date().getFullYear()
  const id = `scn-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`
  const docsCount = Math.max(1, Math.round(Number(input.documents_scanned) || 1))

  try {
    const admin = createAdminClient()
    if (admin) {
      const { count } = await admin
        .from('crm_scanning_entries')
        .select('id', { count: 'exact', head: true })
      const seq = (count || 0) + 1
      const entry: ScanningEntry = {
        id,
        scan_code: `SCN-${year}-${String(seq).padStart(4, '0')}`,
        entry_person_name: input.entry_person_name.trim(),
        department: input.department.trim(),
        document_name: input.document_name.trim(),
        documents_scanned: docsCount,
        created_by_id: input.created_by_id || '',
        created_at: now,
      }
      const { data, error } = await admin
        .from('crm_scanning_entries')
        .insert(entry)
        .select('*')
        .single()
      if (!error && data) {
        return data as ScanningEntry
      }
    }
  } catch {
    // fallback
  }

  const all = [...loadLocal()]
  const entry: ScanningEntry = {
    id,
    scan_code: `SCN-${year}-${String(all.length + 1).padStart(4, '0')}`,
    entry_person_name: input.entry_person_name.trim(),
    department: input.department.trim(),
    document_name: input.document_name.trim(),
    documents_scanned: docsCount,
    created_by_id: input.created_by_id || '',
    created_at: now,
  }
  all.unshift(entry)
  persistLocal(all)
  return entry
}

export async function deleteScanningEntryAsync(id: string): Promise<boolean> {
  try {
    const admin = createAdminClient()
    if (admin) {
      const { error } = await admin.from('crm_scanning_entries').delete().eq('id', id)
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
