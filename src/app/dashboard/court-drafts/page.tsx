import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import '@/components/DataTable.css'

export const metadata: Metadata = {
  title: 'Court Drafts — BLS Legal CRM',
  description: 'Court Litigation & Mortgage Drafts tracking matching Sheet2.',
}

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function CourtDraftsPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams
  const page = parseInt((resolvedParams.page as string) || '1', 10)
  const query = (resolvedParams.q as string) || ''
  const pageSize = 25

  const supabase = await createClient()

  let dbQuery = supabase
    .from('court_matter_entries')
    .select('*', { count: 'exact' })
    .order('in_timestamp', { ascending: false })

  if (query) {
    dbQuery = dbQuery.or(`borrower_client_name.ilike.%${query}%,unique_code.ilike.%${query}%,bank_name.ilike.%${query}%`)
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
          <p className="data-page-tag">🏛️ Litigation & Drafting</p>
          <h1 className="data-page-title">Court & Mortgage Drafts</h1>
          <p className="data-page-desc">
            Exact match of &apos;Sheet2&apos; ({totalCount.toLocaleString()} litigation matters, mortgage drafts, stamp duty, DHC fees).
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
            placeholder="Search by Client, Unique Code, Bank..."
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <button type="submit" className="btn-page" style={{ background: 'var(--color-gold)', color: '#050A14', fontWeight: 700 }}>
            Filter
          </button>
          {query && (
            <Link href="/dashboard/court-drafts" className="btn-page">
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
                <th>Bank / NBFC</th>
                <th>Branch</th>
                <th>Borrower / Client</th>
                <th>Type of Work</th>
                <th>Type of Draft</th>
                <th>File No.</th>
                <th>Alloted To</th>
                <th>Draft Made By</th>
                <th>Draft Checked By</th>
                <th>Quotation</th>
                <th>Stamp Duty</th>
                <th>DHC</th>
                <th>Advance Paid</th>
              </tr>
            </thead>
            <tbody>
              {records && records.length > 0 ? (
                records.map((r) => (
                  <tr key={r.unique_code}>
                    <td>
                      <span className="table-code">{r.unique_code}</span>
                    </td>
                    <td>
                      {r.in_timestamp ? new Date(r.in_timestamp).toLocaleString('en-IN', {
                        day: '2-digit', month: 'short', year: 'numeric'
                      }) : '—'}
                    </td>
                    <td style={{ fontWeight: 600, color: '#F8FAFC' }}>{r.bank_name}</td>
                    <td>{r.branch || '—'}</td>
                    <td style={{ fontWeight: 600, color: '#FFFFFF' }}>{r.borrower_client_name}</td>
                    <td>{r.type_of_work}</td>
                    <td style={{ color: 'var(--color-gold-light)' }}>{r.type_of_draft}</td>
                    <td>{r.file_number || '—'}</td>
                    <td style={{ color: '#93C5FD' }}>{r.alloted_to || '—'}</td>
                    <td style={{ color: '#93C5FD' }}>{r.draft_made_by || '—'}</td>
                    <td style={{ color: '#FCD34D' }}>{r.draft_checked_by || '—'}</td>
                    <td style={{ fontWeight: 700, color: '#34D399' }}>
                      ₹{Number(r.quotation || 0).toLocaleString('en-IN')}
                    </td>
                    <td>₹{Number(r.stamp_duty_reg_fees || 0).toLocaleString('en-IN')}</td>
                    <td>₹{Number(r.dhc_charges || 0).toLocaleString('en-IN')}</td>
                    <td>
                      <span style={{ color: r.advance_amount_paid > 0 ? '#34D399' : '#94A3B8' }}>
                        {r.advance_amount_paid > 0 ? `₹${r.advance_amount_paid}` : 'No'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={15} style={{ textAlign: 'center', padding: '32px', color: '#64748B' }}>
                    No court drafting records found.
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
            <strong>{totalCount.toLocaleString()}</strong> court drafting records
          </div>
          <div className="pagination-group">
            {page > 1 && (
              <Link href={`/dashboard/court-drafts?page=${page - 1}&q=${query}`} className="btn-page">
                ← Previous
              </Link>
            )}
            <span style={{ padding: '6px 12px', color: '#94A3B8' }}>
              Page {page} of {totalPages || 1}
            </span>
            {page < totalPages && (
              <Link href={`/dashboard/court-drafts?page=${page + 1}&q=${query}`} className="btn-page">
                Next →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
