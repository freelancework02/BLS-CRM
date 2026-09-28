import fs from 'fs'
import path from 'path'
import { BANKS_LIST } from './formOptions'

export interface DepartmentRecord {
  id: string
  name: string
  code: string
  head_name: string
  email: string
  phone: string
  category: string
  scope_description: string
  color: 'blue' | 'purple' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'cyan'
  status: 'ACTIVE' | 'INACTIVE'
  case_count: number
  member_count: number
  created_at: string
  updated_at: string
}

export interface BankRecord {
  id: string
  name: string
  short_code: string
  category: string
  nodal_officer: string
  email: string
  phone: string
  base_fee: number
  target_tat_hours: number
  address: string
  status: 'ACTIVE' | 'INACTIVE'
  case_count: number
  total_billed: number
  created_at: string
  updated_at: string
}

export interface DepartmentStats {
  total: number
  active: number
  inactive: number
  totalCases: number
  totalMembers: number
}

export interface BankStats {
  total: number
  active: number
  inactive: number
  totalCases: number
  totalBilled: number
  categories: Array<{ name: string; count: number }>
}

const DEPARTMENTS_FILE = path.join(process.cwd(), 'data', 'departments_master.json')
const BANKS_FILE = path.join(process.cwd(), 'data', 'banks_master.json')
const CASE_STORE_FILE = path.join(process.cwd(), 'data', 'case_store.json')

// In-memory caches
let cachedDepartments: DepartmentRecord[] | null = null
let cachedBanks: BankRecord[] | null = null

// Helper to get live case counts from case_store.json
function getLiveCaseMetrics(): { teamCounts: Record<string, number>; bankCounts: Record<string, { count: number; billed: number }> } {
  const teamCounts: Record<string, number> = {}
  const bankCounts: Record<string, { count: number; billed: number }> = {}

  try {
    if (fs.existsSync(CASE_STORE_FILE)) {
      const content = fs.readFileSync(CASE_STORE_FILE, 'utf-8')
      const store = JSON.parse(content)
      if (Array.isArray(store.inward)) {
        store.inward.forEach((item: any) => {
          if (item.team_name) {
            teamCounts[item.team_name] = (teamCounts[item.team_name] || 0) + 1
          }
          if (item.bank_name) {
            const bKey = item.bank_name.trim()
            if (!bankCounts[bKey]) {
              bankCounts[bKey] = { count: 0, billed: 0 }
            }
            bankCounts[bKey].count += 1
            bankCounts[bKey].billed += (item.bill_amount || 0)
          }
        })
      }
    }
  } catch {
    // fallback if file read fails
  }

  return { teamCounts, bankCounts }
}

// -------------------------------------------------------------
// DEFAULT SEED DATA
// -------------------------------------------------------------
const INITIAL_DEPARTMENTS: DepartmentRecord[] = [
  {
    id: 'dept-defenders',
    name: 'Defenders',
    code: 'DEF',
    head_name: 'Rahul Sharma',
    email: 'defenders@blslegal.com',
    phone: '+91 98230 11001',
    category: 'Title Scrutiny & Search Reports',
    scope_description: 'Handles 13/30-year search reports, bank LSR vetting, title clearance certificates, and encumbrance verification.',
    color: 'blue',
    status: 'ACTIVE',
    case_count: 1851,
    member_count: 9,
    created_at: '2026-01-15T09:00:00.000Z',
    updated_at: '2026-09-28T10:00:00.000Z',
  },
  {
    id: 'dept-spartans',
    name: 'Spartans',
    code: 'SPT',
    head_name: 'Vikram Deshmukh',
    email: 'spartans@blslegal.com',
    phone: '+91 98230 11002',
    category: 'Litigation & Court Proceedings',
    scope_description: 'Handles DRT, SARFAESI 13(2)/13(4) notices, commercial dispute litigation, and high-velocity recovery actions.',
    color: 'purple',
    status: 'ACTIVE',
    case_count: 1875,
    member_count: 11,
    created_at: '2026-01-15T09:00:00.000Z',
    updated_at: '2026-09-28T10:00:00.000Z',
  },
  {
    id: 'dept-aia',
    name: 'Attorney in Action',
    code: 'AIA',
    head_name: 'Adv. Sneha Kulkarni',
    email: 'aia@blslegal.com',
    phone: '+91 98230 11003',
    category: 'Legal Drafting & Documentation',
    scope_description: 'Drafts mortgage deeds, loan agreements, lease indentures, and institutional corporate vetting documents.',
    color: 'amber',
    status: 'ACTIVE',
    case_count: 749,
    member_count: 7,
    created_at: '2026-01-15T09:00:00.000Z',
    updated_at: '2026-09-28T10:00:00.000Z',
  },
  {
    id: 'dept-management',
    name: 'Management',
    code: 'MGT',
    head_name: 'Practice Director',
    email: 'management@blslegal.com',
    phone: '+91 98230 11004',
    category: 'Operations & Administration',
    scope_description: 'Strategic practice direction, executive billing audits, bank client relations, quality control, and cash diary management.',
    color: 'emerald',
    status: 'ACTIVE',
    case_count: 997,
    member_count: 5,
    created_at: '2026-01-15T09:00:00.000Z',
    updated_at: '2026-09-28T10:00:00.000Z',
  },
  {
    id: 'dept-courts',
    name: 'Courts',
    code: 'CRT',
    head_name: 'Senior Litigation Counsel',
    email: 'courts@blslegal.com',
    phone: '+91 98230 11005',
    category: 'Judicial & Tribunal Practice',
    scope_description: 'Civil Court, High Court, Consumer Dispute Redressal Commissions, and Revenue Sub-Divisional Officer representation.',
    color: 'indigo',
    status: 'ACTIVE',
    case_count: 1,
    member_count: 4,
    created_at: '2026-02-01T09:00:00.000Z',
    updated_at: '2026-09-28T10:00:00.000Z',
  },
  {
    id: 'dept-admin',
    name: 'Office & Admin',
    code: 'ADM',
    head_name: 'Office Administrator',
    email: 'admin.support@blslegal.com',
    phone: '+91 98230 11006',
    category: 'Facility & Runner Operations',
    scope_description: 'Sub-registrar runner services, revenue office inspections, physical case file intake, courier dispatch, and field runners.',
    color: 'rose',
    status: 'ACTIVE',
    case_count: 0,
    member_count: 6,
    created_at: '2026-02-10T09:00:00.000Z',
    updated_at: '2026-09-28T10:00:00.000Z',
  },
]

