import fs from 'fs'
import path from 'path'

export type CashPaymentMode = 'Cash' | 'UPI / Online' | 'Cheque' | 'Bank Transfer'

export interface CashDiaryEntry {
  id: string
  voucher_no: string            // e.g. CD-20260928-001
  entry_date: string            // YYYY-MM-DD
  entry_time: string            // HH:mm
  amount: number                // Amount in INR
  given_to_name: string         // Person name who received the cash
  given_to_team: string         // Team (Defenders, Spartans, Attorney in Action, Management, Scriptus, Office & Admin, External Vendor)
  given_to_role?: string        // Advocate, Field Officer, Runner, Clerk, Vendor
  expense_category: string      // Purpose / Reason category
  payment_mode: CashPaymentMode // Cash, UPI, etc.
  linked_case_code?: string     // Optional case reference
  given_by_name: string         // Cashier / Authorizer giving money
  remarks: string               // Details / reason
  receipt_voucher_ref?: string  // Physical receipt or UTR
  created_at: string
}

export interface CashDiaryStats {
  todayTotal: number
  todayCount: number
  monthTotal: number
  monthCount: number
  allTimeTotal: number
  allTimeCount: number
  teamBreakdown: Array<{
    team: string
    totalAmount: number
    count: number
    percentage: number
  }>
  categoryBreakdown: Array<{
    category: string
    totalAmount: number
    count: number
    percentage: number
  }>
  paymentModeBreakdown: Array<{
    mode: string
    totalAmount: number
    count: number
  }>
}

export interface CashDiaryQueryParams {
  page?: number
  pageSize?: number
  query?: string
  team?: string
  category?: string
  paymentMode?: string
  dateFilter?: 'today' | 'yesterday' | 'this_week' | 'this_month' | 'custom' | 'all'
  startDate?: string
  endDate?: string
}

const STORE_PATH = path.join(process.cwd(), 'data', 'cash_diary_store.json')

let cachedEntries: CashDiaryEntry[] | null = null
let lastMtime = 0

