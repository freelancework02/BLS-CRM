import { NextRequest, NextResponse } from 'next/server'
import { getCurrentEmployee } from '@/lib/auth'
import { createScanningEntryAsync, getScanningEntriesAsync } from '@/lib/scanningStore'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const employee = await getCurrentEmployee()
    if (!employee) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const department = searchParams.get('department') || 'all'
    const search = searchParams.get('q') || ''

    const result = await getScanningEntriesAsync({ department, search })
    return NextResponse.json({ success: true, ...result })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to load scanning entries'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const employee = await getCurrentEmployee()
    if (!employee) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { entry_person_name, department, document_name, documents_scanned } = body

    if (!entry_person_name?.trim() || !department?.trim() || !document_name?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Entry Person Name, Department, and Document Name are required.' },
        { status: 400 }
      )
    }

    const count = Number(documents_scanned)
    if (!count || count < 1) {
      return NextResponse.json(
        { success: false, error: 'How many documents scanned must be at least 1.' },
        { status: 400 }
      )
    }

    const entry = await createScanningEntryAsync({
      entry_person_name,
      department,
      document_name,
      documents_scanned: count,
      created_by_id: employee.employee_id,
    })

    return NextResponse.json({
      success: true,
      entry,
      message: `Scanning log ${entry.scan_code} (${entry.documents_scanned} docs) saved successfully.`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to save scanning entry'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
