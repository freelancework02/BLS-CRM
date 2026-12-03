import { NextRequest, NextResponse } from 'next/server'
import { getCurrentEmployee, getUserTeamScope } from '@/lib/auth'
import { getBankWiseReport, BankReportFilter, syncCaseStoreFromSupabase } from '@/lib/caseStore'

function escapeCsv(val: unknown): string {
  if (val === null || val === undefined) return '""'
  const str = String(val).replace(/"/g, '""')
  return `"${str}"`
}

export async function GET(request: NextRequest) {
  try {
    await syncCaseStoreFromSupabase()
    const employee = await getCurrentEmployee()
    if (!employee) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Session required' },
        { status: 401 }
      )
    }
    const teamScope = getUserTeamScope(employee)

    const searchParams = request.nextUrl.searchParams
    const periodType = (searchParams.get('periodType') || 'all') as BankReportFilter['periodType']
    const year = searchParams.get('year') || '2026'
    const month = searchParams.get('month') || ''
    const startDate = searchParams.get('startDate') || ''
    const endDate = searchParams.get('endDate') || ''
    const bank = searchParams.get('bank') || ''
    const format = searchParams.get('format') || 'json'

    // If user is scoped to a team (Team Leader/Advocate), enforce team scope; otherwise respect param
    const team = teamScope || searchParams.get('team') || ''

    const reportData = getBankWiseReport({
      periodType,
      year,
      month,
      startDate,
      endDate,
      bank,
      team,
    })

    // 1. CSV Export for Bank Wise Summary
    if (format === 'csv_summary') {
      const rows: string[] = []
      rows.push(`"BLS LEGAL CRM - BANK WISE COLLECTION SUMMARY REPORT"`)
      rows.push(`"Period: ${reportData.periodLabel} | Generated: ${new Date().toLocaleString('en-IN')}"`)
      rows.push(`"Team Scope: ${team || 'All Teams'} | Bank Filter: ${bank || 'All Banks'}"`)
      rows.push('')

      // Header row
      const headers = [
        '#',
        'Bank / Financial Institution',
        'Total In Cases',
        'Total Out Cases',
        'Active Pending',
        'Total Billed Amount (INR)',
        'Advance Collected (INR)',
        'Final Out Collected (INR)',
        'Total Realized Collection (INR)',
        'Pending Receivables (INR)',
        'Collection Realization %',
        'Avg TAT (Hours)',
      ]
      rows.push(headers.map(escapeCsv).join(','))

      // Data rows
      reportData.bankSummaries.forEach((item, idx) => {
        const row = [
          idx + 1,
          item.bank_name,
          item.total_cases,
          item.completed_cases,
          item.pending_cases,
          item.total_billed,
          item.advance_collected,
          item.final_collected,
          item.total_collected,
          item.pending_amount,
          `${item.collection_rate}%`,
          item.avg_tat_hours !== null ? item.avg_tat_hours : '—',
        ]
        rows.push(row.map(escapeCsv).join(','))
      })

      // Total row
      const kpis = reportData.kpis
      const totalRow = [
        'TOTAL',
        `All Institutions (${kpis.total_banks})`,
        kpis.total_cases,
        kpis.completed_cases,
        kpis.pending_cases,
        kpis.total_billed,
        kpis.advance_collected,
        kpis.final_collected,
        kpis.total_collected,
        kpis.pending_amount,
        `${kpis.collection_rate}%`,
        kpis.avg_tat_hours !== null ? kpis.avg_tat_hours : '—',
      ]
      rows.push('')
      rows.push(totalRow.map(escapeCsv).join(','))

      const csvContent = '\uFEFF' + rows.join('\r\n')
      const fileName = `BLS_Bank_Wise_Summary_${periodType}_${Date.now()}.csv`

      return new NextResponse(csvContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${fileName}"`,
        },
      })
    }

    // 2. CSV Export for Detailed Case Records
    if (format === 'csv_details') {
      const rows: string[] = []
      rows.push(`"BLS LEGAL CRM - BANK WISE DETAILED CASE TRANSACTION REPORT"`)
      rows.push(`"Period: ${reportData.periodLabel} | Generated: ${new Date().toLocaleString('en-IN')}"`)
      rows.push(`"Team Scope: ${team || 'All Teams'} | Bank Filter: ${bank || 'All Banks'}"`)
      rows.push('')

      const headers = [
        '#',
        'Unique Case Code',
        'In Date',
        'Out Date',
        'Bank / NBFC Name',
        'Branch',
        'Borrower / Applicant Name',
        'File / Work Type',
        'Team',
        'Billed Amount (INR)',
        'Advance Paid (INR)',
        'Final Payment Paid (INR)',
        'Total Realized (INR)',
        'Balance Pending (INR)',
        'Case Status',
        'Payment Mode',
        'Advocate / Report Maker',
        'Turnaround TAT (Hours)',
      ]
      rows.push(headers.map(escapeCsv).join(','))

      reportData.detailedCases.forEach((item, idx) => {
        const row = [
          idx + 1,
          item.unique_code,
          item.date,
          item.out_date || '—',
          item.bank_name,
          item.branch || '—',
          item.borrower_applicant,
          item.file_type,
          item.team_name,
          item.bill_amount,
          item.advance_amount_paid,
          item.final_payment_amount,
          item.total_collected,
          item.balance_amount,
          item.status,
          item.payment_mode,
          item.report_made_by,
          item.tat_hours !== null ? item.tat_hours : '—',
        ]
        rows.push(row.map(escapeCsv).join(','))
      })

      const csvContent = '\uFEFF' + rows.join('\r\n')
      const fileName = `BLS_Bank_Wise_Detailed_Cases_${periodType}_${Date.now()}.csv`

      return new NextResponse(csvContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${fileName}"`,
        },
      })
    }

    // Default JSON Response
    return NextResponse.json({
      success: true,
      data: reportData,
    })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to generate bank report'
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}
