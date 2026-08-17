import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import '@/components/DataTable.css'

export const metadata: Metadata = {
  title: 'Combined Master — BLS Legal CRM',
  description: 'Full 360-degree Case Lifecycle matching 37-column Excel Combined Sheet.',
}

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function CombinedMasterPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams
  const page = parseInt((resolvedParams.page as string) || '1', 10)
  const query = (resolvedParams.q as string) || (resolvedParams.code as string) || ''
  const teamFilter = (resolvedParams.team as string) || ''
  const statusFilter = (resolvedParams.status as string) || ''
  const pageSize = 20

  const supabase = await createClient()

  let dbQuery = supabase
    .from('v_combined_cases')
    .select('*', { count: 'exact' })
    .order('InTimestamp', { ascending: false })

  if (query) {
    dbQuery = dbQuery.or(`Borrower/ applicant.ilike.%${query}%,Unique Code.ilike.%${query}%,Bank/NBFC/Private.ilike.%${query}%`)
  }

  if (teamFilter) {
    dbQuery = dbQuery.eq('  Team Name  ', teamFilter)
  }

  if (statusFilter) {
    dbQuery = dbQuery.ilike('Status', `%${statusFilter}%`)
  }

  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  const { data: records, count } = await dbQuery.range(from, to)

  const totalCount = count || 0
  const totalPages = Math.ceil(totalCount / pageSize)

  return (
    <div className="data-page">
      {/* Header */}
      <div className="data-page-header">
        <div>
          <p className="data-page-tag">📑 360° Case Lifecycle</p>
          <h1 className="data-page-title">Combined Master Records</h1>
          <p className="data-page-desc">
            Exact match of the 37-column &apos;Combined&apos; sheet with TAT turnaround analysis and advocate points.
          </p>
        </div>
      </div>

      {/* Filter / Search */}
      <form method="GET" className="table-controls-card">
        <div className="search-input-group">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            name="q"
            defaultValue={query}
            placeholder="Search by Unique Code, Borrower, Bank..."
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <select name="team" defaultValue={teamFilter} className="filter-select">
            <option value="">All Teams (5)</option>
            <option value="Defenders">Defenders</option>
            <option value="Spartans">Spartans</option>
            <option value="Attorney in Action">Attorney in Action</option>
            <option value="Management">Management</option>
          </select>

          <select name="status" defaultValue={statusFilter} className="filter-select">
            <option value="">All Statuses</option>
            <option value="Out">Completed (Out)</option>
            <option value="Cancel">Cancelled</option>
            <option value="Pending">Pending</option>
          </select>

          <button type="submit" className="btn-page" style={{ background: 'var(--color-gold)', color: '#050A14', fontWeight: 700 }}>
            Filter
          </button>

          {(query || teamFilter || statusFilter) && (
            <Link href="/dashboard/combined" className="btn-page">
              Clear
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
                <th>Advocate Points</th>
              </tr>
            </thead>
            <tbody>
              {records && records.length > 0 ? (
                records.map((r) => {
                  const status = (r['Status'] || 'Pending').toLowerCase()
                  const isCancel = status.includes('cancel')
                  const isPending = status.includes('pending')
                  const tat = r['Turnaround_Hours']

                  return (
                    <tr key={r['Unique Code']}>
                      <td>
                        <span className="table-code">{r['Unique Code']}</span>
                      </td>
                      <td>
                        <span className={`status-badge ${isCancel ? 'cancel' : isPending ? 'pending' : 'out'}`}>
                          {isCancel ? 'Cancelled' : isPending ? 'Pending' : 'Out'}
                        </span>
                      </td>
                      <td>
                        {r['InTimestamp'] ? new Date(r['InTimestamp']).toLocaleString('en-IN', {
                          day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                        }) : '—'}
                      </td>
                      <td>
                        {r['OutTimestamp'] ? new Date(r['OutTimestamp']).toLocaleString('en-IN', {
                          day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                        }) : '—'}
                      </td>
                      <td style={{ fontWeight: 700, color: tat && tat < 24 ? '#34D399' : '#FBBF24' }}>
                        {tat ? `${tat}h` : '—'}
                      </td>
                      <td style={{ fontWeight: 600 }}>{r['  Team Name  ']}</td>
                      <td style={{ fontWeight: 600, color: '#F8FAFC' }}>{r['Bank/NBFC/Private']}</td>
                      <td style={{ fontWeight: 600, color: '#FFFFFF' }}>{r['Borrower/ applicant']}</td>
                      <td style={{ color: 'var(--color-gold-light)' }}>{r['File Type']}</td>
                      <td style={{ color: '#93C5FD' }}>{r['Alloted to'] || '—'}</td>
                      <td style={{ color: '#93C5FD' }}>{r['Report made by'] || '—'}</td>
                      <td style={{ color: '#FCD34D' }}>{r['Report Checked by'] || '—'}</td>
                      <td style={{ fontWeight: 700, color: '#34D399' }}>
                        ₹{Number(r['Bill amount']).toLocaleString('en-IN')}
                      </td>
                      <td>{r['Billing ']}</td>
                      <td>{r['Final Payment mode'] || 'Credit'}</td>
                      <td>
                        <span className="table-code" style={{ color: '#F59E0B', borderColor: 'rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.1)' }}>
                          +{r['Productivity_Points'] || 2.0} pts
                        </span>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={16} style={{ textAlign: 'center', padding: '32px', color: '#64748B' }}>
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
            Showing <strong>{from + 1}</strong> to <strong>{Math.min(to + 1, totalCount)}</strong> of{' '}
            <strong>{totalCount.toLocaleString()}</strong> combined records
          </div>
          <div className="pagination-group">
            {page > 1 && (
              <Link href={`/dashboard/combined?page=${page - 1}&q=${query}&team=${teamFilter}&status=${statusFilter}`} className="btn-page">
                ← Previous
              </Link>
            )}
            <span style={{ padding: '6px 12px', color: '#94A3B8' }}>
              Page {page} of {totalPages || 1}
            </span>
            {page < totalPages && (
              <Link href={`/dashboard/combined?page=${page + 1}&q=${query}&team=${teamFilter}&status=${statusFilter}`} className="btn-page">
                Next →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
