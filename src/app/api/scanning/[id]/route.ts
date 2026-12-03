import { NextRequest, NextResponse } from 'next/server'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'
import { deleteScanningEntryAsync } from '@/lib/scanningStore'

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const employee = await getCurrentEmployee()
    if (!isSuperAdmin(employee)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Admin can delete scanning entries' },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const deleted = await deleteScanningEntryAsync(id)
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Scanning entry not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, message: 'Scanning entry deleted.' })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete scanning entry'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
