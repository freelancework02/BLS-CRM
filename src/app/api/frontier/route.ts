import { NextRequest, NextResponse } from 'next/server'
import { getCurrentEmployee } from '@/lib/auth'
import { createFrontierEntryAsync, getFrontierEntriesAsync } from '@/lib/frontierStore'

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

    const result = await getFrontierEntriesAsync({ department, search })
    return NextResponse.json({ success: true, ...result })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to load frontier entries'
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
    const { entry_person_name, department, borrower_name, report_work_done } = body

    if (!entry_person_name?.trim() || !department?.trim() || !borrower_name?.trim() || !report_work_done?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Entry Person Name, Department, Borrower Name, and Report Work Done are all required.' },
        { status: 400 }
      )
    }

    const entry = await createFrontierEntryAsync({
      entry_person_name,
      department,
      borrower_name,
      report_work_done,
      created_by_id: employee.employee_id,
    })

    return NextResponse.json({
      success: true,
      entry,
      message: `Frontier entry ${entry.frontier_code} saved successfully.`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to save frontier entry'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
