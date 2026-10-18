import { NextRequest, NextResponse } from 'next/server'
import {
  getPossessionCases,
  getPossessionStats,
  createPossessionCase,
  getPossessionFilterOptions,
} from '@/lib/possessionStore'
import { getCurrentEmployee } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const employee = await getCurrentEmployee()
    if (!employee) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const pageSize = parseInt(searchParams.get('pageSize') || '20', 10)
    const search = searchParams.get('q') || ''
    const bank = searchParams.get('bank') || ''
    const branch = searchParams.get('branch') || ''
    const stage = searchParams.get('stage') || 'all'
    const statusBucket = searchParams.get('statusBucket') || 'all'

    const result = getPossessionCases({
      page,
      pageSize,
      search,
      bank,
      branch,
      stage,
      statusBucket,
    })

    const stats = getPossessionStats()
    const options = getPossessionFilterOptions()

    return NextResponse.json({
      success: true,
      ...result,
      stats,
      options,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch possession cases'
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
    const {
      bank_name,
      branch,
      borrower_name,
      property_details,
      loan_amount,
      outstanding_amount,
      petition_filed = true,
      date_of_filing,
      case_number,
      court_order = false,
      court_order_date = '',
      partial_bill = '',
      partial_bill_paid_date = '',
      is_settled_after_order = false,
      date_of_settlement = '',
      commissioner_fees_paid = false,
      commissioner_fees_date = '',
      commissioner_fees_amount = 0,
      court_fees_paid_by = '',
      pursis_for_writ = false,
      pursis_for_writ_date = '',
      writ_received = false,
      writ_received_date = '',
      notice_to_borrower = false,
      notice_to_borrower_date = '',
      police_bhatta_paid = false,
      police_bhatta_amount = 0,
      police_bhatta_date = '',
      possession_date = '',
      final_bill = '',
      final_bill_number = '',
      final_bill_status = '',
      final_bill_paid_date = '',
      panchnama_report = false,
      panchnama_report_date = '',
      is_case_settled = false,
    } = body

    if (!bank_name || !borrower_name) {
      return NextResponse.json(
        { success: false, error: 'Bank Name and Borrower Name are required fields.' },
        { status: 400 }
      )
    }

    const newCase = createPossessionCase({
      status_bucket: 'ACTIVE',
      bank_name: bank_name.trim(),
      branch: branch?.trim() || 'Jalgaon',
      borrower_name: borrower_name.trim(),
      property_details: property_details?.trim() || '',
      loan_amount: loan_amount?.toString() || '0',
      outstanding_amount: outstanding_amount?.toString() || '0',
      loan_amount_num: 0,
      outstanding_num: 0,
      petition_filed: Boolean(petition_filed),
      date_of_filing: date_of_filing || new Date().toISOString().split('T')[0],
      case_number: case_number?.trim() || 'Pending Assignment',
      court_order: Boolean(court_order),
      court_order_date: court_order_date || '',
      partial_bill: partial_bill || '',
      partial_bill_paid_date: partial_bill_paid_date || '',
      is_settled_after_order: Boolean(is_settled_after_order),
      date_of_settlement: date_of_settlement || '',
      commissioner_fees_paid: Boolean(commissioner_fees_paid),
      commissioner_fees_date: commissioner_fees_date || '',
      commissioner_fees_amount: Number(commissioner_fees_amount) || 0,
      court_fees_paid_by: court_fees_paid_by || '',
      pursis_for_writ: Boolean(pursis_for_writ),
      pursis_for_writ_date: pursis_for_writ_date || '',
      writ_received: Boolean(writ_received),
      writ_received_date: writ_received_date || '',
      notice_to_borrower: Boolean(notice_to_borrower),
      notice_to_borrower_date: notice_to_borrower_date || '',
      police_bhatta_paid: Boolean(police_bhatta_paid),
      police_bhatta_amount: Number(police_bhatta_amount) || 0,
      police_bhatta_date: police_bhatta_date || '',
      possession_date: possession_date || '',
      final_bill: final_bill || '',
      final_bill_number: final_bill_number || '',
      final_bill_status: final_bill_status || '',
      final_bill_paid_date: final_bill_paid_date || '',
      panchnama_report: Boolean(panchnama_report),
      panchnama_report_date: panchnama_report_date || '',
      is_case_settled: Boolean(is_case_settled),
    })

    return NextResponse.json({
      success: true,
      case: newCase,
      message: `SARFAESI Section 14 Case "${newCase.case_number}" registered successfully.`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to register possession case'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
