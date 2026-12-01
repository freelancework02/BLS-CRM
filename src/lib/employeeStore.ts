import fs from 'fs'
import path from 'path'

export * from './masterTypes'
import {
  EmployeeRecord,
  EmployeeStats,
  DEFAULT_ROLE_MENUS
} from './masterTypes'

const EMPLOYEES_FILE = path.join(process.cwd(), 'data', 'employees_master.json')

let cachedEmployees: EmployeeRecord[] | null = null
let lastEmployeesMtime = 0

// Initial seed account: Master Administrator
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
  }
]

export function loadEmployees(): EmployeeRecord[] {
  try {
    if (fs.existsSync(EMPLOYEES_FILE)) {
      const stats = fs.statSync(EMPLOYEES_FILE)
      if (cachedEmployees && stats.mtimeMs === lastEmployeesMtime) {
        return cachedEmployees
      }
      const raw = fs.readFileSync(EMPLOYEES_FILE, 'utf-8')
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedEmployees = parsed
        lastEmployeesMtime = stats.mtimeMs
        return cachedEmployees
      }
    }
  } catch (err) {
    console.error('Error reading employees master file:', err)
  }

  if (cachedEmployees) return cachedEmployees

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
    lastEmployeesMtime = fs.statSync(EMPLOYEES_FILE).mtimeMs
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
