import { NextRequest, NextResponse } from 'next/server'
import { getCurrentEmployee } from '@/lib/auth'
import {
  getEmployeeById,
  getEmployeeByIdentifier,
  updateEmployee
} from '@/lib/employeeStore'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const current = await getCurrentEmployee()
    if (!current) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Please sign in.' },
        { status: 401 }
      )
    }

    // Fetch complete record from persistent employee store
    let empRecord = getEmployeeById(current.employee_id)
    if (!empRecord) {
      empRecord = getEmployeeByIdentifier(current.username)
    }

    if (!empRecord) {
      // Fallback to session details
      return NextResponse.json({
        success: true,
        profile: {
          id: current.employee_id,
          emp_code: current.emp_code || 'BLS-000',
          full_name: current.full_name,
          username: current.username,
          email: current.email,
          mobile: (current as any).mobile || '',
          primary_role: current.primary_role,
          workspace: current.workspace,
          team_name: current.teams?.[0]?.name || 'Management',
          role_in_team: current.teams?.[0]?.role_in_team || 'MEMBER',
          allowed_menus: current.allowed_menus || ['*'],
          status: 'ACTIVE',
        },
      })
    }

    // Exclude password from response
    const { password, ...safeProfile } = empRecord

    return NextResponse.json({
      success: true,
      profile: safeProfile,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch user profile'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const current = await getCurrentEmployee()
    if (!current) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Please sign in.' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { action } = body

    // 1. Password Update Action
    if (action === 'change_password') {
      const { current_password, new_password, confirm_password } = body

      if (!current_password || !new_password) {
        return NextResponse.json(
          { success: false, error: 'Both current password and new password are required.' },
          { status: 400 }
        )
      }

      if (new_password.length < 6) {
        return NextResponse.json(
          { success: false, error: 'New password must be at least 6 characters in length.' },
          { status: 400 }
        )
      }

      if (confirm_password && new_password !== confirm_password) {
        return NextResponse.json(
          { success: false, error: 'New password and confirmation password do not match.' },
          { status: 400 }
        )
      }

      // Verify current password against database or employee store
      let empRecord = getEmployeeById(current.employee_id)
      if (!empRecord) {
        empRecord = getEmployeeByIdentifier(current.username)
      }

      if (!empRecord) {
        return NextResponse.json(
          { success: false, error: 'Employee account record not found in system.' },
          { status: 404 }
        )
      }

      if (empRecord.password !== current_password.trim()) {
        return NextResponse.json(
          { success: false, error: 'Incorrect current password. Please verify and try again.' },
          { status: 400 }
        )
      }

      if (current_password.trim() === new_password.trim()) {
        return NextResponse.json(
          { success: false, error: 'New password must be different from current password.' },
          { status: 400 }
        )
      }

      // Update password in persistent employee store
      const updated = updateEmployee(empRecord.id, {
        password: new_password.trim(),
      })

      // Attempt sync to Supabase user_accounts table if reachable
      try {
        const supabase = await createClient()
        await supabase
          .from('user_accounts')
          .update({
            password_hash: new_password.trim(),
            updated_at: new Date().toISOString()
          })
          .eq('username', current.username)
      } catch {
        // Safe to ignore if table or stored proc differs
      }

      return NextResponse.json({
        success: true,
        message: 'Your password has been updated successfully! Please use your new password next time you sign in.',
      })
    }

    // 2. Personal Profile Information Update Action
    if (action === 'update_profile') {
      const { full_name, email, mobile } = body

      let empRecord = getEmployeeById(current.employee_id)
      if (!empRecord) {
        empRecord = getEmployeeByIdentifier(current.username)
      }

      if (!empRecord) {
        return NextResponse.json(
          { success: false, error: 'Employee record not found.' },
          { status: 404 }
        )
      }

      const updated = updateEmployee(empRecord.id, {
        ...(full_name && { full_name: full_name.trim() }),
        ...(email && { email: email.trim() }),
        ...(mobile && { mobile: mobile.trim() }),
      })

      return NextResponse.json({
        success: true,
        message: 'Profile contact details updated successfully.',
        profile: updated,
      })
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action specified.' },
      { status: 400 }
    )
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to update profile'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
