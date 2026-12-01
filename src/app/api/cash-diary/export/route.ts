import { NextRequest, NextResponse } from 'next/server'
import { getCashDiaryEntries, CashDiaryQueryParams } from '@/lib/cashDiaryStore'
import { getCurrentEmployee, getUserTeamScope } from '@/lib/auth'

function escapeCsv(val: unknown): string {
  if (val === null || val === undefined) return '""'
  const str = String(val).replace(/"/g, '""')
  return `"${str}"`
}

export async function GET(request: NextRequest) {
  try {
    const employee = await getCurrentEmployee()
    if (!employee) {
      return NextResponse.json({ success: false, error: 'Unauthorized: Valid session required' }, { status: 401 })
    }
    const teamScope = getUserTeamScope(employee)

    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q') || ''
    const team = teamScope || searchParams.get('team') || ''
    const category = searchParams.get('category') || ''
    const paymentMode = searchParams.get('paymentMode') || ''
    const dateFilter = (searchParams.get('dateFilter') as CashDiaryQueryParams['dateFilter']) || 'all'
    const startDate = searchParams.get('startDate') || ''
    const endDate = searchParams.get('endDate') || ''

    const queryParams: CashDiaryQueryParams = {
      page: 1,
      pageSize: 10000, // Export all matching
      query,
      team,
      category,
      paymentMode,
      dateFilter,
      startDate,
      endDate,
    }

    const { records, totalAmountFiltered } = getCashDiaryEntries(queryParams)

    const rows: string[] = []
    rows.push('"BLS LEGAL CRM - DAILY CASH DIARY & DISBURSEMENT LEDGER"')
    rows.push(`"Generated: ${new Date().toLocaleString('en-IN')} | Total Records: ${records.length} | Net Disbursed: INR ${totalAmountFiltered.toLocaleString('en-IN')}"`)
    rows.push(`"Filter - Team: ${team || 'All Teams'} | Category: ${category || 'All Categories'} | Date Scope: ${dateFilter}"`)
    rows.push('')

    const headers = [
      '#',
      'Voucher No',
      'Date',
      'Time',
      'Amount (INR)',
      'Person Taking Money (Given To)',
      'Team',
      'Designation / Role',
      'Expense Purpose / Category',
      'Payment Mode',
      'Linked Case Code',
      'Given By / Authorizer',
      'Voucher / Bill Ref',
      'Remarks / Reason',
    ]
    rows.push(headers.map(escapeCsv).join(','))

    records.forEach((r, idx) => {
      const row = [
        idx + 1,
        r.voucher_no,
        r.entry_date,
        r.entry_time,
        r.amount,
        r.given_to_name,
        r.given_to_team,
        r.given_to_role || 'Staff',
        r.expense_category,
        r.payment_mode,
        r.linked_case_code || '—',
        r.given_by_name,
        r.receipt_voucher_ref || '—',
        r.remarks,
      ]
      rows.push(row.map(escapeCsv).join(','))
    })

    const csvContent = '\uFEFF' + rows.join('\r\n')
    const fileName = `BLS_Daily_Cash_Diary_${new Date().toISOString().split('T')[0]}.csv`

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Export failed'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
