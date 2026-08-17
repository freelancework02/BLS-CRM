import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import '@/components/DataTable.css'

export const metadata: Metadata = {
  title: 'Out Entries — BLS Legal CRM',
  description: 'Master Outward Dispatch Entries matching Excel Out Sheet.',
}

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function OutEntriesPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams
  const page = parseInt((resolvedParams.page as string) || '1', 10)
  const query = (resolvedParams.q as string) || ''
  const statusFilter = (resolvedParams.status as string) || ''
  const pageSize = 25

  const supabase = await createClient()

  let dbQuery = supabase
    .from('case_outward_entries')
    .select('*', { count: 'exact' })
    .order('out_timestamp', { ascending: false })

  if (query) {
    dbQuery = dbQuery.or(`unique_code.ilike.%${query}%,report_made_by.ilike.%${query}%,report_checked_by.ilike.%${query}%`)
  }

  if (statusFilter) {
    dbQuery = dbQuery.ilike('status', `%${statusFilter}%`)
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
          <p className="data-page-tag">📤 Dispatch & Quality Review</p>
          <h1 className="data-page-title">Outward Dispatched Entries</h1>
          <p className="data-page-desc">
            Exact match of &apos;Out&apos; sheet ({totalCount.toLocaleString()} total dispatched & verified files).
          </p>
        </div>
        <div>
          <Link
            href="/dashboard/out-entries/new"
            className="btn-page"
            style={{
              background: 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)',
              color: '#FFFFFF',
              fontWeight: 800,
              padding: '10px 20px',
              fontSize: '13px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
            }}
          >
            <span>➕</span> New Outward Dispatch
          </Link>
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
            placeholder="Search by Unique Code, Report Maker, Reviewer..."
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <select name="status" defaultValue={statusFilter} className="filter-select">
            <option value="">All Statuses (Out / Cancel / Pending)</option>
            <option value="Out">Dispatched (Out)</option>
            <option value="Cancel">Cancelled (Cancel)</option>
            <option value="Pending">Pending</option>
          </select>

          <button type="submit" className="btn-page" style={{ background: 'var(--color-gold)', color: '#050A14', fontWeight: 700 }}>
            Filter
          </button>

          {(query || statusFilter) && (
            <Link href="/dashboard/out-entries" className="btn-page">
              Clear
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
                <th>Out Timestamp</th>
                <th>Team</th>
                <th>Status</th>
                <th>Report Made By (Advocate)</th>
                <th>Report Checked By (Reviewer)</th>
                <th>Billing</th>
                <th>Payment Mode</th>
                <th>Payment Amount</th>
                <th>Collector Name</th>
                <th>Search Duration</th>
                <th>Out Entry Maker</th>
              </tr>
            </thead>
            <tbody>
              {records && records.length > 0 ? (
                records.map((r) => {
                  const isCancel = r.status.toLowerCase().includes('cancel')
                  const isPending = r.status.toLowerCase().includes('pending')
                  return (
                    <tr key={r.unique_code}>
                      <td>
                        <Link href={`/dashboard/combined?code=${r.unique_code}`} className="table-code">
                          {r.unique_code}
                        </Link>
                      </td>
                      <td>
                        {r.out_timestamp ? new Date(r.out_timestamp).toLocaleString('en-IN', {
                          day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                        }) : '—'}
                      </td>
                      <td style={{ fontWeight: 600 }}>{r.team_name}</td>
                      <td>
                        <span className={`status-badge ${isCancel ? 'cancel' : isPending ? 'pending' : 'out'}`}>
                          {isCancel ? 'Cancelled' : isPending ? 'Pending' : 'Out'}
                        </span>
                      </td>
                      <td style={{ color: '#93C5FD', fontWeight: 600 }}>{r.report_made_by || '—'}</td>
                      <td style={{ color: '#FCD34D', fontWeight: 600 }}>{r.report_checked_by || '—'}</td>
                      <td>
                        <span style={{ color: r.billing === 'Yes' ? '#34D399' : '#94A3B8', fontWeight: 600 }}>
                          {r.billing}
                        </span>
                      </td>
                      <td>{r.final_payment_mode}</td>
                      <td style={{ fontWeight: 700, color: '#34D399' }}>
                        {r.final_payment_amount > 0 ? `₹${Number(r.final_payment_amount).toLocaleString('en-IN')}` : 'Credit'}
                      </td>
                      <td>{r.report_collector_name || '—'}</td>
                      <td>{r.no_of_years_of_search || '13 Years'}</td>
                      <td style={{ color: '#64748B' }}>{r.out_entry_maker_name || '—'}</td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={12} style={{ textAlign: 'center', padding: '32px', color: '#64748B' }}>
                    No outward dispatch records matching current filters.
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
            <strong>{totalCount.toLocaleString()}</strong> records
          </div>
          <div className="pagination-group">
            {page > 1 && (
              <Link href={`/dashboard/out-entries?page=${page - 1}&q=${query}&status=${statusFilter}`} className="btn-page">
                ← Previous
              </Link>
            )}
            <span style={{ padding: '6px 12px', color: '#94A3B8' }}>
              Page {page} of {totalPages || 1}
            </span>
            {page < totalPages && (
              <Link href={`/dashboard/out-entries?page=${page + 1}&q=${query}&status=${statusFilter}`} className="btn-page">
                Next →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
