import fs from 'fs'
import path from 'path'

export * from './masterTypes'
import {
  EmployeeRecord,
  EmployeeStats,
  EmployeeRole,
  CompanyEntity,
  DEFAULT_ROLE_MENUS
} from './masterTypes'

const EMPLOYEES_FILE = path.join(process.cwd(), 'data', 'employees_master.json')

let cachedEmployees: EmployeeRecord[] | null = null

// Initial seed accounts matching password.txt + real team leads
const INITIAL_EMPLOYEES: EmployeeRecord[] = [
  {
    id: 'emp-001',
    emp_code: 'BLS-001',
    full_name: 'BLS Admin',
    username: 'admin',
    email: 'admin@bls.com',
    mobile: '9000000001',
    password: 'BLS@Admin#2026',
    primary_role: 'SUPERADMIN',
    workspace: 'SUPERADMIN',
    designation: 'Managing Director & Super Admin',
    date_of_joining: '2020-01-01',
    date_of_birth: '1985-04-12',
    address: 'BLS Legal Chambers, F.C. Road, Shivajinagar, Pune - 411005',
    pan_number: 'AAAPL1234F',
    personal_email: 'admin.personal@gmail.com',
    team_name: 'Management',
    team_code: 'MGT',
    role_in_team: 'HEAD_ADMIN',
    allowed_menus: [...DEFAULT_ROLE_MENUS.SUPERADMIN],
    permissions: ['*'],
    status: 'ACTIVE',
    avatar_color: '#0F172A',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-09-28T10:00:00.000Z',
  },
  {
    id: 'emp-002',
    emp_code: 'BLS-002',
    full_name: 'Rahul Sharma',
    username: 'rahul.sharma',
    email: 'rahul.sharma@bls.com',
    mobile: '9000000002',
    password: 'BLS@Manager#2026',
    primary_role: 'PROJECT_MANAGER',
    workspace: 'PROJECT_MANAGER',
    designation: 'Senior Project Manager & Team Lead',
    date_of_joining: '2021-06-15',
    date_of_birth: '1990-08-22',
    address: 'Flat 402, Green Acres, Baner, Pune - 411045',
    pan_number: 'BSDPS4321K',
    personal_email: 'rahul.sharma.pune@gmail.com',
    team_name: 'Defenders',
    team_code: 'DEF',
    role_in_team: 'TEAM_LEAD',
    allowed_menus: [...DEFAULT_ROLE_MENUS.PROJECT_MANAGER],
    permissions: ['team:read', 'team:write'],
    status: 'ACTIVE',
    avatar_color: '#2563EB',
    created_at: '2026-01-10T00:00:00.000Z',
    updated_at: '2026-09-28T10:00:00.000Z',
  },
  {
    id: 'emp-003',
    emp_code: 'BLS-003',
    full_name: 'Priya Mehta',
    username: 'priya.mehta',
    email: 'priya.mehta@bls.com',
    mobile: '9000000003',
    password: 'BLS@Advocate#2026',
    primary_role: 'ADVOCATE',
    workspace: 'ADVOCATE',
    designation: 'Senior Legal Advocate',
    date_of_joining: '2022-03-01',
    date_of_birth: '1993-11-05',
    address: 'Plot 18, Lawyers Colony, Kothrud, Pune - 411038',
    pan_number: 'CPMMP9876Q',
    personal_email: 'priya.mehta.law@gmail.com',
    team_name: 'Defenders',
    team_code: 'DEF',
    role_in_team: 'SENIOR_ADVOCATE',
    allowed_menus: [...DEFAULT_ROLE_MENUS.ADVOCATE],
    permissions: ['case:read', 'case:write'],
    status: 'ACTIVE',
    avatar_color: '#7C3AED',
    created_at: '2026-01-15T00:00:00.000Z',
    updated_at: '2026-09-28T10:00:00.000Z',
  },
  {
    id: 'emp-004',
    emp_code: 'BLS-004',
    full_name: 'Amit Kumar',
    username: 'amit.kumar',
    email: 'amit.kumar@bls.com',
    mobile: '9000000004',
    password: 'BLS@Entry#2026',
    primary_role: 'ENTRY_OPERATOR',
    workspace: 'ENTRY_OPERATOR',
    designation: 'Senior Registry & Inward Entry Operator',
    date_of_joining: '2023-01-10',
    date_of_birth: '1996-02-18',
    address: '22/B, Shaniwar Peth, Pune - 411030',
    pan_number: 'DAKPK6543M',
    personal_email: 'amit.kumar.entry@gmail.com',
    team_name: 'Management',
    team_code: 'MGT',
    role_in_team: 'DATA_OPERATOR',
    allowed_menus: [...DEFAULT_ROLE_MENUS.ENTRY_OPERATOR],
    permissions: ['entry:create', 'entry:read'],
    status: 'ACTIVE',
    avatar_color: '#059669',
    created_at: '2026-01-20T00:00:00.000Z',
    updated_at: '2026-09-28T10:00:00.000Z',
  },
  {
    id: 'emp-005',
    emp_code: 'BLS-005',
    full_name: 'Vikram Deshmukh',
    username: 'vikram.deshmukh',
    email: 'vikram.deshmukh@bls.com',
    mobile: '9000000005',
    password: 'BLS@Spartan#2026',
    primary_role: 'PROJECT_MANAGER',
    workspace: 'PROJECT_MANAGER',
    team_name: 'Spartans',
    team_code: 'SPT',
    role_in_team: 'TEAM_LEAD',
    allowed_menus: ['dashboard', 'in_entry_new', 'out_entry_new', 'in_entries', 'out_entries', 'combined_master', 'team_spartans', 'bank_reports'],
    permissions: ['team:read', 'team:write'],
    status: 'ACTIVE',
    avatar_color: '#7C3AED',
    created_at: '2026-02-01T00:00:00.000Z',
    updated_at: '2026-09-28T10:00:00.000Z',
  },
  {
    id: 'emp-006',
    emp_code: 'BLS-006',
    full_name: 'Adv. Sneha Kulkarni',
    username: 'sneha.kulkarni',
    email: 'sneha.kulkarni@bls.com',
    mobile: '9000000006',
    password: 'BLS@Aia#2026',
    primary_role: 'ADVOCATE',
    workspace: 'ADVOCATE',
    team_name: 'Attorney in Action',
    team_code: 'AIA',
    role_in_team: 'SENIOR_ADVOCATE',
    allowed_menus: ['dashboard', 'in_entry_new', 'out_entry_new', 'in_entries', 'out_entries', 'combined_master', 'bank_reports'],
    permissions: ['case:read', 'case:write'],
    status: 'ACTIVE',
    avatar_color: '#D97706',
    created_at: '2026-02-05T00:00:00.000Z',
    updated_at: '2026-09-28T10:00:00.000Z',
  }
]

