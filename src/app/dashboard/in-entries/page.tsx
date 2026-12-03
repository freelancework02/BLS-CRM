import type { Metadata } from 'next'
import Link from 'next/link'
import {
  FolderDown,
  Plus,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Shield,
  Clock,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react'
import { getCurrentEmployee, getUserTeamScope } from '@/lib/auth'
import { getInwardEntries, syncCaseStoreFromSupabase } from '@/lib/caseStore'
import BankLogo from '@/components/BankLogo'
import '@/components/DataTable.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'In Entries — BLS Legal CRM',
  description: 'Master In Entries with Dynamic Aging SLA (Green, Yellow, Orange, Red) & 22 Attributes.',
}

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function InEntriesPage({ searchParams }: PageProps) {
  await syncCaseStoreFromSupabase()
  const employee = await getCurrentEmployee()
  const teamScope = getUserTeamScope(employee)

  const resolvedParams = await searchParams
  const page = parseInt((resolvedParams.page as string) || '1', 10)
  const query = (resolvedParams.q as string) || ''
  const teamFilter = teamScope || (resolvedParams.team as string) || ''
  const bankFilter = (resolvedParams.bank as string) || ''
  const slaFilter = ((resolvedParams.sla as string) || 'all').toLowerCase()
  const pageSize = 25

  const {
    records,
    totalCount,
    totalPages,
    colorCounts
  } = getInwardEntries({
    page,
    pageSize,
    query,
    team: teamFilter,
    bank: bankFilter,
    sla: slaFilter,
  })

  const from = (page - 1) * pageSize
  const to = from + records.length - 1

  const getTeamClass = (team: string) => {
    if (team.includes('Defender')) return 'team-defenders'
    if (team.includes('Spartan')) return 'team-spartans'
    if (team.includes('Attorney')) return 'team-aia'
    if (team.includes('Management')) return 'team-management'
    return 'team-scriptus'
  }

  return (
    <div className="data-page">
      {/* Header */}
      <div className="data-page-header">
        <div>
          <div className="data-page-tag">
            {teamScope ? <Shield size={14} /> : <FolderDown size={14} />}
            <span>{teamScope ? `${teamScope} Team Scope` : 'In Entry Repository'}</span>
          </div>
          <h1 className="data-page-title">
            {teamScope ? `${teamScope} In Entries` : 'In Entries & Aging SLA'}
          </h1>
          <p className="data-page-desc">
            Track real-time TAT progression: 🟢 Days 1-2 (Green), 🟡 Days 3-4 (Yellow), 🟠 Days 5-7 (Orange), 🔴 Day 8+ (Red Alert until Out).
          </p>
        </div>
        <div>
          <Link
            href="/dashboard/in-entries/new"
            className="btn-page"
            style={{
              background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
              color: '#FFFFFF',
              fontWeight: 700,
              padding: '9px 18px',
              fontSize: '13px',
              borderRadius: '10px',
              border: '1px solid rgba(37, 99, 235, 0.4)',
              boxShadow: '0 2px 8px rgba(37, 99, 235, 0.25)',
            }}
          >
            <Plus size={16} />
            <span>New In Entry</span>
          </Link>
        </div>
      </div>

      {/* SLA Aging Filter Tabs (Green -> Yellow -> Orange -> Red -> Closed) */}
      <div className="sla-tabs-toolbar">
        <Link
          href={`/dashboard/in-entries?q=${query}&team=${teamFilter}&bank=${bankFilter}&sla=all`}
          className={`sla-tab-btn ${slaFilter === 'all' ? 'active all' : ''}`}
        >
          <span>All Cases</span>
          <span className="sla-count-pill">{colorCounts.ALL.toLocaleString()}</span>
        </Link>
        <Link
          href={`/dashboard/in-entries?q=${query}&team=${teamFilter}&bank=${bankFilter}&sla=green`}
          className={`sla-tab-btn ${slaFilter === 'green' ? 'active green' : ''}`}
        >
          <span>🟢 Days 1-2 (Green)</span>
          <span className="sla-count-pill">{colorCounts.GREEN}</span>
        </Link>
        <Link
          href={`/dashboard/in-entries?q=${query}&team=${teamFilter}&bank=${bankFilter}&sla=yellow`}
          className={`sla-tab-btn ${slaFilter === 'yellow' ? 'active yellow' : ''}`}
        >
          <span>🟡 Days 3-4 (Yellow)</span>
          <span className="sla-count-pill">{colorCounts.YELLOW}</span>
        </Link>
        <Link
          href={`/dashboard/in-entries?q=${query}&team=${teamFilter}&bank=${bankFilter}&sla=orange`}
          className={`sla-tab-btn ${slaFilter === 'orange' ? 'active orange' : ''}`}
        >
          <span>🟠 Days 5-7 (Orange)</span>
          <span className="sla-count-pill">{colorCounts.ORANGE}</span>
        </Link>
        <Link
          href={`/dashboard/in-entries?q=${query}&team=${teamFilter}&bank=${bankFilter}&sla=red`}
          className={`sla-tab-btn ${slaFilter === 'red' ? 'active red' : ''}`}
        >
          <span>🔴 Day 8+ (Red Alert)</span>
          <span className="sla-count-pill">{colorCounts.RED}</span>
        </Link>
        <Link
          href={`/dashboard/in-entries?q=${query}&team=${teamFilter}&bank=${bankFilter}&sla=closed`}
          className={`sla-tab-btn ${slaFilter === 'closed' ? 'active closed' : ''}`}
        >
          <span>✓ Out (Closed)</span>
          <span className="sla-count-pill">{colorCounts.CLOSED.toLocaleString()}</span>
        </Link>
      </div>

      {/* Search & Filters */}
      <form method="GET" className="table-controls-card">
        <input type="hidden" name="sla" value={slaFilter} />
        <div className="search-input-group">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            name="q"
            defaultValue={query}
            placeholder="Search by Borrower, Unique Code, Property, Bank..."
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

          <button
            type="submit"
            className="btn-page"
            style={{ background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)', color: '#FFFFFF', border: '1px solid rgba(37,99,235,0.4)', fontWeight: 700 }}
          >
            <Filter size={14} />
            <span>Filter</span>
          </button>

          {(query || (!teamScope && teamFilter) || bankFilter || slaFilter !== 'all') && (
            <Link href="/dashboard/in-entries" className="btn-page">
              <RotateCcw size={13} />
              <span>Reset</span>
            </Link>
          )}
        </div>
      </form>

      {/* Table with SLA Aging Column & Row Accents */}
      <div className="table-card">
        <div className="table-responsive-wrapper">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Unique Code</th>
                <th style={{ minWidth: '150px' }}>SLA Aging</th>
                <th>In Timestamp</th>
                <th>Team</th>
                <th>Bank / NBFC</th>
                <th>Branch</th>
                <th>Borrower / Applicant</th>
                <th>File Type</th>
                <th>Cheque No.</th>
                <th>Case Type</th>
                <th>Years of Search</th>
                <th>Gat / CTS No.</th>
                <th>Alloted To</th>
                <th>Bill Amount</th>
                <th>Adv. Details</th>
              </tr>
            </thead>
            <tbody>
              {records && records.length > 0 ? (
                records.map((r) => (
                  <tr key={r.unique_code} className={`row-aging-${r.aging_color.toLowerCase()}`}>
                    <td>
                      <Link href={`/dashboard/combined?code=${r.unique_code}`} className="table-code">
                        {r.unique_code}
                      </Link>
                    </td>
                    <td>
                      <span className={`aging-badge ${r.aging_color.toLowerCase()}`}>
                        <span className="aging-dot" />
                        <span>{r.sla_status}</span>
                      </span>
                    </td>
                    <td>
                      {r.in_timestamp ? new Date(r.in_timestamp).toLocaleString('en-IN', {
                        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                      }) : '—'}
                    </td>
                    <td>
                      <span className={`team-pill ${getTeamClass(r.team_name)}`}>
                        {r.team_name}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <BankLogo bankName={r.bank_name} size={18} />
                        <span>{r.bank_name}</span>
                      </div>
                    </td>
                    <td>{r.branch || '—'}</td>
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
                    <td>{r.case_type || '—'}</td>
                    <td>{r.years_of_search}</td>
                    <td>{r.property_details || '—'}</td>
                    <td style={{ color: '#1E40AF', fontWeight: 600 }}>{r.alloted_to || 'Unassigned'}</td>
                    <td style={{ fontWeight: 700, color: '#059669' }}>
                      ₹{Number(r.bill_amount).toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span style={{ color: r.advance_payment_details === 'Yes' ? '#059669' : '#64748B', fontWeight: 600 }}>
                        {r.advance_payment_details}
                        {r.advance_amount_paid > 0 && ` (₹${r.advance_amount_paid})`}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={15} style={{ textAlign: 'center', padding: '40px 20px', color: '#64748B' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                      <Clock size={28} style={{ color: '#94A3B8' }} />
                      <strong style={{ color: '#334155' }}>No In Entry records found</strong>
                      <span style={{ fontSize: '12px' }}>Try switching the SLA Aging filter tab above or clearing search criteria.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer / Pagination */}
        <div className="table-footer">
          <div>
            Showing <strong>{records.length > 0 ? from + 1 : 0}</strong> to <strong>{Math.min(to + 1, totalCount)}</strong> of{' '}
            <strong>{totalCount.toLocaleString()}</strong> records
          </div>
          <div className="pagination-group">
            {page > 1 && (
              <Link href={`/dashboard/in-entries?page=${page - 1}&q=${query}&sla=${slaFilter}${teamScope ? '' : `&team=${teamFilter}`}`} className="btn-page">
                <ChevronLeft size={14} />
                <span>Previous</span>
              </Link>
            )}
            <span style={{ padding: '6px 12px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
              Page {page} of {totalPages || 1}
            </span>
            {page < totalPages && (
              <Link href={`/dashboard/in-entries?page=${page + 1}&q=${query}&sla=${slaFilter}${teamScope ? '' : `&team=${teamFilter}`}`} className="btn-page">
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
