import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { addInwardEntry, getInwardEntries, syncCaseStoreFromSupabase } from '@/lib/caseStore'
import { getCurrentEmployee, getUserTeamScope } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    await syncCaseStoreFromSupabase()
    const employee = await getCurrentEmployee()
    const teamScope = getUserTeamScope(employee)

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const pageSize = parseInt(searchParams.get('pageSize') || '6', 10)
    const team = teamScope || searchParams.get('team') || ''
    const bank = searchParams.get('bank') || ''
    const query = searchParams.get('q') || ''
    const sla = searchParams.get('sla') || 'all'

    const result = getInwardEntries({
      page,
      pageSize,
      team,
      bank,
      query,
      sla,
    })

    const formattedRecords = result.records.map((c) => ({
      unique_code: c.unique_code,
      borrower_applicant: c.borrower_applicant || '—',
      bank_name: c.bank_name || '—',
      team_name: c.team_name,
      file_type: c.file_type || 'LSR',
      date: c.in_timestamp
        ? new Date(c.in_timestamp).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          })
        : '—',
      in_timestamp: c.in_timestamp,
      aging_color: c.aging_color,
      sla_status: c.sla_status,
      alloted_to: c.alloted_to,
      ...(employee ? { bill_amount: c.bill_amount } : {}),
    }))

    return NextResponse.json({
      success: true,
      records: formattedRecords,
      totalCount: result.totalCount,
      totalPages: result.totalPages,
      colorCounts: result.colorCounts,
      currentPage: result.currentPage,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to fetch inward entries'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const employee = await getCurrentEmployee()
    if (!employee) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Valid session required to create In Entry' },
        { status: 401 }
      )
    }

    const body = await request.json()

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

    // Calculate sequence from local caseStore first (sub-millisecond & zero network dependency)
    let seq = 1
    try {
      const { records } = getInwardEntries({ page: 1, pageSize: 500, query: datePrefix })
      const matchingCount = records.filter((r) => r.unique_code && r.unique_code.startsWith(datePrefix)).length
      if (matchingCount > 0) {
        seq = matchingCount + 1
      }
    } catch {
      // fallback
    }

    const randomSuffix = Math.floor(1000 + Math.random() * 9000)
    const unique_code = `${datePrefix}-${String(seq).padStart(2, '0')}${String(randomSuffix).slice(-2)}`

    const newRecord = {
      unique_code,
      in_timestamp: now.toISOString(),
      entry_maker_email: employee.email || 'staff@bls.com',
      entry_maker_name: entry_maker_name || employee.full_name || 'Aarti Chauhan',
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
      alloted_to: alloted_to || 'Unassigned',
      bill_amount: Number(bill_amount) || 0,
      advance_payment_details: advance_payment_details === 'Yes' ? 'Yes' : 'No',
      advance_payment_type: advance_payment_details === 'Yes' ? advance_payment_type : null,
      advance_amount_paid: advance_payment_details === 'Yes' ? Number(advance_amount_paid) || 0 : 0,
      payee_bank_name: advance_payment_details === 'Yes' ? payee_bank_name : null,
      cheque_number: cheque_number || null,
    }

    // Save synchronously to high-performance caseStore (instant, assigned Day 1 Green SLA)
    let savedRecord = null
    try {
      savedRecord = addInwardEntry({
        ...newRecord,
      })
    } catch (storeErr) {
      console.warn('Local caseStore insertion warning:', storeErr)
    }

    // Save to Supabase synchronously so Vercel serverless instances share the record immediately
    try {
      const supabaseAdmin = createAdminClient()
      if (supabaseAdmin) {
        const { error } = await supabaseAdmin.from('case_inward_entries').insert(newRecord)
        if (error) console.warn('Supabase insertion warning:', error.message)
      }
    } catch (err: unknown) {
      console.warn('Supabase offline mode:', err instanceof Error ? err.message : err)
    }

    return NextResponse.json({
      success: true,
      unique_code,
      message: 'In Register entry submitted successfully. Assigned Day 1 (Green) SLA.',
      data: savedRecord || newRecord,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal Server Error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
