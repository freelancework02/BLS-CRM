import fs from 'fs'
import path from 'path'

export interface PossessionCase {
  id: string
  unique_code: string
  status_bucket: 'ACTIVE' | 'ARCHIVE'
  bank_name: string
  branch: string
  borrower_name: string
  property_details: string
  loan_amount: string
  outstanding_amount: string
  loan_amount_num: number
  outstanding_num: number
  petition_filed: boolean
  date_of_filing: string
  case_number: string
  court_order: boolean
  court_order_date: string
  partial_bill: string
  partial_bill_paid_date: string
  is_settled_after_order: boolean
  date_of_settlement: string
  commissioner_fees_paid: boolean
  commissioner_fees_date: string
  commissioner_fees_amount: number
  court_fees_paid_by: string
  pursis_for_writ: boolean
  pursis_for_writ_date: string
  writ_received: boolean
  writ_received_date: string
  notice_to_borrower: boolean
  notice_to_borrower_date: string
  police_bhatta_paid?: boolean
  police_bhatta_amount?: number
  police_bhatta_date?: string
  possession_date: string
  final_bill: string
  final_bill_number?: string
  final_bill_status?: string
  final_bill_paid_date?: string
  panchnama_report: boolean
  panchnama_report_date: string
  is_case_settled: boolean
  created_at: string
}

export interface PossessionStats {
  totalCases: number
  activeCases: number
  archiveCases: number
  courtOrdersPassed: number
  courtOrdersPending: number
  writsReceived: number
  possessionsExecuted: number
  casesSettled: number
  totalLoanExposure: number
  totalNpaOutstanding: number
  bankBreakdown: Array<{
    bank: string
    count: number
    ordersPassed: number
    outstanding: number
  }>
}

interface PossessionStoreFile {
  company_entity: string
  company_name: string
  total_cases: number
  banks: string[]
  branches: string[]
  cases: PossessionCase[]
}

const STORE_PATH = path.join(process.cwd(), 'data', 'possession_tracker_store.json')

let cachedStore: PossessionStoreFile | null = null
let lastMtime = 0

function loadStore(): PossessionStoreFile {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const stats = fs.statSync(STORE_PATH)
      if (cachedStore && stats.mtimeMs === lastMtime) {
        return cachedStore
      }
      const raw = fs.readFileSync(STORE_PATH, 'utf-8')
      cachedStore = JSON.parse(raw)
      lastMtime = stats.mtimeMs
      return cachedStore!
    }
  } catch (err) {
    console.error('Failed to load possession store:', err)
  }

  if (cachedStore) return cachedStore
  cachedStore = {
    company_entity: 'BLS_ENFORCEMENT',
    company_name: 'BLS Enforcement Private Limited',
    total_cases: 0,
    banks: [],
    branches: [],
    cases: [],
  }
  return cachedStore
}

function persistStore() {
  if (!cachedStore) return
  try {
    cachedStore.total_cases = cachedStore.cases.length
    const dir = path.dirname(STORE_PATH)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(STORE_PATH, JSON.stringify(cachedStore, null, 2), 'utf-8')
    lastMtime = fs.statSync(STORE_PATH).mtimeMs
  } catch (err) {
    console.error('Failed to persist possession store:', err)
  }
}

export interface PossessionQueryParams {
  page?: number
  pageSize?: number
  search?: string
  bank?: string
  branch?: string
  stage?: string      // 'all' | 'order_pending' | 'order_passed' | 'writ_received' | 'possession_done' | 'settled'
  statusBucket?: string // 'all' | 'ACTIVE' | 'ARCHIVE'
}

export function getPossessionCases({
  page = 1,
  pageSize = 20,
  search = '',
  bank = '',
  branch = '',
  stage = 'all',
  statusBucket = 'all',
}: PossessionQueryParams) {
  const store = loadStore()
  const q = search.trim().toLowerCase()
  const bnk = bank.trim().toLowerCase()
  const brn = branch.trim().toLowerCase()

  const filtered = store.cases.filter((c) => {
    // 1. Status bucket
    if (statusBucket && statusBucket !== 'all') {
      if (c.status_bucket !== statusBucket) return false
    }

    // 2. Bank filter
    if (bnk && bnk !== 'all') {
      if ((c.bank_name || '').toLowerCase() !== bnk) return false
    }

    // 3. Branch filter
    if (brn && brn !== 'all') {
      if ((c.branch || '').toLowerCase() !== brn) return false
    }

    // 4. Stage filter
    if (stage && stage !== 'all') {
      if (stage === 'order_pending' && c.court_order) return false
      if (stage === 'order_passed' && (!c.court_order || c.writ_received)) return false
      if (stage === 'writ_received' && (!c.writ_received || c.possession_date)) return false
      if (stage === 'possession_done' && !c.possession_date && !c.panchnama_report) return false
      if (stage === 'settled' && !c.is_case_settled && !c.is_settled_after_order) return false
    }

    // 5. Search query
    if (q) {
      const matchBorrower = (c.borrower_name || '').toLowerCase().includes(q)
      const matchCode = (c.case_number || '').toLowerCase().includes(q) || (c.unique_code || '').toLowerCase().includes(q)
      const matchProperty = (c.property_details || '').toLowerCase().includes(q)
      const matchBank = (c.bank_name || '').toLowerCase().includes(q)
      const matchBranch = (c.branch || '').toLowerCase().includes(q)
      if (!matchBorrower && !matchCode && !matchProperty && !matchBank && !matchBranch) {
        return false
      }
    }

    return true
  })

  const totalCount = filtered.length
  const totalPages = Math.ceil(totalCount / pageSize) || 1
  const from = (page - 1) * pageSize
  const records = filtered.slice(from, from + pageSize)

  return {
    records,
    totalCount,
    totalPages,
    currentPage: page,
    pageSize,
  }
}

