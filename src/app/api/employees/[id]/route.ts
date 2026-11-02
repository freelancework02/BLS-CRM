import { NextRequest, NextResponse } from 'next/server'
import {
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  toggleEmployeeStatus,
} from '@/lib/employeeStore'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const caller = await getCurrentEmployee()
    if (!caller) {
      return NextResponse.json({ success: false, error: 'Unauthorized: Session required' }, { status: 401 })
    }

    const { id } = await context.params
    const emp = getEmployeeById(id)
    if (!emp) {
      return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 })
    }
    const { password: _, ...safeEmp } = emp
    return NextResponse.json({ success: true, employee: safeEmp })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching employee'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const adminUser = await getCurrentEmployee()
    if (!isSuperAdmin(adminUser)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Admin can update employee details' },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const body = await request.json()

    const updated = updateEmployee(id, {
      ...(body.full_name && { full_name: body.full_name.trim() }),
      ...(body.emp_code && { emp_code: body.emp_code.trim() }),
      ...(body.username && { username: body.username.trim().toLowerCase() }),
      ...(body.email && { email: body.email.trim() }),
      ...(body.mobile && { mobile: body.mobile.trim() }),
      ...(body.password && { password: body.password.trim() }),
      ...(body.primary_role && { primary_role: body.primary_role, workspace: body.primary_role }),
      ...(body.designation !== undefined && { designation: body.designation.trim() }),
      ...(body.date_of_joining !== undefined && { date_of_joining: body.date_of_joining.trim() }),
      ...(body.date_of_birth !== undefined && { date_of_birth: body.date_of_birth.trim() }),
      ...(body.address !== undefined && { address: body.address.trim() }),
      ...(body.pan_number !== undefined && { pan_number: body.pan_number.trim().toUpperCase() }),
      ...(body.personal_email !== undefined && { personal_email: body.personal_email.trim() }),
      ...(body.team_name !== undefined && { team_name: body.team_name.trim() }),
      ...(body.team_code !== undefined && { team_code: body.team_code.trim() }),
      ...(body.role_in_team !== undefined && { role_in_team: body.role_in_team.trim() }),
      ...(body.allowed_menus && { allowed_menus: body.allowed_menus }),
      ...(body.allowed_companies && { allowed_companies: body.allowed_companies }),
      ...(body.permissions && { permissions: body.permissions }),
      ...(body.status && { status: body.status }),
      ...(body.avatar_color && { avatar_color: body.avatar_color }),
    })

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      employee: updated,
      message: `Employee "${updated.full_name}" updated successfully.`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to update employee'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const adminUser = await getCurrentEmployee()
    if (!isSuperAdmin(adminUser)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Admin can toggle employee status' },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const updated = toggleEmployeeStatus(id)
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Cannot deactivate employee (or system admin)' }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      employee: updated,
      message: `Employee status changed to ${updated.status}.`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to toggle status'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const adminUser = await getCurrentEmployee()
    if (!isSuperAdmin(adminUser)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Admin can delete employee accounts' },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const emp = getEmployeeById(id)
    if (!emp) {
      return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 })
    }

    if (emp.username === 'admin') {
      return NextResponse.json({ success: false, error: 'Cannot delete primary system Administrator' }, { status: 400 })
    }

    const success = deleteEmployee(id)
    if (!success) {
      return NextResponse.json({ success: false, error: 'Failed to delete employee' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: `Employee "${emp.full_name}" deleted.`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete employee'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