export function loadEmployees(): EmployeeRecord[] {
  if (cachedEmployees) return cachedEmployees

  try {
    if (fs.existsSync(EMPLOYEES_FILE)) {
      const raw = fs.readFileSync(EMPLOYEES_FILE, 'utf-8')
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedEmployees = parsed
        return cachedEmployees
      }
    }
  } catch (err) {
    console.error('Error reading employees master file:', err)
  }

  // Seed default
  cachedEmployees = [...INITIAL_EMPLOYEES]
  saveEmployees(cachedEmployees)
  return cachedEmployees
}

export function saveEmployees(list: EmployeeRecord[]) {
  try {
    const dir = path.dirname(EMPLOYEES_FILE)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(EMPLOYEES_FILE, JSON.stringify(list, null, 2), 'utf-8')
    cachedEmployees = list
  } catch (err) {
    console.error('Error writing employees master file:', err)
  }
}

export function getEmployees(params?: {
  search?: string
  role?: string
  team?: string
  status?: string
}): EmployeeRecord[] {
  let list = loadEmployees()

  if (params?.search) {
    const q = params.search.toLowerCase().trim()
    list = list.filter(
      (e) =>
        e.full_name.toLowerCase().includes(q) ||
        e.username.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.emp_code.toLowerCase().includes(q) ||
        e.mobile.includes(q) ||
        (e.team_name && e.team_name.toLowerCase().includes(q))
    )
  }

  if (params?.role && params.role !== 'all') {
    list = list.filter((e) => e.primary_role === params.role)
  }

  if (params?.team && params.team !== 'all') {
    list = list.filter((e) => e.team_name?.toLowerCase() === params.team?.toLowerCase())
  }

  if (params?.status && params.status !== 'all') {
    list = list.filter((e) => e.status === params.status?.toUpperCase())
  }

  return list
}

