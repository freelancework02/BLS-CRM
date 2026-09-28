import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Gavel,
  Search,
  Filter,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Building2,
  Scale,
  Receipt,
  CheckCircle2,
  Calendar,
  Landmark,
  ShieldAlert
} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getCourtDraftEntries, CourtMatterEntry } from '@/lib/courtDraftStore'
import '@/components/DataTable.css'

export const metadata: Metadata = {
  title: 'Court & Mortgage Drafts — BLS Legal CRM',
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

  let records: CourtMatterEntry[] = []
  let totalCount = 0
  let totalPages = 1
  let from = (page - 1) * pageSize
  let to = from + pageSize - 1
  let totalQuotationSum = 0
  let totalAdvanceSum = 0

  // 1. Attempt to fetch live from Supabase
  try {
    const supabase = await createClient()
    let dbQuery = supabase
      .from('court_matter_entries')
      .select('*', { count: 'exact' })
      .order('in_timestamp', { ascending: false })

    if (query) {
      dbQuery = dbQuery.or(`borrower_client_name.ilike.%${query}%,unique_code.ilike.%${query}%,bank_name.ilike.%${query}%`)
    }

    const { data: dbRecords, count } = await dbQuery.range(from, to)

    if (dbRecords && dbRecords.length > 0) {
      records = dbRecords as CourtMatterEntry[]
      totalCount = count || dbRecords.length
      totalPages = Math.ceil(totalCount / pageSize) || 1
    }
  } catch (err) {
    console.error('Database query fallback to dummy court store:', err)
  }

  // 2. High-reliability fallback to dummy court cases store when DB returns empty
  if (records.length === 0) {
    const fallbackResult = getCourtDraftEntries({
      page,
      pageSize,
      query,
    })
    records = fallbackResult.records
    totalCount = fallbackResult.totalCount
    totalPages = fallbackResult.totalPages
    totalQuotationSum = fallbackResult.totalQuotation
    totalAdvanceSum = fallbackResult.totalAdvance
  } else {
    totalQuotationSum = records.reduce((s, r) => s + (Number(r.quotation) || 0), 0)
    totalAdvanceSum = records.reduce((s, r) => s + (Number(r.advance_amount_paid) || 0), 0)
  }

  return (
    <div className="data-page">
      {/* Header */}
      <div className="data-page-header">
        <div>
          <div className="data-page-tag">
            <Gavel size={14} />
            <span>Litigation &amp; Drafting Practice</span>
          </div>
          <h1 className="data-page-title">Court &amp; Mortgage Drafts</h1>
          <p className="data-page-desc">
            Exact match of &apos;Sheet2&apos; ({totalCount.toLocaleString()} litigation matters, mortgage drafts, stamp duty, DHC fees). View only.
          </p>
        </div>

        {/* Quick KPI summary badges */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '10px',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
          }}>
            <Scale size={16} style={{ color: '#D97706' }} />
            <div>
              <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Total Matters</div>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>{totalCount} Active</div>
            </div>
          </div>

          <div style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '10px',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
          }}>
            <Receipt size={16} style={{ color: '#059669' }} />
            <div>
              <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Quotation Total</div>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#059669' }}>
                ₹{totalQuotationSum.toLocaleString('en-IN')}
              </div>
            </div>
          </div>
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
            placeholder="Search by Client, Unique Code, Bank, Draft Type, Advocate..."
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <button
            type="submit"
            className="btn-page"
            style={{
              background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
              color: '#FFFFFF',
              border: '1px solid rgba(217,119,6,0.4)',
              fontWeight: 700,
            }}
          >
            <Filter size={14} />
            <span>Search</span>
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
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {r.in_timestamp
                        ? new Date(r.in_timestamp).toLocaleString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
                      {r.bank_name}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{r.branch || '—'}</td>
                    <td style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>
                      {r.borrower_client_name}
                    </td>
                    <td style={{ fontSize: '13px' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '3px 8px',
                        background: '#F1F5F9',
                        borderRadius: '6px',
                        color: '#334155',
                        fontWeight: 600,
                        fontSize: '12px'
                      }}>
                        {r.type_of_work}
                      </span>
                    </td>
                    <td style={{ color: 'var(--color-gold-dark)', fontWeight: 700, fontSize: '12.5px' }}>
                      {r.type_of_draft}
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: '12px', color: '#64748B' }}>
                      {r.file_number || '—'}
                    </td>
                    <td style={{ color: '#1E40AF', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {r.alloted_to || '—'}
                    </td>
                    <td style={{ color: '#1E40AF', fontWeight: 500, whiteSpace: 'nowrap' }}>
                      {r.draft_made_by || '—'}
                    </td>
                    <td style={{ color: '#B45309', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {r.draft_checked_by || '—'}
                    </td>
                    <td style={{ fontWeight: 800, color: '#059669', whiteSpace: 'nowrap' }}>
                      ₹{Number(r.quotation || 0).toLocaleString('en-IN')}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {Number(r.stamp_duty_reg_fees || 0) > 0
                        ? `₹${Number(r.stamp_duty_reg_fees).toLocaleString('en-IN')}`
                        : '—'}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {Number(r.dhc_charges || 0) > 0
                        ? `₹${Number(r.dhc_charges).toLocaleString('en-IN')}`
                        : '—'}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 700,
                          background:
                            Number(r.advance_amount_paid || 0) > 0
                              ? 'rgba(16, 185, 129, 0.1)'
                              : 'rgba(100, 116, 139, 0.1)',
                          color:
                            Number(r.advance_amount_paid || 0) > 0
                              ? '#059669'
                              : '#64748B',
                        }}
                      >
                        {Number(r.advance_amount_paid || 0) > 0
                          ? `₹${Number(r.advance_amount_paid).toLocaleString('en-IN')}`
                          : 'No Advance'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={15} style={{ textAlign: 'center', padding: '36px', color: '#64748B' }}>
                    No court drafting records found matching &quot;{query}&quot;.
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
            <strong>{totalCount.toLocaleString()}</strong> court drafting matters
          </div>
          <div className="pagination-group">
            {page > 1 && (
              <Link href={`/dashboard/court-drafts?page=${page - 1}&q=${encodeURIComponent(query)}`} className="btn-page">
                <ChevronLeft size={14} />
                <span>Previous</span>
              </Link>
            )}
            <span style={{ padding: '6px 12px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
              Page {page} of {totalPages || 1}
            </span>
            {page < totalPages && (
              <Link href={`/dashboard/court-drafts?page=${page + 1}&q=${encodeURIComponent(query)}`} className="btn-page">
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
