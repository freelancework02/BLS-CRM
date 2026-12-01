import { NextRequest, NextResponse } from 'next/server'
import {
  getDepartments,
  createDepartment,
  getDepartmentStats,
} from '@/lib/masterStore'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const employee = await getCurrentEmployee()
    if (!employee) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Session required' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('q') || ''
    const status = searchParams.get('status') || 'all'
    const category = searchParams.get('category') || 'all'

    const departments = getDepartments({ search, status, category })
    const stats = getDepartmentStats()

    return NextResponse.json({
      success: true,
      departments,
      stats,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch departments'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const employee = await getCurrentEmployee()
    if (!isSuperAdmin(employee)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Admin can create departments' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { name, code, head_name, email, phone, category, scope_description, color, status, member_count } = body

    if (!name?.trim() || !code?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Department Name and Code are required' },
        { status: 400 }
      )
    }

    const newDept = createDepartment({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      head_name: head_name?.trim() || 'Team Lead',
      email: email?.trim() || '',
      phone: phone?.trim() || '',
      category: category?.trim() || 'General Operations',
      scope_description: scope_description?.trim() || '',
      color: color || 'blue',
      status: status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
      member_count: Number(member_count) || 1,
    })

    return NextResponse.json({
      success: true,
      department: newDept,
      message: `Department "${newDept.name}" created successfully.`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to create department'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