function categorizeBankName(name: string): string {
  const lower = name.toLowerCase()
  if (lower.includes('housing finance') || lower.includes('home finance') || lower.includes('capital') || lower.includes('fincorp') || lower.includes('finserv')) {
    return 'NBFC / Housing Finance'
  }
  if (lower.includes('small finance')) {
    return 'Small Finance Bank'
  }
  const publicBanks = [
    'state bank', 'central bank', 'bank of india', 'bank of baroda', 'bank of maharashtra',
    'canara', 'indian bank', 'indian overseas', 'punjab national', 'punjab & sind', 'uco', 'union bank', 'prathama'
  ]
  if (publicBanks.some(pb => lower.includes(pb))) {
    return 'Public Sector Bank'
  }
  const privateBanks = [
    'hdfc', 'icici', 'axis', 'kotak', 'indusind', 'yes bank', 'federal bank', 'idfc', 'bandhan',
    'dbs', 'dcb', 'rbl', 'karur vysya', 'karnataka bank', 'standard chartered', 'south indian'
  ]
  if (privateBanks.some(pb => lower.includes(pb))) {
    return 'Private Sector Bank'
  }
  return 'Financial Institution'
}

function deriveShortCode(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .split(/\s+/)
    .slice(0, 3)
    .map(w => w[0]?.toUpperCase() || '')
    .join('')
}

function generateInitialBanks(): BankRecord[] {
  const { bankCounts } = getLiveCaseMetrics()
  const now = new Date().toISOString()

  return BANKS_LIST.map((bName, idx) => {
    const cleanName = bName.trim()
    const cat = categorizeBankName(cleanName)
    const metrics = bankCounts[cleanName] || { count: 0, billed: 0 }
    const code = deriveShortCode(cleanName) || `BNK${idx + 1}`
    const isPublic = cat === 'Public Sector Bank'

    return {
      id: `bank-${idx + 1}-${code.toLowerCase()}`,
      name: cleanName,
      short_code: code,
      category: cat,
      nodal_officer: `Nodal Desk (${code})`,
      email: `${code.toLowerCase()}.legal@institution.org`,
      phone: `+91 99000 ${String(1000 + idx).slice(0, 5)}`,
      base_fee: isPublic ? 1500 : 1200,
      target_tat_hours: isPublic ? 72 : 48,
      address: 'Zonal / Regional Legal Operations Hub',
      status: 'ACTIVE',
      case_count: metrics.count,
      total_billed: metrics.billed || (metrics.count * (isPublic ? 1500 : 1200)),
      created_at: now,
      updated_at: now,
    }
  })
}