// Seed initial realistic law firm cash records
const SEED_ENTRIES: CashDiaryEntry[] = [
  {
    id: 'cd-101',
    voucher_no: 'CD-20260928-001',
    entry_date: '2026-09-28',
    entry_time: '10:15',
    amount: 1500,
    given_to_name: 'Adv. Priyanka Nikam',
    given_to_team: 'Defenders',
    given_to_role: 'Advocate',
    expense_category: 'Search Fee (Govt Sub-Registrar)',
    payment_mode: 'Cash',
    linked_case_code: '2026/BLS/1042',
    given_by_name: 'BLS Admin',
    remarks: 'Government sub-registrar receipt fee for 30-year index search for Chola HL case',
    receipt_voucher_ref: 'SRO-PUN-7721',
    created_at: '2026-09-28T10:15:00.000Z',
  },
  {
    id: 'cd-102',
    voucher_no: 'CD-20260928-002',
    entry_date: '2026-09-28',
    entry_time: '11:45',
    amount: 350,
    given_to_name: 'Santosh Runner',
    given_to_team: 'Office & Admin',
    given_to_role: 'Office Boy / Runner',
    expense_category: 'Field Conveyance / Fuel',
    payment_mode: 'Cash',
    linked_case_code: '',
    given_by_name: 'BLS Admin',
    remarks: 'Bike fuel & parking for dispatching 12 urgent LSR reports to Piramal Capital & SBI branches',
    receipt_voucher_ref: 'PET-642',
    created_at: '2026-09-28T11:45:00.000Z',
  },
  {
    id: 'cd-103',
    voucher_no: 'CD-20260928-003',
    entry_date: '2026-09-28',
    entry_time: '14:20',
    amount: 2800,
    given_to_name: 'Adv. Mansi Medhe',
    given_to_team: 'Defenders',
    given_to_role: 'Advocate',
    expense_category: 'Court Fees & Stamping',
    payment_mode: 'UPI / Online',
    linked_case_code: '2026/BLS/0988',
    given_by_name: 'Rahul Sharma',
    remarks: 'District Court physical stamp duty & filing affidavit fees for applicant objection',
    receipt_voucher_ref: 'UPI-98441203',
    created_at: '2026-09-28T14:20:00.000Z',
  },
  {
    id: 'cd-104',
    voucher_no: 'CD-20260927-001',
    entry_date: '2026-09-27',
    entry_time: '12:10',
    amount: 950,
    given_to_name: 'Balaji Xerox & Printers',
    given_to_team: 'External Vendor',
    given_to_role: 'Vendor',
    expense_category: 'Stationery, Xerox & Printing',
    payment_mode: 'Cash',
    linked_case_code: '',
    given_by_name: 'Amit Kumar',
    remarks: 'High-speed booklet binding & color copying of 380 pages title search documents',
    receipt_voucher_ref: 'INV-4410',
    created_at: '2026-09-27T12:10:00.000Z',
  },
  {
    id: 'cd-105',
    voucher_no: 'CD-20260927-002',
    entry_date: '2026-09-27',
    entry_time: '16:30',
    amount: 4500,
    given_to_name: 'Adv. Nisha Tap',
    given_to_team: 'Spartans',
    given_to_role: 'Advocate',
    expense_category: 'Paper Notice & Publication',
    payment_mode: 'Bank Transfer',
    linked_case_code: '2026/BLS/1105',
    given_by_name: 'BLS Admin',
    remarks: 'Public notice publication charge in Daily Sakal & Indian Express for mortgaged property',
    receipt_voucher_ref: 'NEFT-AXIS-9921',
    created_at: '2026-09-27T16:30:00.000Z',
  },
  {
    id: 'cd-106',
    voucher_no: 'CD-20260926-001',
    entry_date: '2026-09-26',
    entry_time: '11:00',
    amount: 600,
    given_to_name: 'Adv. Ashwini Katole',
    given_to_team: 'Defenders',
    given_to_role: 'Advocate',
    expense_category: 'Field Conveyance / Fuel',
    payment_mode: 'Cash',
    linked_case_code: '2026/BLS/1077',
    given_by_name: 'Rahul Sharma',
    remarks: 'Auto fare to Haveli Tehsil office for mutation extract (7/12 & 8A) inspection',
    receipt_voucher_ref: '',
    created_at: '2026-09-26T11:00:00.000Z',
  },
  {
    id: 'cd-107',
    voucher_no: 'CD-20260925-001',
    entry_date: '2026-09-25',
    entry_time: '15:15',
    amount: 720,
    given_to_name: 'Sagar Refreshments',
    given_to_team: 'Office & Admin',
    given_to_role: 'Vendor',
    expense_category: 'Client Hospitality & Refreshments',
    payment_mode: 'UPI / Online',
    linked_case_code: '',
    given_by_name: 'BLS Admin',
    remarks: 'Tea, high tea snacks for Central Bank of India chief zonal manager audit team visit',
    receipt_voucher_ref: 'UPI-TEA-418',
    created_at: '2026-09-25T15:15:00.000Z',
  },
  {
    id: 'cd-108',
    voucher_no: 'CD-20260924-001',
    entry_date: '2026-09-24',
    entry_time: '14:00',
    amount: 3200,
    given_to_name: 'Adv. Sachin Deshmukh',
    given_to_team: 'Attorney in Action',
    given_to_role: 'Advocate',
    expense_category: 'Court Fees & Stamping',
    payment_mode: 'Cash',
    linked_case_code: '2026/BLS/0912',
    given_by_name: 'BLS Admin',
    remarks: 'High court caveat application fee and process server fee',
    receipt_voucher_ref: 'HC-REC-0091',
    created_at: '2026-09-24T14:00:00.000Z',
  },
  {
    id: 'cd-109',
    voucher_no: 'CD-20260923-001',
    entry_date: '2026-09-23',
    entry_time: '12:30',
    amount: 1100,
    given_to_name: 'Deepak Clerk',
    given_to_team: 'Management',
    given_to_role: 'Clerk',
    expense_category: 'Office Maintenance & Sundry',
    payment_mode: 'Cash',
    linked_case_code: '',
    given_by_name: 'BLS Admin',
    remarks: 'Purchase of legal ledger file folders, stapler pins, green tags, and punch machine',
    receipt_voucher_ref: 'BILL-8812',
    created_at: '2026-09-23T12:30:00.000Z',
  },
  {
    id: 'cd-110',
    voucher_no: 'CD-20260922-001',
    entry_date: '2026-09-22',
    entry_time: '16:00',
    amount: 5000,
    given_to_name: 'Adv. Priyanka Baviskar',
    given_to_team: 'Spartans',
    given_to_role: 'Advocate',
    expense_category: 'Advocate Expense Advance',
    payment_mode: 'Bank Transfer',
    linked_case_code: '2026/BLS/1140',
    given_by_name: 'BLS Admin',
    remarks: 'Advance cash imprest for outstation property search at Satara Sub-Registrar office',
    receipt_voucher_ref: 'IMPS-2026-SAT',
    created_at: '2026-09-22T16:00:00.000Z',
  },
]

