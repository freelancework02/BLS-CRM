import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const supabase = await createClient()

    const {
      entry_maker_name,
      team_name,
      bank_name,
      branch,
      source_of_report,
      contact_number,
      borrower_applicant,
      file_type,
      case_type,
      years_of_search,
      property_details,
      alloted_to,
      bill_amount,
      advance_payment_details,
      advance_payment_type,
      advance_amount_paid,
      payee_bank_name,
      cheque_number,
    } = body

    if (!borrower_applicant || !bank_name || !team_name) {
      return NextResponse.json(
        { error: 'Borrower Name, Bank Name, and Team Name are required fields.' },
        { status: 400 }
      )
    }

    // Determine Team Prefix
    let prefix = 'DEF'
    const teamLower = String(team_name).toLowerCase()
    if (teamLower.includes('spartan')) prefix = 'SPT'
    else if (teamLower.includes('attorney') || teamLower.includes('aia')) prefix = 'AIA'
    else if (teamLower.includes('management') || teamLower.includes('mgt')) prefix = 'MGT'
    else if (teamLower.includes('court') || teamLower.includes('scriptus')) prefix = 'SCR'

    // Format current date as YYMMDD
    const now = new Date()
    const yy = String(now.getFullYear()).slice(-2)
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    const dd = String(now.getDate()).padStart(2, '0')
    const datePrefix = `${prefix}-${yy}${mm}${dd}`

    // Count cases today with this prefix to get sequential number
    const { count } = await supabase
      .from('case_inward_entries')
      .select('*', { count: 'exact', head: true })
      .ilike('unique_code', `${datePrefix}-%`)

    const seq = (count || 0) + 1
    const randomSuffix = Math.floor(1000 + Math.random() * 9000)
    const unique_code = `${datePrefix}-${String(seq).padStart(2, '0')}${String(randomSuffix).slice(-2)}`

    const newRecord = {
      unique_code,
      in_timestamp: now.toISOString(),
      entry_maker_email: 'staff@bls.com',
      entry_maker_name: entry_maker_name || 'Staff',
      team_name,
      bank_name,
      branch: branch || null,
      source_of_report: source_of_report || null,
      contact_number: contact_number || null,
      borrower_applicant,
      file_type: file_type || 'LSR',
      case_type: case_type || null,
      years_of_search: years_of_search || '13 years',
      property_details: property_details || null,
      alloted_to: alloted_to || null,
      bill_amount: Number(bill_amount) || 0,
      advance_payment_details: advance_payment_details === 'Yes' ? 'Yes' : 'No',
      advance_payment_type: advance_payment_details === 'Yes' ? advance_payment_type : null,
      advance_amount_paid: advance_payment_details === 'Yes' ? Number(advance_amount_paid) || 0 : 0,
      payee_bank_name: advance_payment_details === 'Yes' ? payee_bank_name : null,
      cheque_number: cheque_number || null,
    }

    const { error } = await supabase.from('case_inward_entries').insert(newRecord)

    if (error) {
      console.error('Inward entry insertion error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      unique_code,
      message: 'Inward entry registered successfully into CRM database.',
      data: newRecord,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal Server Error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