// -------------------------------------------------------------
// LOAD & SAVE STORES
// -------------------------------------------------------------
function loadDepartments(): DepartmentRecord[] {
  if (cachedDepartments) return cachedDepartments

  try {
    if (fs.existsSync(DEPARTMENTS_FILE)) {
      const raw = fs.readFileSync(DEPARTMENTS_FILE, 'utf-8')
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedDepartments = parsed
        // Refresh live case count
        const { teamCounts } = getLiveCaseMetrics()
        cachedDepartments.forEach(d => {
          if (teamCounts[d.name] !== undefined) {
            d.case_count = teamCounts[d.name]
          }
        })
        return cachedDepartments
      }
    }
  } catch (err) {
    console.error('Error reading departments master file:', err)
  }

  // Seed default
  cachedDepartments = [...INITIAL_DEPARTMENTS]
  const { teamCounts } = getLiveCaseMetrics()
  cachedDepartments.forEach(d => {
    if (teamCounts[d.name] !== undefined) {
      d.case_count = teamCounts[d.name]
    }
  })
  saveDepartments(cachedDepartments)
  return cachedDepartments
}

function saveDepartments(list: DepartmentRecord[]) {
  try {
    const dir = path.dirname(DEPARTMENTS_FILE)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(DEPARTMENTS_FILE, JSON.stringify(list, null, 2), 'utf-8')
    cachedDepartments = list
  } catch (err) {
    console.error('Error writing departments master file:', err)
  }
}

function loadBanks(): BankRecord[] {
  if (cachedBanks) return cachedBanks

  try {
    if (fs.existsSync(BANKS_FILE)) {
      const raw = fs.readFileSync(BANKS_FILE, 'utf-8')
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedBanks = parsed
        // Sync live case count
        const { bankCounts } = getLiveCaseMetrics()
        cachedBanks.forEach(b => {
          if (bankCounts[b.name]) {
            b.case_count = bankCounts[b.name].count
            b.total_billed = bankCounts[b.name].billed
          }
        })
        return cachedBanks
      }
    }
  } catch (err) {
    console.error('Error reading banks master file:', err)
  }

  // Seed initial banks
  cachedBanks = generateInitialBanks()
  saveBanks(cachedBanks)
  return cachedBanks
}

function saveBanks(list: BankRecord[]) {
  try {
    const dir = path.dirname(BANKS_FILE)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(BANKS_FILE, JSON.stringify(list, null, 2), 'utf-8')
    cachedBanks = list
  } catch (err) {
    console.error('Error writing banks master file:', err)
  }
}

// -------------------------------------------------------------
// DEPARTMENT CRUD OPERATIONS
// -------------------------------------------------------------
export function getDepartments(params?: {
  search?: string
  status?: string
  category?: string
}): DepartmentRecord[] {
  let list = loadDepartments()
  const { teamCounts } = getLiveCaseMetrics()

  // Always keep case count live
  list = list.map(d => ({
    ...d,
    case_count: teamCounts[d.name] !== undefined ? teamCounts[d.name] : d.case_count,
  }))

  if (params?.search) {
    const q = params.search.toLowerCase().trim()
    list = list.filter(
      d =>
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.head_name.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
    )
  }

  if (params?.status && params.status !== 'all') {
    list = list.filter(d => d.status === params.status?.toUpperCase())
  }

  if (params?.category && params.category !== 'all') {
    list = list.filter(d => d.category.toLowerCase() === params.category?.toLowerCase())
  }

  return list
}

export function getDepartmentById(id: string): DepartmentRecord | null {
  const list = loadDepartments()
  return list.find(d => d.id === id) || null
}

export function createDepartment(
  data: Omit<DepartmentRecord, 'id' | 'created_at' | 'updated_at' | 'case_count'>
): DepartmentRecord {
  const list = loadDepartments()
  const now = new Date().toISOString()
  const slug = data.name.toLowerCase().replace(/[^a-z0-9]/g, '-')
  const id = `dept-${slug}-${Date.now().toString().slice(-4)}`

  const newDept: DepartmentRecord = {
    ...data,
    id,
    case_count: 0,
    member_count: data.member_count || 1,
    created_at: now,
    updated_at: now,
  }

  list.push(newDept)
  saveDepartments(list)
  return newDept
}

export function updateDepartment(
  id: string,
  data: Partial<Omit<DepartmentRecord, 'id' | 'created_at'>>
): DepartmentRecord | null {
  const list = loadDepartments()
  const idx = list.findIndex(d => d.id === id)
  if (idx === -1) return null

  const updated: DepartmentRecord = {
    ...list[idx],
    ...data,
    updated_at: new Date().toISOString(),
  }

  list[idx] = updated
  saveDepartments(list)
  return updated
}

export function deleteDepartment(id: string): boolean {
  const list = loadDepartments()
  const idx = list.findIndex(d => d.id === id)
  if (idx === -1) return false

  list.splice(idx, 1)
  saveDepartments(list)
  return true
}

export function toggleDepartmentStatus(id: string): DepartmentRecord | null {
  const list = loadDepartments()
  const dept = list.find(d => d.id === id)
  if (!dept) return null

  dept.status = dept.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
  dept.updated_at = new Date().toISOString()
  saveDepartments(list)
  return dept
}

