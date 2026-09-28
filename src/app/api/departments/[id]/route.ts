import { NextRequest, NextResponse } from 'next/server'
import {
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
  toggleDepartmentStatus,
} from '@/lib/masterStore'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const dept = getDepartmentById(id)
    if (!dept) {
      return NextResponse.json({ success: false, error: 'Department not found' }, { status: 404 })
    }
    return NextResponse.json({ success: true, department: dept })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching department'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const employee = await getCurrentEmployee()
    if (!isSuperAdmin(employee)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Admin can update departments' },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const body = await request.json()

    const updated = updateDepartment(id, {
      ...(body.name && { name: body.name.trim() }),
      ...(body.code && { code: body.code.trim().toUpperCase() }),
      ...(body.head_name && { head_name: body.head_name.trim() }),
      ...(body.email !== undefined && { email: body.email.trim() }),
      ...(body.phone !== undefined && { phone: body.phone.trim() }),
      ...(body.category && { category: body.category.trim() }),
      ...(body.scope_description !== undefined && { scope_description: body.scope_description.trim() }),
      ...(body.color && { color: body.color }),
      ...(body.status && { status: body.status }),
      ...(body.member_count !== undefined && { member_count: Number(body.member_count) }),
    })

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Department not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      department: updated,
      message: `Department "${updated.name}" updated successfully.`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to update department'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const employee = await getCurrentEmployee()
    if (!isSuperAdmin(employee)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Admin can modify department status' },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const updated = toggleDepartmentStatus(id)
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Department not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      department: updated,
      message: `Department status changed to ${updated.status}.`,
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
    const employee = await getCurrentEmployee()
    if (!isSuperAdmin(employee)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Admin can delete departments' },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const dept = getDepartmentById(id)
    if (!dept) {
      return NextResponse.json({ success: false, error: 'Department not found' }, { status: 404 })
    }

    // Safety check for primary core teams
    const isCore = ['Defenders', 'Spartans', 'Attorney in Action', 'Management'].includes(dept.name)
    if (isCore) {
      return NextResponse.json(
        { success: false, error: `Cannot delete core operational department "${dept.name}". You can mark it INACTIVE instead.` },
        { status: 400 }
      )
    }

    const success = deleteDepartment(id)
    if (!success) {
      return NextResponse.json({ success: false, error: 'Failed to delete department' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: `Department "${dept.name}" removed successfully.`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete department'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
