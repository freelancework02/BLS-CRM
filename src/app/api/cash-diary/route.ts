import { NextRequest, NextResponse } from 'next/server'
import {
  addCashDiaryEntry,
  getCashDiaryEntries,
  getCashDiaryStats,
  generateNextVoucherNo,
  CashDiaryQueryParams,
  CashPaymentMode,
} from '@/lib/cashDiaryStore'
import { getCurrentEmployee, getUserTeamScope } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const employee = await getCurrentEmployee()
    if (!employee) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Valid session required' },
        { status: 401 }
      )
    }
    const teamScope = getUserTeamScope(employee)

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const pageSize = parseInt(searchParams.get('pageSize') || '20', 10)
    const query = searchParams.get('q') || ''
    const team = teamScope || searchParams.get('team') || ''
    const category = searchParams.get('category') || ''
    const paymentMode = searchParams.get('paymentMode') || ''
    const dateFilter = (searchParams.get('dateFilter') as CashDiaryQueryParams['dateFilter']) || 'all'
    const startDate = searchParams.get('startDate') || ''
    const endDate = searchParams.get('endDate') || ''
    const nextVoucherForDate = searchParams.get('nextVoucherForDate')

    if (nextVoucherForDate) {
      const nextVoucher = generateNextVoucherNo(nextVoucherForDate)
      return NextResponse.json({ nextVoucher })
    }

    const queryParams: CashDiaryQueryParams = {
      page,
      pageSize,
      query,
      team,
      category,
      paymentMode,
      dateFilter,
      startDate,
      endDate,
    }

    const result = getCashDiaryEntries(queryParams)
    const stats = getCashDiaryStats(team || undefined)

    return NextResponse.json({
      success: true,
      ...result,
      stats,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch cash diary records'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const employee = await getCurrentEmployee()
    if (!employee) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Valid session required' },
        { status: 401 }
      )
    }
    const body = await request.json()

    const {
      entry_date,
      entry_time,
      amount,
      given_to_name,
      given_to_team,
      given_to_role,
      expense_category,
      payment_mode = 'Cash',
      linked_case_code,
      given_by_name,
      remarks,
      receipt_voucher_ref,
      voucher_no,
    } = body

    // Validation
    const parsedAmount = Number(amount)
    if (!parsedAmount || parsedAmount <= 0) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid disbursement amount greater than 0.' },
        { status: 400 }
      )
    }

    if (!given_to_name || !given_to_name.trim()) {
      return NextResponse.json(
        { success: false, error: 'Please specify the name of the person taking the money.' },
        { status: 400 }
      )
    }

    if (!given_to_team || !given_to_team.trim()) {
      return NextResponse.json(
        { success: false, error: 'Please select which team the person belongs to.' },
        { status: 400 }
      )
    }

    if (!expense_category || !expense_category.trim()) {
      return NextResponse.json(
        { success: false, error: 'Please select an expense reason / category.' },
        { status: 400 }
      )
    }

    const authorizerName =
      given_by_name?.trim() || employee?.full_name || employee?.username || 'Cashier / Admin'

    const newRecord = addCashDiaryEntry({
      entry_date: entry_date || new Date().toISOString().split('T')[0],
      entry_time: entry_time || new Date().toTimeString().slice(0, 5),
      amount: parsedAmount,
      given_to_name: given_to_name.trim(),
      given_to_team: given_to_team.trim(),
      given_to_role: given_to_role?.trim() || 'Advocate / Staff',
      expense_category: expense_category.trim(),
      payment_mode: (payment_mode as CashPaymentMode) || 'Cash',
      linked_case_code: linked_case_code?.trim() || undefined,
      given_by_name: authorizerName,
      remarks: remarks?.trim() || 'Disbursed against office expense voucher',
      receipt_voucher_ref: receipt_voucher_ref?.trim() || undefined,
      voucher_no: voucher_no?.trim() || undefined,
    })

    // Try Supabase sync in background (non-blocking for fast response)
    try {
      const supabase = await createClient()
      await supabase.from('cash_diary_entries').upsert({
        id: newRecord.id,
        voucher_no: newRecord.voucher_no,
        entry_date: newRecord.entry_date,
        entry_time: newRecord.entry_time,
        amount: newRecord.amount,
        given_to_name: newRecord.given_to_name,
        given_to_team: newRecord.given_to_team,
        given_to_role: newRecord.given_to_role,
        expense_category: newRecord.expense_category,
        payment_mode: newRecord.payment_mode,
        linked_case_code: newRecord.linked_case_code,
        given_by_name: newRecord.given_by_name,
        remarks: newRecord.remarks,
        receipt_voucher_ref: newRecord.receipt_voucher_ref,
        created_at: newRecord.created_at,
        created_by_id: employee?.employee_id || null,
      })
    } catch (dbErr) {
      // Local store succeeded; DB sync is secondary/offline-tolerant
      console.warn('Cash Diary DB sync info:', dbErr)
    }

    return NextResponse.json({
      success: true,
      data: newRecord,
      message: `Cash voucher ${newRecord.voucher_no} of ₹${newRecord.amount.toLocaleString('en-IN')} successfully registered to ${newRecord.given_to_name}!`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to register cash entry'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