export function getDepartmentStats(): DepartmentStats {
  const list = loadDepartments()
  const { teamCounts } = getLiveCaseMetrics()

  let totalCases = 0
  let totalMembers = 0
  let active = 0

  list.forEach(d => {
    const cases = teamCounts[d.name] !== undefined ? teamCounts[d.name] : (d.case_count || 0)
    totalCases += cases
    totalMembers += d.member_count || 0
    if (d.status === 'ACTIVE') active += 1
  })

  return {
    total: list.length,
    active,
    inactive: list.length - active,
    totalCases,
    totalMembers,
  }
}

// -------------------------------------------------------------
// BANK CRUD OPERATIONS
// -------------------------------------------------------------
export function getBanks(params?: {
  search?: string
  status?: string
  category?: string
  page?: number
  pageSize?: number
}): { banks: BankRecord[]; total: number; page: number; pageSize: number; totalPages: number } {
  let list = loadBanks()
  const { bankCounts } = getLiveCaseMetrics()

  // Always keep metrics live
  list = list.map(b => {
    const live = bankCounts[b.name]
    return {
      ...b,
      case_count: live ? live.count : b.case_count,
      total_billed: live ? live.billed : b.total_billed,
    }
  })

  if (params?.search) {
    const q = params.search.toLowerCase().trim()
    list = list.filter(
      b =>
        b.name.toLowerCase().includes(q) ||
        b.short_code.toLowerCase().includes(q) ||
        b.nodal_officer.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
    )
  }

  if (params?.status && params.status !== 'all') {
    list = list.filter(b => b.status === params.status?.toUpperCase())
  }

  if (params?.category && params.category !== 'all') {
    list = list.filter(b => b.category.toLowerCase() === params.category?.toLowerCase())
  }

  // Sort by case count desc then name
  list.sort((a, b) => b.case_count - a.case_count || a.name.localeCompare(b.name))

  const total = list.length
  const page = Math.max(1, params?.page || 1)
  const pageSize = Math.max(1, params?.pageSize || 15)
  const totalPages = Math.ceil(total / pageSize)
  const start = (page - 1) * pageSize
  const paginated = list.slice(start, start + pageSize)

  return {
    banks: paginated,
    total,
    page,
    pageSize,
    totalPages,
  }
}

export function getBankById(id: string): BankRecord | null {
  const list = loadBanks()
  return list.find(b => b.id === id) || null
}

export function createBank(
  data: Omit<BankRecord, 'id' | 'created_at' | 'updated_at' | 'case_count' | 'total_billed'>
): BankRecord {
  const list = loadBanks()
  const now = new Date().toISOString()
  const slug = data.short_code.toLowerCase().replace(/[^a-z0-9]/g, '') || 'bnk'
  const id = `bank-${slug}-${Date.now().toString().slice(-4)}`

  const newBank: BankRecord = {
    ...data,
    id,
    case_count: 0,
    total_billed: 0,
    created_at: now,
    updated_at: now,
  }

  list.unshift(newBank)
  saveBanks(list)
  return newBank
}

export function updateBank(
  id: string,
  data: Partial<Omit<BankRecord, 'id' | 'created_at'>>
): BankRecord | null {
  const list = loadBanks()
  const idx = list.findIndex(b => b.id === id)
  if (idx === -1) return null

  const updated: BankRecord = {
    ...list[idx],
    ...data,
    updated_at: new Date().toISOString(),
  }

  list[idx] = updated
  saveBanks(list)
  return updated
}

export function deleteBank(id: string): boolean {
  const list = loadBanks()
  const idx = list.findIndex(b => b.id === id)
  if (idx === -1) return false

  list.splice(idx, 1)
  saveBanks(list)
  return true
}

export function toggleBankStatus(id: string): BankRecord | null {
  const list = loadBanks()
  const bank = list.find(b => b.id === id)
  if (!bank) return null

  bank.status = bank.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
  bank.updated_at = new Date().toISOString()
  saveBanks(list)
  return bank
}

export function getBankStats(): BankStats {
  const list = loadBanks()
  const { bankCounts } = getLiveCaseMetrics()

  let totalCases = 0
  let totalBilled = 0
  let active = 0
  const catMap: Record<string, number> = {}

  list.forEach(b => {
    const live = bankCounts[b.name]
    const cases = live ? live.count : (b.case_count || 0)
    const billed = live ? live.billed : (b.total_billed || 0)

    totalCases += cases
    totalBilled += billed
    if (b.status === 'ACTIVE') active += 1

    const cat = b.category || 'Other'
    catMap[cat] = (catMap[cat] || 0) + 1
  })

  const categories = Object.entries(catMap).map(([name, count]) => ({ name, count }))

  return {
    total: list.length,
    active,
    inactive: list.length - active,
    totalCases,
    totalBilled,
    categories,
  }
}