export function getPossessionStats(): PossessionStats {
  const store = loadStore()
  let courtOrdersPassed = 0
  let courtOrdersPending = 0
  let writsReceived = 0
  let possessionsExecuted = 0
  let casesSettled = 0
  let totalLoanExposure = 0
  let totalNpaOutstanding = 0
  let activeCases = 0
  let archiveCases = 0

  const bankMap = new Map<string, { count: number; ordersPassed: number; outstanding: number }>()

  store.cases.forEach((c) => {
    if (c.status_bucket === 'ACTIVE') activeCases++
    else archiveCases++

    if (c.court_order) courtOrdersPassed++
    else courtOrdersPending++

    if (c.writ_received) writsReceived++
    if (c.possession_date || c.panchnama_report) possessionsExecuted++
    if (c.is_case_settled || c.is_settled_after_order) casesSettled++

    totalLoanExposure += (c.loan_amount_num || 0)
    totalNpaOutstanding += (c.outstanding_num || 0)

    const bName = c.bank_name || 'Other Institution'
    if (!bankMap.has(bName)) {
      bankMap.set(bName, { count: 0, ordersPassed: 0, outstanding: 0 })
    }
    const bData = bankMap.get(bName)!
    bData.count++
    if (c.court_order) bData.ordersPassed++
    bData.outstanding += (c.outstanding_num || 0)
  })

  const bankBreakdown = Array.from(bankMap.entries())
    .map(([bank, data]) => ({
      bank,
      count: data.count,
      ordersPassed: data.ordersPassed,
      outstanding: Math.round(data.outstanding),
    }))
    .sort((a, b) => b.count - a.count)

  return {
    totalCases: store.cases.length,
    activeCases,
    archiveCases,
    courtOrdersPassed,
    courtOrdersPending,
    writsReceived,
    possessionsExecuted,
    casesSettled,
    totalLoanExposure: Math.round(totalLoanExposure),
    totalNpaOutstanding: Math.round(totalNpaOutstanding),
    bankBreakdown,
  }
}

export function getPossessionCaseById(id: string): PossessionCase | null {
  const store = loadStore()
  return store.cases.find((c) => c.id === id || c.unique_code === id) || null
}

export function createPossessionCase(
  caseData: Omit<PossessionCase, 'id' | 'unique_code' | 'created_at'>
): PossessionCase {
  const store = loadStore()
  const now = new Date()
  const year = now.getFullYear()
  const nextSeq = store.cases.length + 1
  const unique_code = `POS-${year}-${String(nextSeq).padStart(4, '0')}`

  const cleanNum = (val: unknown) => {
    if (typeof val === 'number') return val
    if (!val) return 0.0
    const s = String(val).replace(/,/g, '').replace(/[₹Rs.\/-]/g, '').trim()
    const n = parseFloat(s)
    return isNaN(n) ? 0.0 : n
  }

  const newCase: PossessionCase = {
    ...caseData,
    id: unique_code,
    unique_code,
    loan_amount_num: cleanNum(caseData.loan_amount),
    outstanding_num: cleanNum(caseData.outstanding_amount),
    created_at: now.toISOString(),
  }

  store.cases.unshift(newCase)
  persistStore()
  return newCase
}

export function updatePossessionCase(
  id: string,
  updates: Partial<PossessionCase>
): PossessionCase | null {
  const store = loadStore()
  const idx = store.cases.findIndex((c) => c.id === id || c.unique_code === id)
  if (idx === -1) return null

  const cleanNum = (val: unknown) => {
    if (typeof val === 'number') return val
    if (!val) return 0.0
    const s = String(val).replace(/,/g, '').replace(/[₹Rs.\/-]/g, '').trim()
    const n = parseFloat(s)
    return isNaN(n) ? 0.0 : n
  }

  const existing = store.cases[idx]
  const updatedCase: PossessionCase = {
    ...existing,
    ...updates,
    loan_amount_num: updates.loan_amount !== undefined ? cleanNum(updates.loan_amount) : existing.loan_amount_num,
    outstanding_num: updates.outstanding_amount !== undefined ? cleanNum(updates.outstanding_amount) : existing.outstanding_num,
  }

  store.cases[idx] = updatedCase
  persistStore()
  return updatedCase
}

export function deletePossessionCase(id: string): boolean {
  const store = loadStore()
  const idx = store.cases.findIndex((c) => c.id === id || c.unique_code === id)
  if (idx === -1) return false
  store.cases.splice(idx, 1)
  persistStore()
  return true
}

export function getPossessionFilterOptions() {
  const store = loadStore()
  const banksSet = new Set<string>(store.banks || [])
  const branchesSet = new Set<string>(store.branches || [])

  store.cases.forEach((c) => {
    if (c.bank_name) banksSet.add(c.bank_name)
    if (c.branch) branchesSet.add(c.branch)
  })

  return {
    banks: Array.from(banksSet).sort((a, b) => a.localeCompare(b)),
    branches: Array.from(branchesSet).sort((a, b) => a.localeCompare(b)),
    stages: ['all', 'order_pending', 'order_passed', 'writ_received', 'possession_done', 'settled'],
  }
}
