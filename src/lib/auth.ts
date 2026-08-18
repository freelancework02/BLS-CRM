import { cookies } from 'next/headers'
import { createClient } from './supabase/server'

export const SESSION_COOKIE_NAME = 'bls_session_token'

export interface EmployeeSession {
  valid: boolean
  employee_id: string
  emp_code: string
  full_name: string
  email: string
  username: string
  avatar_url?: string
  workspace: 'SUPERADMIN' | 'PROJECT_MANAGER' | 'ADVOCATE' | 'ENTRY_OPERATOR'
  primary_role: string
  roles: Array<{ name: string; label: string; workspace: string }>
  teams: Array<{ id: string; name: string; code: string; role_in_team: string }>
  projects: Array<{ id: string; name: string; code: string; data_scope: string }>
  permissions: string[]
  menus: Array<{ key: string; label: string; icon: string; path: string; sort_order: number }>
}

/**
 * Authenticates user directly against DB user_accounts and creates a session in login_sessions.
 */
export async function authenticateUser(identifier: string, password: string, ip?: string, userAgent?: string) {
  const supabase = await createClient()

  const { data, error } = await supabase.rpc('fn_authenticate_user', {
    p_identifier: identifier.trim(),
    p_password: password,
    p_ip_address: ip ?? null,
    p_user_agent: userAgent ?? null,
  })

  if (error || !data) {
    return { success: false, error: error?.message || 'Authentication failed' }
  }

  const result = data as {
    success: boolean
    error?: string
    session_token?: string
    employee_id?: string
    full_name?: string
    email?: string
    username?: string
    workspace?: string
    primary_role?: string
  }

  if (!result.success || !result.session_token) {
    return { success: false, error: result.error || 'Invalid credentials' }
  }

  // Set HTTP-Only Cookie
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, result.session_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  })

  return {
    success: true,
    session_token: result.session_token,
    employee: {
      employee_id: result.employee_id,
      full_name: result.full_name,
      email: result.email,
      username: result.username,
      workspace: result.workspace,
      primary_role: result.primary_role,
    }
  }
}

/**
 * Retrieves the current logged in employee context from the DB session.
 */
export async function getCurrentEmployee(): Promise<EmployeeSession | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (!token) {
    return null
  }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('fn_get_session_context', {
    p_session_token: token,
  })

  if (error || !data || !data.valid) {
    return null
  }

  return data as EmployeeSession
}

/**
 * Logs out the current session in DB and deletes cookie.
 */
export async function logoutUser() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (token) {
    const supabase = await createClient()
    await supabase.rpc('fn_logout_session', { p_session_token: token })
  }

  cookieStore.delete(SESSION_COOKIE_NAME)
}

/**
 * Returns the scoped team name for the current employee (e.g., 'Defenders'), or null if user has global access.
 */
export function getUserTeamScope(employee: EmployeeSession | null): string | null {
  if (!employee) return null
  
  // Super Admin has full cross-team access
  if (employee.primary_role === 'SUPERADMIN' || employee.workspace === 'SUPERADMIN') {
    return null
  }

  // Entry Operator handles general inward/outward data
  if (employee.primary_role === 'ENTRY_OPERATOR' || employee.workspace === 'ENTRY_OPERATOR') {
    return null
  }

  // Project Manager and Advocate are scoped to their assigned team (e.g. Defenders)
  if (employee.teams && employee.teams.length > 0) {
    const teamName = employee.teams[0].name
    return teamName || 'Defenders'
  }

  // Default fallback for PM and Advocate
  if (employee.primary_role === 'PROJECT_MANAGER' || employee.primary_role === 'ADVOCATE') {
    return 'Defenders'
  }

  return null
}

export function isSuperAdmin(employee: EmployeeSession | null): boolean {
  return employee?.primary_role === 'SUPERADMIN' || employee?.workspace === 'SUPERADMIN'
}
export const isAdmin = isSuperAdmin

export function isProjectManager(employee: EmployeeSession | null): boolean {
  return employee?.primary_role === 'PROJECT_MANAGER' || employee?.workspace === 'PROJECT_MANAGER'
}
export const isTeamLeader = isProjectManager

export function isAdvocate(employee: EmployeeSession | null): boolean {
  return employee?.primary_role === 'ADVOCATE' || employee?.workspace === 'ADVOCATE'
}

export function isEntryOperator(employee: EmployeeSession | null): boolean {
  return employee?.primary_role === 'ENTRY_OPERATOR' || employee?.workspace === 'ENTRY_OPERATOR'
}
