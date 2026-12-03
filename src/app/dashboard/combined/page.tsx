import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Layers,
  Search,
  Filter,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Shield,
  Clock
} from 'lucide-react'
import { getCurrentEmployee, getUserTeamScope } from '@/lib/auth'
import { getCombinedEntries, syncCaseStoreFromSupabase } from '@/lib/caseStore'
import BankLogo from '@/components/BankLogo'
import '@/components/DataTable.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'In & Out Master — BLS Legal CRM',
  description: 'Full 360-degree In & Out Case Lifecycle matching 37-column Excel Combined Sheet with Aging SLA tracking.',
}

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function CombinedMasterPage({ searchParams }: PageProps) {
  await syncCaseStoreFromSupabase()
  const employee = await getCurrentEmployee()
  const teamScope = getUserTeamScope(employee)

  const resolvedParams = await searchParams
  const page = parseInt((resolvedParams.page as string) || '1', 10)
  const query = (resolvedParams.q as string) || (resolvedParams.code as string) || ''
  const teamFilter = teamScope || (resolvedParams.team as string) || ''
  const statusFilter = (resolvedParams.status as string) || 'all'
  const pageSize = 20

  const {
    records,
    totalCount,
    totalPages
  } = getCombinedEntries({
    page,
    pageSize,
    query,
    team: teamFilter,
    status: statusFilter,
  })

  const from = (page - 1) * pageSize
  const to = from + records.length - 1

  return (
    <div className="data-page">
      {/* Header */}
      <div className="data-page-header">
        <div>
          <div className="data-page-tag">
            {teamScope ? <Shield size={14} /> : <Layers size={14} />}
            <span>{teamScope ? `${teamScope} Case Lifecycle` : 'In & Out Master Lifecycle'}</span>
          </div>
          <h1 className="data-page-title">
            {teamScope ? `${teamScope} In & Out Records` : 'In & Out Master Records & Aging SLA'}
          </h1>
          <p className="data-page-desc">
            {teamScope
              ? `In & Out case lifecycle for ${teamScope} team (${totalCount.toLocaleString()} total cases).`
              : `Complete In & Out case records with aging SLA and delivery status (${totalCount.toLocaleString()} total cases).`}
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
            <option value="all">All In & Out Statuses</option>
            <option value="out">Out (Completed)</option>
            <option value="pending">In (Active Pending)</option>
            <option value="cancel">Cancelled Cases</option>
          </select>

          <button
            type="submit"
            className="btn-page"
            style={{ background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)', color: '#FFFFFF', border: '1px solid rgba(37,99,235,0.4)', fontWeight: 700 }}
          >
            <Filter size={14} />
            <span>Filter</span>
          </button>

          {(query || (!teamScope && teamFilter) || (statusFilter && statusFilter !== 'all')) && (
            <Link href="/dashboard/combined" className="btn-page">
              <RotateCcw size={13} />
              <span>Reset</span>
            </Link>
          )}
        </div>
      </form>

      {/* Table */}
      <div className="table-card">
        <div className="table-responsive-wrapper">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Unique Code</th>
                <th>Status</th>
                <th style={{ minWidth: '140px' }}>SLA Aging</th>
                <th>In Timestamp</th>
                <th>Out Timestamp</th>
                <th>TAT (Hours)</th>
                <th>Team</th>
                <th>Bank / NBFC</th>
                <th>Borrower / Applicant</th>
                <th>File Type</th>
                <th>Cheque No.</th>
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
                    <tr key={r.unique_code} className={`row-aging-${r.aging.color.toLowerCase()}`}>
                      <td>
                        <span className="table-code">{r.unique_code}</span>
                      </td>
                      <td>
                        <span className={`status-badge ${isCancel ? 'cancel' : isPending ? 'pending' : 'out'}`}>
                          {isCancel ? 'Cancelled' : isPending ? 'In (Pending)' : 'Out'}
                        </span>
                      </td>
                      <td>
                        <span className={`aging-badge ${r.aging.color.toLowerCase()}`}>
                          <span className="aging-dot" />
                          <span>{r.aging.label}</span>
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
                      <td style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          <BankLogo bankName={r.bank_name} size={18} />
                          <span>{r.bank_name}</span>
                        </div>
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>{r.borrower_applicant}</td>
                      <td style={{ color: 'var(--color-gold-dark)', fontWeight: 600 }}>{r.file_type}</td>
                      <td>
                        {r.cheque_number ? (
                          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#D97706', background: '#FEF3C7', padding: '2px 8px', borderRadius: '4px', fontSize: '12px' }}>
                            {r.cheque_number}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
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
                  <td colSpan={17} style={{ textAlign: 'center', padding: '40px 20px', color: '#64748B' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                      <Clock size={28} style={{ color: '#94A3B8' }} />
                      <strong style={{ color: '#334155' }}>No In & Out case records found</strong>
                      <span style={{ fontSize: '12px' }}>Check search filters or reset filter selections.</span>
                    </div>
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
            <strong>{totalCount.toLocaleString()}</strong> In & Out records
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
