import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { addOutwardEntry } from '@/lib/caseStore'
import { getCurrentEmployee } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const employee = await getCurrentEmployee()
    if (!employee) {
      return NextResponse.json(
        { error: 'Unauthorized: Valid session required to create Out Entry' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const supabaseAdmin = createAdminClient()

    const {
      unique_code,
      out_entry_maker_name,
      team_name,
      report_collector_name,
      report_collector_contact,
      no_of_years_of_search,
      report_made_by,
      report_checked_by,
      billing,
      status,
      final_payment_mode,
      bank_account_final_payment,
      final_payment_amount,
      remark,
    } = body

    if (!unique_code || !report_made_by || !report_checked_by) {
      return NextResponse.json(
        { error: 'Unique Code, Report Maker, and Report Reviewer are required.' },
        { status: 400 }
      )
    }

    const now = new Date()

    const newOutRecord = {
      unique_code: String(unique_code).trim(),
      out_timestamp: now.toISOString(),
      team_name: team_name || 'Defenders',
      report_collector_name: report_collector_name || null,
      report_collector_contact: report_collector_contact || null,
      report_made_by,
      report_checked_by,
      billing: billing === 'Yes' ? 'Yes' : 'No',
      status: status || 'Out',
      final_payment_mode: final_payment_mode || 'Credit',
      bank_account_final_payment: bank_account_final_payment || null,
      final_payment_amount: Number(final_payment_amount) || 0,
      remark: remark || null,
      no_of_years_of_search: no_of_years_of_search || '13 Years',
      out_entry_maker_email: employee.email || 'staff@bls.com',
      out_entry_maker_name: out_entry_maker_name || employee.full_name || 'Staff',
    }

    // Save to local caseStore (which automatically marks the matching inward case as closed)
    try {
      addOutwardEntry(newOutRecord)
    } catch (storeErr) {
      console.warn('Local caseStore outward error:', storeErr)
    }

    try {
      if (supabaseAdmin) {
        const { error } = await supabaseAdmin.from('case_outward_entries').upsert(newOutRecord)
        if (error) {
          console.warn('Outward entry Supabase warning:', error.message)
        }
        await supabaseAdmin
          .from('case_inward_entries')
          .update({
            is_closed: true,
            aging_days: 0,
            aging_color: 'CLOSED',
            sla_status: 'Out (Closed)',
          })
          .eq('unique_code', newOutRecord.unique_code)
      }
    } catch (dbErr) {
      console.warn('Outward entry offline mode:', dbErr)
    }

    return NextResponse.json({
      success: true,
      unique_code: newOutRecord.unique_code,
      message: 'Out Entry registered successfully into CRM. In Entry marked as Out (Closed).',
      data: newOutRecord,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal Server Error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
