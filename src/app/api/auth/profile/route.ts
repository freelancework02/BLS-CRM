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
          mobile: current.mobile || '',
          designation: current.designation || 'Staff',
          date_of_joining: current.date_of_joining || '',
          date_of_birth: current.date_of_birth || '',
          address: current.address || '',
          pan_number: current.pan_number || '',
          personal_email: current.personal_email || '',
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
      updateEmployee(empRecord.id, {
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
      const {
        full_name,
        date_of_joining,
        date_of_birth,
        address,
        pan_number,
        designation,
        mobile,
        email,
        personal_email,
      } = body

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

      if (full_name !== undefined && !full_name.trim()) {
        return NextResponse.json(
          { success: false, error: 'Full Name cannot be empty.' },
          { status: 400 }
        )
      }

      // Validate PAN format if provided
      let formattedPan: string | undefined = undefined
      if (pan_number !== undefined && pan_number.trim() !== '') {
        const panClean = pan_number.trim().toUpperCase()
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
        if (!panRegex.test(panClean)) {
          return NextResponse.json(
            { success: false, error: 'Invalid PAN Number format. Must be 10 characters (e.g. ABCDE1234F).' },
            { status: 400 }
          )
        }
        formattedPan = panClean
      } else if (pan_number !== undefined) {
        formattedPan = ''
      }

      const updatePayload = {
        ...(full_name !== undefined && { full_name: full_name.trim() }),
        ...(email !== undefined && { email: email.trim() }),
        ...(personal_email !== undefined && { personal_email: personal_email.trim() }),
        ...(mobile !== undefined && { mobile: mobile.trim() }),
        ...(designation !== undefined && { designation: designation.trim() }),
        ...(date_of_joining !== undefined && { date_of_joining: date_of_joining.trim() }),
        ...(date_of_birth !== undefined && { date_of_birth: date_of_birth.trim() }),
        ...(address !== undefined && { address: address.trim() }),
        ...(formattedPan !== undefined && { pan_number: formattedPan }),
      }

      const updated = updateEmployee(empRecord.id, updatePayload)

      // Sync to Supabase user_accounts table if reachable
      try {
        const supabase = await createClient()
        await supabase
          .from('user_accounts')
          .update({
            ...updatePayload,
            updated_at: new Date().toISOString()
          })
          .eq('username', current.username)
      } catch {
        // Safe to ignore if Supabase offline
      }

      return NextResponse.json({
        success: true,
        message: 'Profile details updated successfully!',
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
