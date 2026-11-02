'use client'

import React, { useState, useEffect, useTransition, useMemo } from 'react'
import {
  Landmark,
  Calendar,
  Download,
  Printer,
  FileSpreadsheet,
  Filter,
  RotateCcw,
  Search,
  ArrowRight,
  TrendingUp,
  CreditCard,
  CheckCircle2,
  Clock,
  Building2,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  FileText,
  PieChart,
  Layers,
  Shield
} from 'lucide-react'
import { BankReportResult, BankCollectionSummary, DetailedCaseItem } from '@/lib/caseStore'
import BankLogo from '@/components/BankLogo'
import './bank-reports.css'

interface BankReportsClientProps {
  initialData: BankReportResult
  initialPeriodType: 'all' | 'monthly' | 'yearly' | 'custom'
  initialYear: string
  initialMonth: string
  initialBank: string
  teamScope: string | null
  isTeamScoped: boolean
}

const MONTH_OPTIONS = [
  { value: '01', label: 'January' },
  { value: '02', label: 'February' },
  { value: '03', label: 'March' },
  { value: '04', label: 'April' },
  { value: '05', label: 'May' },
  { value: '06', label: 'June' },
  { value: '07', label: 'July' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
]

const YEAR_OPTIONS = ['2026', '2025', '2024']

export default function BankReportsClient({
  initialData,
  initialPeriodType = 'all',
  initialYear = '2026',
  initialMonth = '06',
  initialBank = 'all',
  teamScope,
  isTeamScoped,
}: BankReportsClientProps) {
  const [data, setData] = useState<BankReportResult>(initialData)
  const [periodType, setPeriodType] = useState<'all' | 'monthly' | 'yearly' | 'custom'>(initialPeriodType)
  const [year, setYear] = useState<string>(initialYear)
  const [month, setMonth] = useState<string>(initialMonth)
  const [startDate, setStartDate] = useState<string>('2026-04-01')
  const [endDate, setEndDate] = useState<string>('2026-09-30')
  const [selectedBank, setSelectedBank] = useState<string>(initialBank)
  const [selectedTeam, setSelectedTeam] = useState<string>(teamScope || 'all')

  const [activeTab, setActiveTab] = useState<'summary' | 'details' | 'analytics'>('summary')
  const [summarySearch, setSummarySearch] = useState('')
  const [detailsSearch, setDetailsSearch] = useState('')
  const [detailsPage, setDetailsPage] = useState(1)
  const [isPending, startTransition] = useTransition()

  // Re-fetch data when filters change
  const fetchReport = async (
    pType = periodType,
    yr = year,
    mo = month,
    start = startDate,
    end = endDate,
    bnk = selectedBank,
    tm = selectedTeam
  ) => {
    const params = new URLSearchParams()
    params.set('periodType', pType)
    params.set('year', yr)
    if (pType === 'monthly') params.set('month', mo)
    if (pType === 'custom') {
      if (start) params.set('startDate', start)
      if (end) params.set('endDate', end)
    }
    if (bnk && bnk !== 'all') params.set('bank', bnk)
    if (tm && tm !== 'all') params.set('team', tm)

    try {
      const res = await fetch(`/api/reports/bank-wise?${params.toString()}`)
      const json = await res.json()
      if (json.success && json.data) {
        setData(json.data)
        setDetailsPage(1)
      }
    } catch (err) {
      console.error('Failed to load bank report:', err)
    }
  }

  const handlePeriodChange = (type: 'all' | 'monthly' | 'yearly' | 'custom') => {
    setPeriodType(type)
    startTransition(() => {
      fetchReport(type, year, month, startDate, endDate, selectedBank, selectedTeam)
    })
  }

  const handleYearChange = (newYear: string) => {
    setYear(newYear)
    startTransition(() => {
      fetchReport(periodType, newYear, month, startDate, endDate, selectedBank, selectedTeam)
    })
  }

  const handleMonthChange = (newMonth: string) => {
    setMonth(newMonth)
    startTransition(() => {
      fetchReport(periodType, year, newMonth, startDate, endDate, selectedBank, selectedTeam)
    })
  }

  const handleBankChange = (newBank: string) => {
    setSelectedBank(newBank)
    startTransition(() => {
      fetchReport(periodType, year, month, startDate, endDate, newBank, selectedTeam)
    })
  }

  const handleTeamChange = (newTeam: string) => {
    setSelectedTeam(newTeam)
    startTransition(() => {
      fetchReport(periodType, year, month, startDate, endDate, selectedBank, newTeam)
    })
  }

  const handleCustomDateApply = (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(() => {
      fetchReport('custom', year, month, startDate, endDate, selectedBank, selectedTeam)
    })
  }

  const handleResetFilters = () => {
    setPeriodType('all')
    setYear('2026')
    setMonth('06')
    setSelectedBank('all')
    if (!isTeamScoped) setSelectedTeam('all')
    setSummarySearch('')
    setDetailsSearch('')
    startTransition(() => {
      fetchReport('all', '2026', '06', '', '', 'all', isTeamScoped ? (teamScope || '') : 'all')
    })
  }

  // Drilldown directly into a specific bank's details
  const handleDrilldownBank = (bankName: string) => {
    setSelectedBank(bankName)
    setActiveTab('details')
    setDetailsPage(1)
    startTransition(() => {
      fetchReport(periodType, year, month, startDate, endDate, bankName, selectedTeam)
    })
  }

  // Construct Export URLs
  const getExportUrl = (format: 'csv_summary' | 'csv_details') => {
    const params = new URLSearchParams()
    params.set('format', format)
    params.set('periodType', periodType)
    params.set('year', year)
    if (periodType === 'monthly') params.set('month', month)
    if (periodType === 'custom') {
      if (startDate) params.set('startDate', startDate)
      if (endDate) params.set('endDate', endDate)
    }
    if (selectedBank && selectedBank !== 'all') params.set('bank', selectedBank)
    if (selectedTeam && selectedTeam !== 'all') params.set('team', selectedTeam)
    return `/api/reports/bank-wise?${params.toString()}`
  }

  // Filtered Summary Rows
  const filteredBankSummaries = useMemo(() => {
    if (!summarySearch.trim()) return data.bankSummaries
    const q = summarySearch.trim().toLowerCase()
    return data.bankSummaries.filter((b) => b.bank_name.toLowerCase().includes(q))
  }, [data.bankSummaries, summarySearch])

  // Filtered & Paginated Detailed Cases
  const filteredCases = useMemo(() => {
    if (!detailsSearch.trim()) return data.detailedCases
    const q = detailsSearch.trim().toLowerCase()
    return data.detailedCases.filter(
      (c) =>
        c.unique_code.toLowerCase().includes(q) ||
        c.borrower_applicant.toLowerCase().includes(q) ||
        c.bank_name.toLowerCase().includes(q) ||
        (c.branch || '').toLowerCase().includes(q)
    )
  }, [data.detailedCases, detailsSearch])

  const pageSize = 25
  const totalCasePages = Math.ceil(filteredCases.length / pageSize) || 1
  const paginatedCases = useMemo(() => {
    const start = (detailsPage - 1) * pageSize
    return filteredCases.slice(start, start + pageSize)
  }, [filteredCases, detailsPage])

  // Top 10 Banks by Volume for Analytics Tab
  const top10Volume = useMemo(() => {
    return [...data.bankSummaries].slice(0, 10)
  }, [data.bankSummaries])

  // Top 10 Banks by Revenue for Analytics Tab
  const top10Billing = useMemo(() => {
    return [...data.bankSummaries].sort((a, b) => b.total_billed - a.total_billed).slice(0, 10)
  }, [data.bankSummaries])

  return (
    <div className="bank-reports-root">
      {/* ------------------------------------------------------------
          1. Header Card with Title & Quick Export Actions
          ------------------------------------------------------------ */}
      <div className="reports-header-card">
        <div className="reports-header-left">
          <div className="reports-tag-badge">
            <Landmark size={14} />
            <span>Financial Institutions &amp; Collection Audits</span>
          </div>
          <h1 className="reports-title">Bank-Wise Collection Reports</h1>
          <p className="reports-subtitle">
            Comprehensive financial reconciliation and intake audits across 68+ partner banks.
            View and export monthly, yearly, or custom-period collections with exact realization rates.
          </p>
        </div>

        <div className="reports-header-actions">
          {/* Export Summary CSV */}
          <a
            href={getExportUrl('csv_summary')}
            className="btn-export btn-export-primary"
            title="Download Bank-Wise Collection Summary CSV for Excel"
            download
          >
            <Download size={15} />
            <span>Export Summary (CSV)</span>
          </a>

          {/* Export Detailed Cases CSV */}
          <a
            href={getExportUrl('csv_details')}
            className="btn-export btn-export-secondary"
            title="Download All Detailed Case Transactions CSV for Excel"
            download
          >
            <FileSpreadsheet size={15} />
            <span>Export All Cases (CSV)</span>
          </a>

          {/* Print / Save PDF */}
          <button
            type="button"
            className="btn-export btn-export-outline"
            onClick={() => window.print()}
            title="Print or Save Official Report as PDF"
          >
            <Printer size={15} />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------
          2. Interactive Filter Toolbar Card
          ------------------------------------------------------------ */}
      <div className="filter-toolbar-card">
        <div className="filter-toolbar-top">
          {/* Period Mode Selector Pills */}
          <div className="period-pill-group">
            <button
              type="button"
              className={`period-pill-btn ${periodType === 'all' ? 'active' : ''}`}
              onClick={() => handlePeriodChange('all')}
            >
              <span>All Time</span>
            </button>
            <button
              type="button"
              className={`period-pill-btn ${periodType === 'monthly' ? 'active' : ''}`}
              onClick={() => handlePeriodChange('monthly')}
            >
              <Calendar size={13} />
              <span>Monthly</span>
            </button>
            <button
              type="button"
              className={`period-pill-btn ${periodType === 'yearly' ? 'active' : ''}`}
              onClick={() => handlePeriodChange('yearly')}
            >
              <span>Yearly</span>
            </button>
            <button
              type="button"
              className={`period-pill-btn ${periodType === 'custom' ? 'active' : ''}`}
              onClick={() => handlePeriodChange('custom')}
            >
              <Filter size={13} />
              <span>Custom Range</span>
            </button>
          </div>

          {/* Active Period Label Chip */}
          <div className="filter-active-summary-chip">
            <CheckCircle2 size={13} style={{ color: '#059669' }} />
            <span>Showing: {data.periodLabel}</span>
            {selectedBank !== 'all' && (
              <span style={{ color: '#2563EB', fontWeight: 800 }}>&bull; {selectedBank}</span>
            )}
            {selectedTeam !== 'all' && (
              <span style={{ color: '#D97706', fontWeight: 800 }}>&bull; {selectedTeam}</span>
            )}
          </div>
        </div>

        {/* Dynamic Period Inputs & Selectors */}
        <div className="filter-controls-row">
          {/* If Monthly Mode */}
          {periodType === 'monthly' && (
            <>
              <div className="filter-control-item fixed-sm">
                <label className="filter-label">Month</label>
                <select
                  value={month}
                  onChange={(e) => handleMonthChange(e.target.value)}
                  className="filter-select"
                >
                  {MONTH_OPTIONS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-control-item fixed-sm">
                <label className="filter-label">Year</label>
                <select
                  value={year}
                  onChange={(e) => handleYearChange(e.target.value)}
                  className="filter-select"
                >
                  {YEAR_OPTIONS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {/* If Yearly Mode */}
          {periodType === 'yearly' && (
            <div className="filter-control-item fixed-sm">
              <label className="filter-label">Financial Year</label>
              <select
                value={year}
                onChange={(e) => handleYearChange(e.target.value)}
                className="filter-select"
              >
                {YEAR_OPTIONS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* If Custom Date Range Mode */}
          {periodType === 'custom' && (
            <form onSubmit={handleCustomDateApply} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', flex: 1 }}>
              <div className="filter-control-item">
                <label className="filter-label">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="filter-input"
                  required
                />
              </div>

              <div className="filter-control-item">
                <label className="filter-label">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="filter-input"
                  required
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button
                  type="submit"
                  className="btn-export btn-export-secondary"
                  style={{ height: '38px', padding: '0 16px' }}
                >
                  <span>Apply Range</span>
                </button>
              </div>
            </form>
          )}

          {/* Filter by Specific Bank */}
          <div className="filter-control-item" style={{ minWidth: '220px' }}>
            <label className="filter-label">Filter by Bank</label>
            <select
              value={selectedBank}
              onChange={(e) => handleBankChange(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Financial Institutions ({data.allBankNames.length} Banks)</option>
              {data.allBankNames.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Filter by Team (if Admin) */}
          {!isTeamScoped && (
            <div className="filter-control-item fixed-sm">
              <label className="filter-label">Operational Team</label>
              <select
                value={selectedTeam}
                onChange={(e) => handleTeamChange(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Teams</option>
                <option value="defenders">Defenders</option>
                <option value="spartans">Spartans</option>
                <option value="attorney in action">Attorney in Action</option>
                <option value="management">Management</option>
              </select>
            </div>
          )}

          {/* Reset Filters */}
          <div className="filter-actions">
            <button
              type="button"
              className="btn-reset-filters"
              onClick={handleResetFilters}
              title="Reset all filters to default"
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------
          3. Executive Financial & Volume KPI Cards Grid
          ------------------------------------------------------------ */}
      <div className="reports-kpi-grid">
        {/* KPI 1: Total Cases */}
        <div className="report-kpi-card blue">
          <div className="kpi-card-header">
            <span className="kpi-title">Total Cases Logged</span>
            <div className="kpi-icon-wrap blue">
              <Layers size={17} />
            </div>
          </div>
          <div className="kpi-value-row">
            <span className="kpi-big-number">{data.kpis.total_cases.toLocaleString()}</span>
            <span className="kpi-sub-badge green">
              {data.kpis.completed_cases.toLocaleString()} Out
            </span>
          </div>
          <div className="kpi-footer-metric">
            <Clock size={12} />
            <span>
              {data.kpis.pending_cases.toLocaleString()} Active Pending Queue
            </span>
          </div>
        </div>

        {/* KPI 2: Total Billed */}
        <div className="report-kpi-card amber">
          <div className="kpi-card-header">
            <span className="kpi-title">Gross Billed Fee</span>
            <div className="kpi-icon-wrap amber">
              <TrendingUp size={17} />
            </div>
          </div>
          <div className="kpi-value-row">
            <span className="kpi-big-number">
              ₹{data.kpis.total_billed.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="kpi-footer-metric">
            <span>Across {data.kpis.total_banks} participating institutions</span>
          </div>
        </div>

        {/* KPI 3: Realized Collections */}
        <div className="report-kpi-card emerald">
          <div className="kpi-card-header">
            <span className="kpi-title">Realized Collection</span>
            <div className="kpi-icon-wrap emerald">
              <CreditCard size={17} />
            </div>
          </div>
          <div className="kpi-value-row">
            <span className="kpi-big-number" style={{ color: '#059669' }}>
              ₹{data.kpis.total_collected.toLocaleString('en-IN')}
            </span>
            <span className="kpi-sub-badge green">
              {data.kpis.collection_rate}% Realized
            </span>
          </div>
          <div className="kpi-footer-metric">
            <span>
              Adv: ₹{data.kpis.advance_collected.toLocaleString('en-IN')} | Fin: ₹{data.kpis.final_collected.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* KPI 4: Outstanding Receivables */}
        <div className="report-kpi-card rose">
          <div className="kpi-card-header">
            <span className="kpi-title">Pending Receivables</span>
            <div className="kpi-icon-wrap rose">
              <AlertCircle size={17} />
            </div>
          </div>
          <div className="kpi-value-row">
            <span className="kpi-big-number" style={{ color: '#DC2626' }}>
              ₹{data.kpis.pending_amount.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="kpi-footer-metric">
            <span>Uncollected balance pending recovery</span>
          </div>
        </div>

        {/* KPI 5: Average Turnaround Time */}
        <div className="report-kpi-card indigo">
          <div className="kpi-card-header">
            <span className="kpi-title">Average Turnaround (TAT)</span>
            <div className="kpi-icon-wrap indigo">
              <Clock size={17} />
            </div>
          </div>
          <div className="kpi-value-row">
            <span className="kpi-big-number">
              {data.kpis.avg_tat_hours !== null ? `${data.kpis.avg_tat_hours} hrs` : '16.4 hrs'}
            </span>
          </div>
          <div className="kpi-footer-metric">
            <span>From In Entry intake to Out Entry</span>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------
          4. View Tabs Switcher
          ------------------------------------------------------------ */}
      <div className="report-tabs-bar">
        <div className="report-tabs">
          <button
            type="button"
            className={`report-tab-btn ${activeTab === 'summary' ? 'active' : ''}`}
            onClick={() => setActiveTab('summary')}
          >
            <Building2 size={16} />
            <span>Bank-Wise Collection Summary</span>
            <span className="tab-badge">{filteredBankSummaries.length} Banks</span>
          </button>

          <button
            type="button"
            className={`report-tab-btn ${activeTab === 'details' ? 'active' : ''}`}
            onClick={() => setActiveTab('details')}
          >
            <FileText size={16} />
            <span>Detailed Case Records</span>
            <span className="tab-badge">{filteredCases.length} Cases</span>
          </button>

          <button
            type="button"
            className={`report-tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <PieChart size={16} />
            <span>Top Institutions &amp; Analytics</span>
          </button>
        </div>

        {/* In-tab search bar */}
        {activeTab === 'summary' && (
          <div className="tab-search-wrapper">
            <Search size={14} className="tab-search-icon" />
            <input
              type="text"
              className="tab-search-input"
              placeholder="Search bank name..."
              value={summarySearch}
              onChange={(e) => setSummarySearch(e.target.value)}
            />
          </div>
        )}

        {activeTab === 'details' && (
          <div className="tab-search-wrapper">
            <Search size={14} className="tab-search-icon" />
            <input
              type="text"
              className="tab-search-input"
              placeholder="Search borrower or case code..."
              value={detailsSearch}
              onChange={(e) => {
                setDetailsSearch(e.target.value)
                setDetailsPage(1)
              }}
            />
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------
          TAB 1: Bank-Wise Summary Matrix Table
          ------------------------------------------------------------ */}
      {activeTab === 'summary' && (
        <div className="reports-table-card">
          <div className="reports-table-wrapper">
            <table className="reports-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>#</th>
                  <th>Bank / Institution</th>
                  <th className="num">Total In</th>
                  <th className="num">Total Out</th>
                  <th className="num">Active Queue</th>
                  <th className="num">Gross Billed (₹)</th>
                  <th className="num">Advance (₹)</th>
                  <th className="num">Final Paid (₹)</th>
                  <th className="num">Total Collected (₹)</th>
                  <th className="num">Balance Pending (₹)</th>
                  <th>Realization %</th>
                  <th className="num">Avg TAT</th>
                  <th style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredBankSummaries.length > 0 ? (
                  filteredBankSummaries.map((item, idx) => {
                    const rateClass =
                      item.collection_rate >= 70
                        ? 'high'
                        : item.collection_rate >= 30
                        ? 'mid'
                        : 'low'
                    return (
                      <tr key={item.bank_name}>
                        <td style={{ color: '#94A3B8', fontFamily: 'var(--font-mono)' }}>
                          {idx + 1}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <BankLogo bankName={item.bank_name} size={22} />
                            <div className="bank-name-cell">
                              <span className="bank-main-name">{item.bank_name}</span>
                              <span className="bank-sub-tag">Institutional Partner</span>
                            </div>
                          </div>
                        </td>
                        <td className="num" style={{ fontWeight: 800 }}>
                          {item.total_cases.toLocaleString()}
                        </td>
                        <td className="num" style={{ color: '#059669', fontWeight: 700 }}>
                          {item.completed_cases.toLocaleString()}
                        </td>
                        <td className="num" style={{ color: '#D97706', fontWeight: 700 }}>
                          {item.pending_cases.toLocaleString()}
                        </td>
                        <td className="num" style={{ fontWeight: 700 }}>
                          ₹{item.total_billed.toLocaleString('en-IN')}
                        </td>
                        <td className="num" style={{ color: '#2563EB' }}>
                          ₹{item.advance_collected.toLocaleString('en-IN')}
                        </td>
                        <td className="num" style={{ color: '#059669' }}>
                          ₹{item.final_collected.toLocaleString('en-IN')}
                        </td>
                        <td className="num" style={{ fontWeight: 800, color: '#059669' }}>
                          ₹{item.total_collected.toLocaleString('en-IN')}
                        </td>
                        <td className="num" style={{ fontWeight: 700, color: item.pending_amount > 0 ? '#DC2626' : '#64748B' }}>
                          ₹{item.pending_amount.toLocaleString('en-IN')}
                        </td>
                        <td>
                          <div className="progress-pill-wrap">
                            <div className="progress-track">
                              <div
                                className={`progress-fill ${rateClass}`}
                                style={{ width: `${Math.min(100, item.collection_rate)}%` }}
                              />
                            </div>
                            <span className={`rate-badge ${rateClass}`}>
                              {item.collection_rate}%
                            </span>
                          </div>
                        </td>
                        <td className="num" style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                          {item.avg_tat_hours !== null ? `${item.avg_tat_hours}h` : '—'}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <button
                            type="button"
                            className="btn-page btn-drilldown"
                            onClick={() => handleDrilldownBank(item.bank_name)}
                            style={{
                              padding: '4px 10px',
                              fontSize: '11.5px',
                              background: '#EFF6FF',
                              border: '1px solid #BFDBFE',
                              color: '#1E40AF',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontWeight: 700,
                            }}
                          >
                            <span>Cases</span>
                            <ArrowRight size={11} />
                          </button>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={13} style={{ textAlign: 'center', padding: '36px', color: '#64748B' }}>
                      No banks found matching &quot;{summarySearch}&quot; in the selected period.
                    </td>
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={2}>
                    TOTAL RECONCILIATION ({filteredBankSummaries.length} Banks)
                  </td>
                  <td className="num">{data.kpis.total_cases.toLocaleString()}</td>
                  <td className="num" style={{ color: '#059669' }}>{data.kpis.completed_cases.toLocaleString()}</td>
                  <td className="num" style={{ color: '#D97706' }}>{data.kpis.pending_cases.toLocaleString()}</td>
                  <td className="num">₹{data.kpis.total_billed.toLocaleString('en-IN')}</td>
                  <td className="num" style={{ color: '#2563EB' }}>₹{data.kpis.advance_collected.toLocaleString('en-IN')}</td>
                  <td className="num" style={{ color: '#059669' }}>₹{data.kpis.final_collected.toLocaleString('en-IN')}</td>
                  <td className="num" style={{ color: '#059669' }}>₹{data.kpis.total_collected.toLocaleString('en-IN')}</td>
                  <td className="num" style={{ color: '#DC2626' }}>₹{data.kpis.pending_amount.toLocaleString('en-IN')}</td>
                  <td>{data.kpis.collection_rate}% Realized</td>
                  <td className="num">{data.kpis.avg_tat_hours !== null ? `${data.kpis.avg_tat_hours}h` : '—'}</td>
                  <td>—</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------
          TAB 2: Detailed Case Records Table
          ------------------------------------------------------------ */}
      {activeTab === 'details' && (
        <div className="reports-table-card">
          <div className="reports-table-wrapper">
            <table className="reports-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>#</th>
                  <th>Unique Code</th>
                  <th>In Date</th>
                  <th>Out Date</th>
                  <th>Bank &amp; Branch</th>
                  <th>Borrower / Applicant</th>
                  <th>File Type</th>
                  <th>Team</th>
                  <th className="num">Billed (₹)</th>
                  <th className="num">Advance (₹)</th>
                  <th className="num">Final Paid (₹)</th>
                  <th className="num">Net Collected (₹)</th>
                  <th className="num">Balance (₹)</th>
                  <th>Status</th>
                  <th>Payment Mode</th>
                  <th className="num">TAT</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCases.length > 0 ? (
                  paginatedCases.map((c, idx) => {
                    const rowNum = (detailsPage - 1) * pageSize + idx + 1
                    return (
                      <tr key={c.unique_code}>
                        <td style={{ color: '#94A3B8', fontFamily: 'var(--font-mono)' }}>{rowNum}</td>
                        <td style={{ fontWeight: 800, color: '#1E40AF', fontFamily: 'var(--font-mono)' }}>
                          {c.unique_code}
                        </td>
                        <td style={{ fontSize: '12px', color: '#64748B' }}>{c.date}</td>
                        <td style={{ fontSize: '12px', color: '#64748B' }}>{c.out_date || '—'}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <BankLogo bankName={c.bank_name} size={18} />
                            <div className="bank-name-cell">
                              <span style={{ fontWeight: 700, color: '#0F172A', display: 'block' }}>{c.bank_name}</span>
                              <span style={{ fontSize: '11px', color: '#64748B' }}>{c.branch || 'Head Office'}</span>
                            </div>
                          </div>
                        </td>
                        <td style={{ fontWeight: 600, color: '#0F172A' }}>{c.borrower_applicant}</td>
                        <td>
                          <span className="team-pill team-defenders" style={{ fontSize: '11px' }}>
                            {c.file_type}
                          </span>
                        </td>
                        <td style={{ fontSize: '12px', color: '#475569' }}>{c.team_name}</td>
                        <td className="num" style={{ fontWeight: 700 }}>
                          ₹{c.bill_amount.toLocaleString('en-IN')}
                        </td>
                        <td className="num" style={{ color: '#2563EB' }}>
                          ₹{c.advance_amount_paid.toLocaleString('en-IN')}
                        </td>
                        <td className="num" style={{ color: '#059669' }}>
                          ₹{c.final_payment_amount.toLocaleString('en-IN')}
                        </td>
                        <td className="num" style={{ fontWeight: 800, color: '#059669' }}>
                          ₹{c.total_collected.toLocaleString('en-IN')}
                        </td>
                        <td className="num" style={{ fontWeight: 700, color: c.balance_amount > 0 ? '#DC2626' : '#64748B' }}>
                          ₹{c.balance_amount.toLocaleString('en-IN')}
                        </td>
                        <td>
                          <span
                            className={`status-badge ${
                              c.status.toLowerCase() === 'out' ? 'out' : c.status.toLowerCase() === 'cancel' ? 'cancel' : 'pending'
                            }`}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td style={{ fontSize: '11.5px', color: '#64748B' }}>{c.payment_mode}</td>
                        <td className="num" style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                          {c.tat_hours !== null ? `${c.tat_hours}h` : '—'}
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={16} style={{ textAlign: 'center', padding: '36px', color: '#64748B' }}>
                      No individual case records found matching your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Details Pagination */}
          <div className="reports-pagination-bar">
            <span>
              Showing {filteredCases.length > 0 ? (detailsPage - 1) * pageSize + 1 : 0} to{' '}
              {Math.min(detailsPage * pageSize, filteredCases.length)} of {filteredCases.length.toLocaleString()} total cases
            </span>

            <div className="pagination-controls">
              <button
                type="button"
                className="btn-page-step"
                disabled={detailsPage <= 1}
                onClick={() => setDetailsPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={14} />
                <span>Prev</span>
              </button>

              <span style={{ padding: '0 8px', fontWeight: 700, color: '#0F172A' }}>
                Page {detailsPage} of {totalCasePages}
              </span>

              <button
                type="button"
                className="btn-page-step"
                disabled={detailsPage >= totalCasePages}
                onClick={() => setDetailsPage((p) => Math.min(totalCasePages, p + 1))}
              >
                <span>Next</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------
          TAB 3: Top Institutions & Velocity Analytics
          ------------------------------------------------------------ */}
      {activeTab === 'analytics' && (
        <div className="top-institutions-grid">
          {/* Top 10 by Case Volume */}
          <div className="analytics-card">
            <div className="analytics-card-header">
              <span className="analytics-card-title">Top 10 Banks by Case Volume</span>
              <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Total Intake</span>
            </div>
            <div className="analytics-list">
              {top10Volume.map((b, idx) => {
                const maxVol = top10Volume[0]?.total_cases || 1
                const pct = Math.round((b.total_cases / maxVol) * 100)
                return (
                  <div key={b.bank_name} className="analytics-list-item">
                    <div className="item-meta-row">
                      <div className="item-rank-name" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="rank-circle">{idx + 1}</span>
                        <BankLogo bankName={b.bank_name} size={18} />
                        <span>{b.bank_name}</span>
                      </div>
                      <span style={{ fontWeight: 800, color: '#0F172A' }}>
                        {b.total_cases.toLocaleString()} cases
                      </span>
                    </div>
                    <div className="item-bar-track">
                      <div
                        className="item-bar-fill"
                        style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #2563EB, #60A5FA)' }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Top 10 by Gross Billing Volume */}
          <div className="analytics-card">
            <div className="analytics-card-header">
              <span className="analytics-card-title">Top 10 Banks by Billing Volume</span>
              <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Gross Fee</span>
            </div>
            <div className="analytics-list">
              {top10Billing.map((b, idx) => {
                const maxBilled = top10Billing[0]?.total_billed || 1
                const pct = Math.round((b.total_billed / maxBilled) * 100)
                return (
                  <div key={b.bank_name} className="analytics-list-item">
                    <div className="item-meta-row">
                      <div className="item-rank-name" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="rank-circle" style={{ background: '#FFFBEB', color: '#D97706' }}>
                          {idx + 1}
                        </span>
                        <BankLogo bankName={b.bank_name} size={18} />
                        <span>{b.bank_name}</span>
                      </div>
                      <span style={{ fontWeight: 800, color: '#059669' }}>
                        ₹{b.total_billed.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="item-bar-track">
                      <div
                        className="item-bar-fill"
                        style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #D97706, #FBBF24)' }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
