import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import '@/components/DataTable.css'

export const metadata: Metadata = {
  title: 'In Entries — BLS Legal CRM',
  description: 'Master Inward Case Entries matching Excel In Sheet with all 22 attributes.',
}

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function InEntriesPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams
  const page = parseInt((resolvedParams.page as string) || '1', 10)
  const query = (resolvedParams.q as string) || ''
  const teamFilter = (resolvedParams.team as string) || ''
  const bankFilter = (resolvedParams.bank as string) || ''
  const pageSize = 25

  const supabase = await createClient()

  let dbQuery = supabase
    .from('case_inward_entries')
    .select('*', { count: 'exact' })
    .order('in_timestamp', { ascending: false })

  if (query) {
    dbQuery = dbQuery.or(`borrower_applicant.ilike.%${query}%,unique_code.ilike.%${query}%,property_details.ilike.%${query}%`)
  }

  if (teamFilter) {
    dbQuery = dbQuery.eq('team_name', teamFilter)
  }

  if (bankFilter) {
    dbQuery = dbQuery.eq('bank_name', bankFilter)
  }

  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  const { data: records, count } = await dbQuery.range(from, to)

  const totalCount = count || 0
  const totalPages = Math.ceil(totalCount / pageSize)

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
          <p className="data-page-tag">📥 Master File Repository</p>
          <h1 className="data-page-title">Inward Case Entries</h1>
          <p className="data-page-desc">
            Exact match of &apos;In&apos; sheet ({totalCount.toLocaleString()} total logged files).
          </p>
        </div>
        <div>
          <Link
            href="/dashboard/in-entries/new"
            className="btn-page"
            style={{
              background: 'linear-gradient(135deg, var(--color-gold) 0%, var(--color-gold-dark) 100%)',
              color: '#050A14',
              fontWeight: 800,
              padding: '10px 20px',
              fontSize: '13px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 4px 12px rgba(201, 168, 76, 0.3)',
            }}
          >
            <span>➕</span> New Inward Entry
          </Link>
        </div>
      </div>

      {/* Search & Filters */}
      <form method="GET" className="table-controls-card">
        <div className="search-input-group">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            name="q"
            defaultValue={query}
            placeholder="Search by Borrower, Unique Code, Property..."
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
            <option value="Scriptus">Scriptus</option>
          </select>

          <button type="submit" className="btn-page" style={{ background: 'var(--color-gold)', color: '#050A14', fontWeight: 700 }}>
            Filter
          </button>

          {(query || teamFilter || bankFilter) && (
            <Link href="/dashboard/in-entries" className="btn-page">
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
                <th>In Timestamp</th>
                <th>Team</th>
                <th>Bank / NBFC</th>
                <th>Branch</th>
                <th>Borrower / Applicant</th>
                <th>File Type</th>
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
                  <tr key={r.unique_code}>
                    <td>
                      <Link href={`/dashboard/combined?code=${r.unique_code}`} className="table-code">
                        {r.unique_code}
                      </Link>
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
                    <td style={{ fontWeight: 600, color: '#F8FAFC' }}>{r.bank_name}</td>
                    <td>{r.branch || '—'}</td>
                    <td style={{ fontWeight: 600, color: '#FFFFFF' }}>{r.borrower_applicant}</td>
                    <td style={{ color: 'var(--color-gold-light)' }}>{r.file_type}</td>
                    <td>{r.case_type || '—'}</td>
                    <td>{r.years_of_search}</td>
                    <td>{r.property_details || '—'}</td>
                    <td style={{ color: '#93C5FD' }}>{r.alloted_to || 'Unassigned'}</td>
                    <td style={{ fontWeight: 700, color: '#34D399' }}>
                      ₹{Number(r.bill_amount).toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span style={{ color: r.advance_payment_details === 'Yes' ? '#34D399' : '#94A3B8' }}>
                        {r.advance_payment_details}
                        {r.advance_amount_paid > 0 && ` (₹${r.advance_amount_paid})`}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={13} style={{ textAlign: 'center', padding: '32px', color: '#64748B' }}>
                    No inward case records matching current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer / Pagination */}
        <div className="table-footer">
          <div>
            Showing <strong>{from + 1}</strong> to <strong>{Math.min(to + 1, totalCount)}</strong> of{' '}
            <strong>{totalCount.toLocaleString()}</strong> records
          </div>
          <div className="pagination-group">
            {page > 1 && (
              <Link href={`/dashboard/in-entries?page=${page - 1}&q=${query}&team=${teamFilter}`} className="btn-page">
                ← Previous
              </Link>
            )}
            <span style={{ padding: '6px 12px', color: '#94A3B8' }}>
              Page {page} of {totalPages || 1}
            </span>
            {page < totalPages && (
              <Link href={`/dashboard/in-entries?page=${page + 1}&q=${query}&team=${teamFilter}`} className="btn-page">
                Next →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
