import { NextRequest, NextResponse } from 'next/server'
import {
  getEmployees,
  createEmployee,
  getEmployeeStats,
  DEFAULT_ROLE_MENUS,
  EmployeeRole
} from '@/lib/employeeStore'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('q') || ''
    const role = searchParams.get('role') || 'all'
    const team = searchParams.get('team') || 'all'
    const status = searchParams.get('status') || 'all'

    const caller = await getCurrentEmployee()
    if (!caller) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Session required' },
        { status: 401 }
      )
    }

    const employees = getEmployees({ search, role, team, status })
    // Sanitize employee list: NEVER expose raw passwords in API responses
    const sanitizedEmployees = employees.map(({ password: _, ...safe }) => safe)
    const stats = getEmployeeStats()

    return NextResponse.json({
      success: true,
      employees: sanitizedEmployees,
      stats,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch employees'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const adminUser = await getCurrentEmployee()
    if (!isSuperAdmin(adminUser)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Admin can create employee accounts' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const {
      full_name,
      emp_code,
      username,
      email,
      mobile,
      password,
      primary_role,
      team_name,
      team_code,
      role_in_team,
      allowed_menus,
      allowed_companies,
      permissions,
      status,
      avatar_color,
    } = body

    if (!full_name?.trim() || !username?.trim() || !password?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Full Name, Username, and Password are required' },
        { status: 400 }
      )
    }

    const cleanUsername = username.trim().toLowerCase()
    // Check username uniqueness
    const existing = getEmployees().find((e) => e.username.toLowerCase() === cleanUsername)
    if (existing) {
      return NextResponse.json(
        { success: false, error: `Username "${username}" is already taken. Please choose another.` },
        { status: 400 }
      )
    }

    const role: EmployeeRole = primary_role || 'ADVOCATE'
    const menus = Array.isArray(allowed_menus) && allowed_menus.length > 0
      ? allowed_menus
      : DEFAULT_ROLE_MENUS[role] || DEFAULT_ROLE_MENUS.ADVOCATE

    const newEmp = createEmployee({
      full_name: full_name.trim(),
      emp_code: emp_code?.trim() || '',
      username: cleanUsername,
      email: email?.trim() || `${cleanUsername}@blslegal.com`,
      mobile: mobile?.trim() || '9800000000',
      password: password.trim(),
      primary_role: role,
      workspace: role,
      designation: body.designation?.trim() || undefined,
      date_of_joining: body.date_of_joining?.trim() || undefined,
      date_of_birth: body.date_of_birth?.trim() || undefined,
      address: body.address?.trim() || undefined,
      pan_number: body.pan_number?.trim()?.toUpperCase() || undefined,
      personal_email: body.personal_email?.trim() || undefined,
      team_name: team_name?.trim() || undefined,
      team_code: team_code?.trim() || undefined,
      role_in_team: role_in_team?.trim() || 'MEMBER',
      allowed_menus: menus,
      allowed_companies: ['BLS_LLP'],
      permissions: permissions || (role === 'SUPERADMIN' ? ['*'] : ['case:read', 'case:write']),
      status: status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
      avatar_color: avatar_color || '#2563EB',
    })

    return NextResponse.json({
      success: true,
      employee: newEmp,
      message: `Employee account "${newEmp.full_name}" created successfully. Login credentials ready!`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to create employee'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
