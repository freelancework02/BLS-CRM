import { NextRequest, NextResponse } from 'next/server'
import {
  getPossessionCaseById,
  updatePossessionCase,
  deletePossessionCase,
} from '@/lib/possessionStore'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const employee = await getCurrentEmployee()
    if (!employee) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await context.params
    const caseRecord = getPossessionCaseById(id)
    if (!caseRecord) {
      return NextResponse.json({ success: false, error: 'Possession case not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, case: caseRecord })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching case'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const employee = await getCurrentEmployee()
    if (!employee) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await context.params
    const body = await request.json()

    const updated = updatePossessionCase(id, body)
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Possession case not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      case: updated,
      message: `Case ${updated.case_number || updated.unique_code} updated successfully.`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to update case'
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
        { success: false, error: 'Unauthorized: Only Admin can delete possession records' },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const deleted = deletePossessionCase(id)
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Case not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      message: 'Possession case deleted successfully.',
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete case'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
