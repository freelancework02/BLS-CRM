export type EmployeeRole = 'SUPERADMIN' | 'PROJECT_MANAGER' | 'ADVOCATE' | 'ENTRY_OPERATOR'

export interface MenuDefinition {
  key: string
  label: string
  category: string
  href: string
}

export const AVAILABLE_MENUS: MenuDefinition[] = [
  { key: 'dashboard', label: 'Dashboard Overview', category: 'Overview', href: '/dashboard' },
  { key: 'in_entry_new', label: 'New In Entry Form', category: 'Quick Actions', href: '/dashboard/in-entries/new' },
  { key: 'out_entry_new', label: 'New Out Entry Form', category: 'Quick Actions', href: '/dashboard/out-entries/new' },
  { key: 'in_entries', label: 'In Entry Records', category: 'Master Data & Entries', href: '/dashboard/in-entries' },
  { key: 'out_entries', label: 'Out Entry Records', category: 'Master Data & Entries', href: '/dashboard/out-entries' },
  { key: 'combined_master', label: 'In & Out Master (360°)', category: 'Master Data & Entries', href: '/dashboard/combined' },
  { key: 'cash_diary', label: 'Daily Cash Diary', category: 'Master Data & Entries', href: '/dashboard/cash-diary' },
  { key: 'court_drafts', label: 'Court Drafts', category: 'Master Data & Entries', href: '/dashboard/court-drafts' },
  { key: 'team_defenders', label: 'Defenders Team Scrutiny', category: 'Operational Teams', href: '/dashboard/in-entries?team=Defenders' },
  { key: 'team_spartans', label: 'Spartans Litigation Team', category: 'Operational Teams', href: '/dashboard/in-entries?team=Spartans' },
  { key: 'team_aia', label: 'Attorney in Action (AIA)', category: 'Operational Teams', href: '/dashboard/in-entries?team=Attorney+in+Action' },
  { key: 'team_management', label: 'Management Operations', category: 'Operational Teams', href: '/dashboard/in-entries?team=Management' },
  { key: 'bank_reports', label: 'Bank Wise Reports & Matrix', category: 'Analytics & Reports', href: '/dashboard/bank-reports' },
  { key: 'bank_analytics', label: 'Bank Analytics & Velocity', category: 'Analytics & Reports', href: '/dashboard/bank-analytics' },
  { key: 'department_master', label: 'Department Master (Admin)', category: 'Administration & Masters', href: '/dashboard/departments' },
  { key: 'bank_master', label: 'Bank & Institution Master (Admin)', category: 'Administration & Masters', href: '/dashboard/banks' },
  { key: 'employee_master', label: 'Employee & User Master (Admin)', category: 'Administration & Masters', href: '/dashboard/employees' },
]

export const DEFAULT_ROLE_MENUS: Record<EmployeeRole, string[]> = {
  SUPERADMIN: [
    'dashboard',
    'in_entry_new',
    'out_entry_new',
    'in_entries',
    'out_entries',
    'combined_master',
    'cash_diary',
    'court_drafts',
    'team_defenders',
    'team_spartans',
    'team_aia',
    'team_management',
    'bank_reports',
    'bank_analytics',
    'department_master',
    'bank_master',
    'employee_master',
  ],
  PROJECT_MANAGER: [
    'dashboard',
    'in_entry_new',
    'out_entry_new',
    'in_entries',
    'out_entries',
    'combined_master',
    'cash_diary',
    'team_defenders',
    'bank_reports',
    'bank_analytics',
  ],
  ADVOCATE: [
    'dashboard',
    'in_entry_new',
    'out_entry_new',
    'in_entries',
    'out_entries',
    'combined_master',
    'cash_diary',
    'court_drafts',
    'bank_reports',
  ],
  ENTRY_OPERATOR: [
    'dashboard',
    'in_entry_new',
    'out_entry_new',
    'in_entries',
    'out_entries',
    'combined_master',
    'cash_diary',
    'bank_reports',
  ],
}

export interface EmployeeRecord {
  id: string
  emp_code: string
  full_name: string
  username: string
  email: string
  mobile: string
  password: string
  primary_role: EmployeeRole
  workspace: EmployeeRole
  team_name?: string
  team_code?: string
  role_in_team?: string
  allowed_menus: string[]
  permissions: string[]
  status: 'ACTIVE' | 'INACTIVE'
  avatar_color?: string
  created_at: string
  updated_at: string
}

export interface EmployeeStats {
  total: number
  active: number
  inactive: number
  superadmins: number
  teamLeaders: number
  advocates: number
  operators: number
}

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

export interface DepartmentStats {
  total: number
  active: number
  inactive: number
  totalCases: number
  totalMembers: number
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

export interface BankStats {
  total: number
  active: number
  inactive: number
  totalCases: number
  totalBilled: number
  categories: Array<{ name: string; count: number }>
}
