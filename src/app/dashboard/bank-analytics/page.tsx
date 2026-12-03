import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Landmark,
  ArrowRight,
  CheckCircle2,
  Building2,
  FileSpreadsheet
} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import '@/components/DataTable.css'

export const metadata: Metadata = {
  title: 'Bank Analytics — BLS Legal CRM',
  description: 'Bank-wise volume breakdown, intake velocity, and client directory.',
}

import { getBanks } from '@/lib/masterStore'
import { getBankWiseReport, syncCaseStoreFromSupabase } from '@/lib/caseStore'
import BankLogo from '@/components/BankLogo'

export const dynamic = 'force-dynamic'

export default async function BankAnalyticsPage() {
  await syncCaseStoreFromSupabase()
  const supabase = await createClient()

  // 1. Fetch Bank Directory (with masterStore fallback)
  let banks: Array<{ id: string; name: string; bank_type?: string }> = []
  try {
    const { data } = await supabase
      .from('lookup_banks')
      .select('*')
      .order('name', { ascending: true })
    if (data && data.length > 0) {
      banks = data
    }
  } catch {
    // fallback
  }

  if (banks.length === 0) {
    const { banks: masterBanks } = getBanks({ pageSize: 100 })
    banks = masterBanks.map((b) => ({
      id: b.id,
      name: b.name,
      bank_type: b.category,
    }))
  }

  // 2. Fetch Bank Inward Counts and Billing from live caseStore
  const bankSummary: Record<string, { count: number; revenue: number }> = {}
  const { bankSummaries } = getBankWiseReport({ periodType: 'all' })
  bankSummaries.forEach((bs) => {
    bankSummary[bs.bank_name] = {
      count: bs.total_cases,
      revenue: bs.total_billed,
    }
  })

  return (
    <div className="data-page">
      {/* Header */}
      <div className="data-page-header">
        <div>
          <div className="data-page-tag">
            <Landmark size={14} />
            <span>Financial Institutions</span>
          </div>
          <h1 className="data-page-title">Bank &amp; NBFC Analytics</h1>
          <p className="data-page-desc">
            Complete directory of partner financial institutions with inquiry counts and billing.
          </p>
        </div>
        <div>
          <Link
            href="/dashboard/bank-reports"
            className="btn-page"
            style={{
              background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
              color: '#FFFFFF',
              fontWeight: 700,
              padding: '9px 16px',
              fontSize: '13px',
              borderRadius: '8px',
              border: '1px solid rgba(5, 150, 105, 0.4)',
              boxShadow: '0 2px 8px rgba(5, 150, 105, 0.25)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <FileSpreadsheet size={16} />
            <span>Bank-Wise Collection &amp; Export Reports</span>
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="table-card">
        <div className="table-responsive-wrapper">
          <table className="custom-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Bank / NBFC Name</th>
                <th>Institution Type</th>
                <th>Total Cases Logged</th>
                <th>Total Billing Volume</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {banks && banks.length > 0 ? (
                banks.map((b, idx) => {
                  const stats = bankSummary[b.name] || { count: 0, revenue: 0 }
                  return (
                    <tr key={b.id}>
                      <td style={{ color: '#64748B', fontFamily: 'var(--font-mono)' }}>{idx + 1}</td>
                      <td style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          <BankLogo bankName={b.name} size={18} />
                          <span>{b.name}</span>
                        </div>
                      </td>
                      <td>
                        <span className="team-pill team-defenders">{b.bank_type || 'BANK'}</span>
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {stats.count > 0 ? `${stats.count.toLocaleString()} cases` : '—'}
                      </td>
                      <td style={{ fontWeight: 700, color: '#059669' }}>
                        {stats.revenue > 0 ? `₹${stats.revenue.toLocaleString('en-IN')}` : '—'}
                      </td>
                      <td>
                        <span className="status-badge out">
                          <CheckCircle2 size={12} />
                          <span>Active Partner</span>
                        </span>
                      </td>
                      <td>
                        <Link
                          href={`/dashboard/in-entries?bank=${encodeURIComponent(b.name)}`}
                          className="btn-page"
                          style={{ fontSize: '11.5px', padding: '4px 10px' }}
                        >
                          <span>View Cases</span>
                          <ArrowRight size={12} />
                        </Link>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '32px', color: '#64748B' }}>
                    Loading bank directory...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