function loadStore(): CashDiaryEntry[] {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const stats = fs.statSync(STORE_PATH)
      if (cachedEntries && stats.mtimeMs === lastMtime) {
        return cachedEntries
      }
      const raw = fs.readFileSync(STORE_PATH, 'utf-8')
      cachedEntries = JSON.parse(raw)
      lastMtime = stats.mtimeMs
      return cachedEntries!
    }
  } catch (err) {
    console.error('Failed to read cash diary store:', err)
  }

  // First time initialization with seed
  if (!cachedEntries) {
    cachedEntries = [...SEED_ENTRIES]
    persistStore()
  }

  return cachedEntries
}

function persistStore() {
  if (!cachedEntries) return
  try {
    const dir = path.dirname(STORE_PATH)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(STORE_PATH, JSON.stringify(cachedEntries, null, 2), 'utf-8')
    lastMtime = fs.statSync(STORE_PATH).mtimeMs
  } catch (err) {
    console.error('Failed to persist cash diary store:', err)
  }
}

/**
 * Returns the next available voucher number for a given date (e.g. CD-20260928-004)
 */
export function generateNextVoucherNo(dateStr?: string): string {
  const entries = loadStore()
  const d = dateStr || new Date().toISOString().split('T')[0]
  const cleanDate = d.replace(/-/g, '')
  const prefix = `CD-${cleanDate}-`

  const existingSeq = entries
    .filter((e) => e.voucher_no && e.voucher_no.startsWith(prefix))
    .map((e) => {
      const parts = e.voucher_no.split('-')
      const num = parseInt(parts[2] || '0', 10)
      return isNaN(num) ? 0 : num
    })

  const maxSeq = existingSeq.length > 0 ? Math.max(...existingSeq) : 0
  const nextSeq = String(maxSeq + 1).padStart(3, '0')
  return `${prefix}${nextSeq}`
}

/**
 * Inserts a new cash diary entry with auto-voucher generation and persistence
 */