export function getEmployeeById(id: string): EmployeeRecord | null {
  const list = loadEmployees()
  return list.find((e) => e.id === id) || null
}

export function getEmployeeByIdentifier(identifier: string): EmployeeRecord | null {
  const list = loadEmployees()
  const clean = identifier.trim().toLowerCase()
  return (
    list.find(
      (e) =>
        e.username.toLowerCase() === clean ||
        e.email.toLowerCase() === clean ||
        e.mobile === clean ||
        e.emp_code.toLowerCase() === clean
    ) || null
  )
}

export function createEmployee(
  data: Omit<EmployeeRecord, 'id' | 'created_at' | 'updated_at'>
): EmployeeRecord {
  const list = loadEmployees()
  const now = new Date().toISOString()
  const count = list.length + 1
  const id = `emp-${String(count).padStart(3, '0')}-${Date.now().toString().slice(-4)}`
  const empCode = data.emp_code || `BLS-${String(count).padStart(3, '0')}`

  // Assign default menus if not specified
  const allowedMenus =
    data.allowed_menus && data.allowed_menus.length > 0
      ? data.allowed_menus
      : DEFAULT_ROLE_MENUS[data.primary_role] || DEFAULT_ROLE_MENUS.ADVOCATE

  const newEmp: EmployeeRecord = {
    ...data,
    id,
    emp_code: empCode,
    workspace: data.primary_role,
    allowed_menus: allowedMenus,
    allowed_companies: ['BLS_LLP'],
    status: data.status || 'ACTIVE',
    created_at: now,
    updated_at: now,
  }

  list.push(newEmp)
  saveEmployees(list)
  return newEmp
}

export function updateEmployee(
  id: string,
  data: Partial<Omit<EmployeeRecord, 'id' | 'created_at'>>
): EmployeeRecord | null {
  const list = loadEmployees()
  const idx = list.findIndex((e) => e.id === id)
  if (idx === -1) return null

  const updated: EmployeeRecord = {
    ...list[idx],
    ...data,
    ...(data.primary_role && { workspace: data.primary_role }),
    ...(data.allowed_companies && { allowed_companies: data.allowed_companies }),
    updated_at: new Date().toISOString(),
  }

  list[idx] = updated
  saveEmployees(list)
  return updated
}

export function deleteEmployee(id: string): boolean {
  const list = loadEmployees()
  const idx = list.findIndex((e) => e.id === id)
  if (idx === -1) return false

  // Protect system admin account
  if (list[idx].username === 'admin') {
    return false
  }

  list.splice(idx, 1)
  saveEmployees(list)
  return true
}

export function toggleEmployeeStatus(id: string): EmployeeRecord | null {
  const list = loadEmployees()
  const emp = list.find((e) => e.id === id)
  if (!emp) return null

  // Don't deactivate main admin
  if (emp.username === 'admin') return null

  emp.status = emp.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
  emp.updated_at = new Date().toISOString()
  saveEmployees(list)
  return emp
}

export function getEmployeeStats(): EmployeeStats {
  const list = loadEmployees()
  let active = 0
  let superadmins = 0
  let teamLeaders = 0
  let advocates = 0
  let operators = 0

  list.forEach((e) => {
    if (e.status === 'ACTIVE') active += 1
    if (e.primary_role === 'SUPERADMIN') superadmins += 1
    else if (e.primary_role === 'PROJECT_MANAGER') teamLeaders += 1
    else if (e.primary_role === 'ADVOCATE') advocates += 1
    else if (e.primary_role === 'ENTRY_OPERATOR') operators += 1
  })

  return {
    total: list.length,
    active,
    inactive: list.length - active,
    superadmins,
    teamLeaders,
    advocates,
    operators,
  }
}
