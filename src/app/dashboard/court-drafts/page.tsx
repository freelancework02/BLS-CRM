import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Gavel,
  Search,
  Filter,
  RotateCcw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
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
          <div className="data-page-tag">
            <Gavel size={14} />
            <span>Litigation & Drafting</span>
          </div>
          <h1 className="data-page-title">Court & Mortgage Drafts</h1>
          <p className="data-page-desc">
            Exact match of &apos;Sheet2&apos; ({totalCount.toLocaleString()} litigation matters, mortgage drafts, stamp duty, DHC fees).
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
            placeholder="Search by Client, Unique Code, Bank..."
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <button
            type="submit"
            className="btn-page"
            style={{ background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)', color: '#FFFFFF', border: '1px solid rgba(217,119,6,0.4)', fontWeight: 700 }}
          >
            <Filter size={14} />
            <span>Filter</span>
          </button>

          {query && (
            <Link href="/dashboard/court-drafts" className="btn-page">
              <RotateCcw size={13} />
              <span>Clear</span>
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
                    <td style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{r.bank_name}</td>
                    <td>{r.branch || '—'}</td>
                    <td style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>{r.borrower_client_name}</td>
                    <td>{r.type_of_work}</td>
                    <td style={{ color: 'var(--color-gold-dark)', fontWeight: 600 }}>{r.type_of_draft}</td>
                    <td>{r.file_number || '—'}</td>
                    <td style={{ color: '#1E40AF', fontWeight: 600 }}>{r.alloted_to || '—'}</td>
                    <td style={{ color: '#1E40AF', fontWeight: 600 }}>{r.draft_made_by || '—'}</td>
                    <td style={{ color: '#B45309', fontWeight: 600 }}>{r.draft_checked_by || '—'}</td>
                    <td style={{ fontWeight: 700, color: '#059669' }}>
                      ₹{Number(r.quotation || 0).toLocaleString('en-IN')}
                    </td>
                    <td>₹{Number(r.stamp_duty_reg_fees || 0).toLocaleString('en-IN')}</td>
                    <td>₹{Number(r.dhc_charges || 0).toLocaleString('en-IN')}</td>
                    <td>
                      <span style={{ color: r.advance_amount_paid > 0 ? '#059669' : '#64748B', fontWeight: 600 }}>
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
                <ChevronLeft size={14} />
                <span>Previous</span>
              </Link>
            )}
            <span style={{ padding: '6px 12px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
              Page {page} of {totalPages || 1}
            </span>
            {page < totalPages && (
              <Link href={`/dashboard/court-drafts?page=${page + 1}&q=${query}`} className="btn-page">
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