export function addCashDiaryEntry(
  entryData: Omit<CashDiaryEntry, 'id' | 'voucher_no' | 'created_at'> & { voucher_no?: string }
): CashDiaryEntry {
  const entries = loadStore()

  const entryDate = entryData.entry_date || new Date().toISOString().split('T')[0]
  const entryTime = entryData.entry_time || new Date().toTimeString().slice(0, 5)
  const voucher_no = entryData.voucher_no || generateNextVoucherNo(entryDate)

  const newEntry: CashDiaryEntry = {
    ...entryData,
    id: `cd-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    voucher_no,
    entry_date: entryDate,
    entry_time: entryTime,
    amount: Number(entryData.amount) || 0,
    created_at: new Date().toISOString(),
  }

  // Prepend to top of diary
  entries.unshift(newEntry)
  persistStore()

  return newEntry
}

/**
 * Deletes a cash diary entry by ID
 */
export function deleteCashDiaryEntry(id: string): boolean {
  const entries = loadStore()
  const idx = entries.findIndex((e) => e.id === id)
  if (idx !== -1) {
    entries.splice(idx, 1)
    persistStore()
    return true
  }
  return false
}

/**
 * Retrieves paginated, filtered cash diary entries
 */
export function getCashDiaryEntries(params: CashDiaryQueryParams = {}) {
  const entries = loadStore()
  const {
    page = 1,
    pageSize = 20,
    query = '',
    team = '',
    category = '',
    paymentMode = '',
    dateFilter = 'all',
    startDate = '',
    endDate = '',
  } = params

  const q = query.trim().toLowerCase()
  const todayStr = new Date().toISOString().split('T')[0]
  
  // Calculate yesterday
  const yDate = new Date()
  yDate.setDate(yDate.getDate() - 1)
  const yesterdayStr = yDate.toISOString().split('T')[0]

  // Calculate 7 days ago
  const weekDate = new Date()
  weekDate.setDate(weekDate.getDate() - 7)
  const weekAgoStr = weekDate.toISOString().split('T')[0]

  // Calculate month start
  const now = new Date()
  const monthStartStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`

  const filtered = entries.filter((item) => {
    // 1. Text search across Person Name, Voucher No, Remarks, Case Code, Given By
    if (q) {
      const match =
        item.given_to_name.toLowerCase().includes(q) ||
        item.voucher_no.toLowerCase().includes(q) ||
        item.remarks.toLowerCase().includes(q) ||
        (item.linked_case_code && item.linked_case_code.toLowerCase().includes(q)) ||
        item.given_by_name.toLowerCase().includes(q) ||
        (item.receipt_voucher_ref && item.receipt_voucher_ref.toLowerCase().includes(q))
      if (!match) return false
    }

    // 2. Team filter
    if (team && team !== 'all') {
      if (item.given_to_team.toLowerCase() !== team.toLowerCase()) return false
    }

    // 3. Category filter
    if (category && category !== 'all') {
      if (item.expense_category.toLowerCase() !== category.toLowerCase()) return false
    }

    // 4. Payment mode filter
    if (paymentMode && paymentMode !== 'all') {
      if (item.payment_mode.toLowerCase() !== paymentMode.toLowerCase()) return false
    }

    // 5. Date filter
    if (dateFilter === 'today') {
      if (item.entry_date !== todayStr) return false
    } else if (dateFilter === 'yesterday') {
      if (item.entry_date !== yesterdayStr) return false
    } else if (dateFilter === 'this_week') {
      if (item.entry_date < weekAgoStr) return false
    } else if (dateFilter === 'this_month') {
      if (item.entry_date < monthStartStr) return false
    } else if (dateFilter === 'custom') {
      if (startDate && item.entry_date < startDate) return false
      if (endDate && item.entry_date > endDate) return false
    }

    return true
  })

  // Sort by entry_date descending, then entry_time descending
  filtered.sort((a, b) => {
    const da = `${a.entry_date} ${a.entry_time}`
    const db = `${b.entry_date} ${b.entry_time}`
    return db.localeCompare(da)
  })

  const totalCount = filtered.length
  const totalPages = Math.ceil(totalCount / pageSize)
  const from = (page - 1) * pageSize
  const paginated = filtered.slice(from, from + pageSize)

  // Compute total sum of currently filtered entries
  const totalAmountFiltered = filtered.reduce((acc, curr) => acc + (curr.amount || 0), 0)

  return {
    records: paginated,
    totalCount,
    totalPages,
    currentPage: page,
    pageSize,
    totalAmountFiltered,
  }
}

/**
 * Computes high-level analytics, team distribution, and category summaries for Cash Diary
 */
export function getCashDiaryStats(teamScope?: string | null): CashDiaryStats {
  const all = loadStore()
  const todayStr = new Date().toISOString().split('T')[0]
  const now = new Date()
  const monthStartStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`

  const entries = teamScope
    ? all.filter((e) => e.given_to_team.toLowerCase() === teamScope.toLowerCase())
    : all

  let todayTotal = 0
  let todayCount = 0
  let monthTotal = 0
  let monthCount = 0
  let allTimeTotal = 0
  const allTimeCount = entries.length

  const teamMap: Record<string, { amount: number; count: number }> = {}
  const categoryMap: Record<string, { amount: number; count: number }> = {}
  const modeMap: Record<string, { amount: number; count: number }> = {}

  entries.forEach((item) => {
    const amt = Number(item.amount) || 0
    allTimeTotal += amt

    if (item.entry_date === todayStr) {
      todayTotal += amt
      todayCount += 1
    }

    if (item.entry_date >= monthStartStr) {
      monthTotal += amt
      monthCount += 1
    }

    // Team breakdown
    const t = item.given_to_team || 'Other'
    if (!teamMap[t]) teamMap[t] = { amount: 0, count: 0 }
    teamMap[t].amount += amt
    teamMap[t].count += 1

    // Category breakdown
    const c = item.expense_category || 'Miscellaneous'
    if (!categoryMap[c]) categoryMap[c] = { amount: 0, count: 0 }
    categoryMap[c].amount += amt
    categoryMap[c].count += 1

    // Mode breakdown
    const m = item.payment_mode || 'Cash'
    if (!modeMap[m]) modeMap[m] = { amount: 0, count: 0 }
    modeMap[m].amount += amt
    modeMap[m].count += 1
  })

  const teamBreakdown = Object.entries(teamMap).map(([team, val]) => ({
    team,
    totalAmount: val.amount,
    count: val.count,
    percentage: allTimeTotal > 0 ? Number(((val.amount / allTimeTotal) * 100).toFixed(1)) : 0,
  })).sort((a, b) => b.totalAmount - a.totalAmount)

  const categoryBreakdown = Object.entries(categoryMap).map(([category, val]) => ({
    category,
    totalAmount: val.amount,
    count: val.count,
    percentage: allTimeTotal > 0 ? Number(((val.amount / allTimeTotal) * 100).toFixed(1)) : 0,
  })).sort((a, b) => b.totalAmount - a.totalAmount)

  const paymentModeBreakdown = Object.entries(modeMap).map(([mode, val]) => ({
    mode,
    totalAmount: val.amount,
    count: val.count,
  })).sort((a, b) => b.totalAmount - a.totalAmount)

  return {
    todayTotal,
    todayCount,
    monthTotal,
    monthCount,
    allTimeTotal,
    allTimeCount,
    teamBreakdown,
    categoryBreakdown,
    paymentModeBreakdown,
  }
}
