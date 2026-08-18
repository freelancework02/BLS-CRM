import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Layers,
  Search,
  Filter,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Shield
} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getCurrentEmployee, getUserTeamScope } from '@/lib/auth'
import '@/components/DataTable.css'

export const metadata: Metadata = {
  title: 'Combined Master — BLS Legal CRM',
  description: 'Full 360-degree Case Lifecycle matching 37-column Excel Combined Sheet.',
}

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

interface CombinedRow {
  unique_code: string
  status: string
  in_timestamp: string | null
  out_timestamp: string | null
  tat_hours: number | null
  team_name: string
  bank_name: string
  borrower_applicant: string
  file_type: string
  alloted_to: string
  report_made_by: string
  report_checked_by: string
  bill_amount: number
  billing: string
  final_payment_mode: string
}

export default async function CombinedMasterPage({ searchParams }: PageProps) {
  const employee = await getCurrentEmployee()
  const teamScope = getUserTeamScope(employee)

  const resolvedParams = await searchParams
  const page = parseInt((resolvedParams.page as string) || '1', 10)
  const query = (resolvedParams.q as string) || (resolvedParams.code as string) || ''
  const teamFilter = teamScope || (resolvedParams.team as string) || ''
  const statusFilter = (resolvedParams.status as string) || ''
  const pageSize = 20

  const supabase = await createClient()

  let records: CombinedRow[] = []
  let totalCount = 0

  if (statusFilter === 'Out' || statusFilter === 'Cancel') {
    // 1. Query outward entries first when filtering by outward status
    let outQuery = supabase
      .from('case_outward_entries')
      .select('*', { count: 'exact' })
      .order('out_timestamp', { ascending: false })

    if (teamFilter) {
      outQuery = outQuery.eq('team_name', teamFilter)
    }

    if (statusFilter === 'Out') {
      outQuery = outQuery.ilike('status', '%Out%')
    } else if (statusFilter === 'Cancel') {
      outQuery = outQuery.ilike('status', '%Cancel%')
    }

    if (query) {
      outQuery = outQuery.or(`unique_code.ilike.%${query}%,report_made_by.ilike.%${query}%,report_checked_by.ilike.%${query}%`)
    }

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1
    const { data: outRecords, count } = await outQuery.range(from, to)
    totalCount = count || 0

    if (outRecords && outRecords.length > 0) {
      const uniqueCodes = outRecords.map((r) => r.unique_code).filter(Boolean)
      const { data: inData } = await supabase
        .from('case_inward_entries')
        .select('*')
        .in('unique_code', uniqueCodes)

      const inMap = new Map((inData || []).map((r) => [r.unique_code, r]))

      records = outRecords.map((outRec) => {
        const inRec = inMap.get(outRec.unique_code)
        let tat: number | null = null
        if (inRec?.in_timestamp && outRec.out_timestamp) {
          const t1 = new Date(inRec.in_timestamp).getTime()
          const t2 = new Date(outRec.out_timestamp).getTime()
          tat = Math.max(0, Math.round(((t2 - t1) / (1000 * 60 * 60)) * 10) / 10)
        }

        return {
          unique_code: outRec.unique_code,
          status: outRec.status || 'Out',
          in_timestamp: inRec?.in_timestamp || outRec.out_timestamp,
          out_timestamp: outRec.out_timestamp,
          tat_hours: tat,
          team_name: inRec?.team_name || outRec.team_name || teamFilter || 'Defenders',
          bank_name: inRec?.bank_name || '—',
          borrower_applicant: inRec?.borrower_applicant || '—',
          file_type: inRec?.file_type || 'LSR',
          alloted_to: inRec?.alloted_to || 'Unassigned',
          report_made_by: outRec.report_made_by || '—',
          report_checked_by: outRec.report_checked_by || '—',
          bill_amount: inRec?.bill_amount || 0,
          billing: outRec.billing || 'Yes',
          final_payment_mode: outRec.final_payment_mode || 'Credit',
        }
      })
    }
  } else {
    // 2. Default: Query inward entries as master spine and join outward dispatches
    let inQuery = supabase
      .from('case_inward_entries')
      .select('*', { count: 'exact' })
      .order('in_timestamp', { ascending: false })

    if (teamFilter) {
      inQuery = inQuery.eq('team_name', teamFilter)
    }

    if (query) {
      inQuery = inQuery.or(`borrower_applicant.ilike.%${query}%,unique_code.ilike.%${query}%,property_details.ilike.%${query}%`)
    }

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1
    const { data: inRecords, count } = await inQuery.range(from, to)
    totalCount = count || 0

    if (inRecords && inRecords.length > 0) {
      const uniqueCodes = inRecords.map((r) => r.unique_code).filter(Boolean)
      const { data: outData } = await supabase
        .from('case_outward_entries')
        .select('*')
        .in('unique_code', uniqueCodes)

      const outMap = new Map((outData || []).map((r) => [r.unique_code, r]))

      records = inRecords.map((inRec) => {
        const outRec = outMap.get(inRec.unique_code)
        let tat: number | null = null
        if (inRec.in_timestamp && outRec?.out_timestamp) {
          const t1 = new Date(inRec.in_timestamp).getTime()
          const t2 = new Date(outRec.out_timestamp).getTime()
          tat = Math.max(0, Math.round(((t2 - t1) / (1000 * 60 * 60)) * 10) / 10)
        }

        const rawStatus = outRec?.status || (outRec ? 'Out' : 'Pending')

        return {
          unique_code: inRec.unique_code,
          status: rawStatus,
          in_timestamp: inRec.in_timestamp,
          out_timestamp: outRec?.out_timestamp || null,
          tat_hours: tat,
          team_name: inRec.team_name,
          bank_name: inRec.bank_name,
          borrower_applicant: inRec.borrower_applicant,
          file_type: inRec.file_type,
          alloted_to: inRec.alloted_to || 'Unassigned',
          report_made_by: outRec?.report_made_by || '—',
          report_checked_by: outRec?.report_checked_by || '—',
          bill_amount: inRec.bill_amount || 0,
          billing: outRec?.billing || 'Yes',
          final_payment_mode: outRec?.final_payment_mode || 'Credit',
        }
      })
    }
  }

  const totalPages = Math.ceil(totalCount / pageSize)
  const from = (page - 1) * pageSize
  const to = from + records.length - 1

  return (
    <div className="data-page">
      {/* Header */}
      <div className="data-page-header">
        <div>
          <div className="data-page-tag">
            {teamScope ? <Shield size={14} /> : <Layers size={14} />}
            <span>{teamScope ? `${teamScope} 360° Lifecycle` : '360° Case Lifecycle'}</span>
          </div>
          <h1 className="data-page-title">
            {teamScope ? `${teamScope} Master Records` : 'Combined Master Records'}
          </h1>
          <p className="data-page-desc">
            {teamScope
              ? `Full 360-degree case lifecycle matching all attributes for ${teamScope} team (${totalCount.toLocaleString()} cases).`
              : `Full 360-degree Case Lifecycle matching 37-column Excel Combined Sheet (${totalCount.toLocaleString()} total cases).`}
          </p>
        </div>
      </div>

      {/* Filter / Search */}
      <form method="GET" className="table-controls-card">
        <div className="search-input-group">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            name="q"
            defaultValue={query}
            placeholder="Search by Unique Code, Borrower, Bank..."
            className="search-input"
          />
        </div>

        <div className="filter-group">
          {teamScope ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                background: '#EFF6FF',
                border: '1px solid #BFDBFE',
                borderRadius: '8px',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#1E40AF',
              }}
            >
              <Shield size={13} />
              <span>Team: {teamScope}</span>
            </div>
          ) : (
            <select name="team" defaultValue={teamFilter} className="filter-select">
              <option value="">All Teams (5)</option>
              <option value="Defenders">Defenders</option>
              <option value="Spartans">Spartans</option>
              <option value="Attorney in Action">Attorney in Action</option>
              <option value="Management">Management</option>
              <option value="Scriptus">Scriptus</option>
            </select>
          )}

          <select name="status" defaultValue={statusFilter} className="filter-select">
            <option value="">All Statuses</option>
            <option value="Out">Completed (Out)</option>
            <option value="Cancel">Cancelled</option>
            <option value="Pending">Pending</option>
          </select>

          <button
            type="submit"
            className="btn-page"
            style={{ background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)', color: '#FFFFFF', border: '1px solid rgba(217,119,6,0.4)', fontWeight: 700 }}
          >
            <Filter size={14} />
            <span>Filter</span>
          </button>

          {(query || (!teamScope && teamFilter) || statusFilter) && (
            <Link href="/dashboard/combined" className="btn-page">
              <RotateCcw size={13} />
              <span>Clear</span>
            </Link>
          )}
        </div>
      </form>

      {/* Master 360 Table */}
      <div className="table-card">
        <div className="table-responsive-wrapper">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Unique Code</th>
                <th>Lifecycle</th>
                <th>In Timestamp</th>
                <th>Out Timestamp</th>
                <th>TAT (Hours)</th>
                <th>Team</th>
                <th>Bank / NBFC</th>
                <th>Borrower / Applicant</th>
                <th>File Type</th>
                <th>Alloted To</th>
                <th>Report Made By</th>
                <th>Report Checked By</th>
                <th>Bill Amount</th>
                <th>Billing</th>
                <th>Payment Mode</th>
              </tr>
            </thead>
            <tbody>
              {records && records.length > 0 ? (
                records.map((r) => {
                  const status = (r.status || 'Pending').toLowerCase()
                  const isCancel = status.includes('cancel')
                  const isPending = status.includes('pending')
                  const tat = r.tat_hours

                  return (
                    <tr key={r.unique_code}>
                      <td>
                        <span className="table-code">{r.unique_code}</span>
                      </td>
                      <td>
                        <span className={`status-badge ${isCancel ? 'cancel' : isPending ? 'pending' : 'out'}`}>
                          {isCancel ? 'Cancelled' : isPending ? 'Pending' : 'Out'}
                        </span>
                      </td>
                      <td>
                        {r.in_timestamp ? new Date(r.in_timestamp).toLocaleString('en-IN', {
                          day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                        }) : '—'}
                      </td>
                      <td>
                        {r.out_timestamp ? new Date(r.out_timestamp).toLocaleString('en-IN', {
                          day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                        }) : '—'}
                      </td>
                      <td style={{ fontWeight: 700, color: tat && tat < 24 ? '#059669' : '#D97706' }}>
                        {tat !== null ? `${tat}h` : '—'}
                      </td>
                      <td style={{ fontWeight: 600 }}>{r.team_name}</td>
                      <td style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{r.bank_name}</td>
                      <td style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>{r.borrower_applicant}</td>
                      <td style={{ color: 'var(--color-gold-dark)', fontWeight: 600 }}>{r.file_type}</td>
                      <td style={{ color: '#1E40AF', fontWeight: 600 }}>{r.alloted_to}</td>
                      <td style={{ color: '#1E40AF', fontWeight: 600 }}>{r.report_made_by}</td>
                      <td style={{ color: '#B45309', fontWeight: 600 }}>{r.report_checked_by}</td>
                      <td style={{ fontWeight: 700, color: '#059669' }}>
                        ₹{Number(r.bill_amount).toLocaleString('en-IN')}
                      </td>
                      <td>{r.billing}</td>
                      <td>{r.final_payment_mode}</td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={15} style={{ textAlign: 'center', padding: '32px', color: '#64748B' }}>
                    No matching combined records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="table-footer">
          <div>
            Showing <strong>{records.length > 0 ? from + 1 : 0}</strong> to <strong>{Math.min(to + 1, totalCount)}</strong> of{' '}
            <strong>{totalCount.toLocaleString()}</strong> combined records
          </div>
          <div className="pagination-group">
            {page > 1 && (
              <Link href={`/dashboard/combined?page=${page - 1}&q=${query}${teamScope ? '' : `&team=${teamFilter}`}&status=${statusFilter}`} className="btn-page">
                <ChevronLeft size={14} />
                <span>Previous</span>
              </Link>
            )}
            <span style={{ padding: '6px 12px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
              Page {page} of {totalPages || 1}
            </span>
            {page < totalPages && (
              <Link href={`/dashboard/combined?page=${page + 1}&q=${query}${teamScope ? '' : `&team=${teamFilter}`}&status=${statusFilter}`} className="btn-page">
                <span>Next</span>
                <ChevronRight size={14} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
