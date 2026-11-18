'use client'

import React, { useState, useCallback } from 'react'
import {
  Shield,
  Search,
  Plus,
  Download,
  CheckCircle2,
  AlertCircle,
  FileText,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Scale,
  Edit,
  Sliders,
  DollarSign,
  Building,
  MapPin,
  Calendar,
  Layers
} from 'lucide-react'
import { PossessionCase, PossessionStats } from '@/lib/possessionStore'
import { EmployeeRecord } from '@/lib/masterTypes'
import { EmployeeSession } from '@/lib/auth'
import BankLogo from '@/components/BankLogo'

export const EXACT_EXCEL_COLUMNS = [
  'Bank name',
  'Branch',
  'Borrower Name',
  'Property Details',
  'Loan Amount',
  'Outstanding Amount',
  'Petition Filed',
  'Date of Filing',
  'Case Number',
  'Court Order',
  'Court Order date',
  'Partial Bill',
  'Partial Bill Paid Date(if paid)',
  'Is Case is Settled?',
  'Date of settlement after court order',
  'Court Commissioner Fees Paid',
  'Court Commissioner Fees paid date',
  'Court Commissioner Fees amount',
  'Court fees Paid By',
  'Pursis for writ',
  'Date of Pursis for writ',
  'Writ Received',
  'Writ Received Date',
  'Notice to Borrower',
  'Notice to Borrower Date',
  'Police Bhatta Paid',
  'Amount of Police Bhatta Paid',
  'Date of Police Bhatta paid',
  'Possession Date',
  'Final Bill Generated',
  'Final Bill Number',
  'Final Bill payment Status',
  'Final Bill payment received on Date',
  'Court Comissioner Report Panchnama Inventory',
  'Date of Court Comissioner Report',
  'Is Case Settled?'
] as const

interface Props {
  initialCases: PossessionCase[]
  initialTotal: number
  initialTotalPages: number
  initialStats: PossessionStats
  filterOptions: {
    banks: string[]
    branches: string[]
    stages?: string[]
  }
  currentEmployee: EmployeeSession | EmployeeRecord
}

export default function PossessionTrackerClient({
  initialCases,
  initialTotal,
  initialTotalPages,
  initialStats,
  filterOptions,
}: Props) {
  const [cases, setCases] = useState<PossessionCase[]>(initialCases)
  const [stats, setStats] = useState<PossessionStats>(initialStats)
  const [totalCount, setTotalCount] = useState(initialTotal)
  const [totalPages, setTotalPages] = useState(initialTotalPages)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [loading, setLoading] = useState(false)

  // Filters
  const [search, setSearch] = useState('')
  const [bankFilter, setBankFilter] = useState('')
  const [branchFilter, setBranchFilter] = useState('')
  const [stageFilter, setStageFilter] = useState('all')
  const [statusBucket, setStatusBucket] = useState('all')

  // Modals & Drawers
  const [milestoneDrawerCase, setMilestoneDrawerCase] = useState<PossessionCase | null>(null)
  const [milestoneFormData, setMilestoneFormData] = useState<Partial<PossessionCase>>({})
  const [isFullModalOpen, setIsFullModalOpen] = useState(false)
  const [activeFormTab, setActiveFormTab] = useState<'sec1' | 'sec2' | 'sec3' | 'sec4' | 'sec5' | 'sec6'>('sec1')
  const [fullFormData, setFullFormData] = useState<Partial<PossessionCase>>({})
  const [deleteCandidate, setDeleteCandidate] = useState<PossessionCase | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  const formatINR = (val?: number | string) => {
    if (val === undefined || val === null || val === '') return '—'
    const num = typeof val === 'number' ? val : parseFloat(String(val).replace(/,/g, ''))
    if (isNaN(num)) return String(val)
    if (num >= 10000000) {
      return `₹ ${(num / 10000000).toFixed(2)} Cr`
    } else if (num >= 100000) {
      return `₹ ${(num / 100000).toFixed(2)} L`
    }
    return `₹ ${num.toLocaleString('en-IN')}`
  }

  // Fetch updated data from API
  const loadData = useCallback(
    async (
      page = 1,
      currentSearch = search,
      currentStage = stageFilter,
      currentBank = bankFilter,
      currentBranch = branchFilter,
      currentBucket = statusBucket
    ) => {
      setLoading(true)
      try {
        const params = new URLSearchParams({
          page: String(page),
          pageSize: String(pageSize),
          q: currentSearch,
          stage: currentStage,
          bank: currentBank,
          branch: currentBranch,
          statusBucket: currentBucket,
        })
        const res = await fetch(`/api/possession-tracker?${params.toString()}`)
        const json = await res.json()
        if (json.success) {
          setCases(json.records)
          setTotalCount(json.totalCount)
          setTotalPages(json.totalPages)
          setCurrentPage(json.currentPage)
          if (json.stats) setStats(json.stats)
        } else {
          showToast(json.error || 'Failed to load records', 'error')
        }
      } catch {
        showToast('Network error loading possession cases', 'error')
      } finally {
        setLoading(false)
      }
    },
    [search, stageFilter, bankFilter, branchFilter, statusBucket, pageSize]
  )

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    loadData(1)
  }

  const handleApplyFilter = (stage: string) => {
    setStageFilter(stage)
    loadData(1, search, stage, bankFilter, branchFilter, statusBucket)
  }

  const handleResetFilters = () => {
    setSearch('')
    setBankFilter('')
    setBranchFilter('')
    setStageFilter('all')
    setStatusBucket('all')
    loadData(1, '', 'all', '', '', 'all')
  }

  // Open Full 36-Field Modal for Create
  const handleOpenCreate = () => {
    setFullFormData({
      status_bucket: 'ACTIVE',
      bank_name: filterOptions.banks[0] || 'Equitas Small Finance Bank',
      branch: filterOptions.branches[0] || 'Jalgaon',
      borrower_name: '',
      property_details: '',
      loan_amount: '',
      outstanding_amount: '',
      petition_filed: true,
      date_of_filing: new Date().toISOString().split('T')[0],
      case_number: '',
      court_order: false,
      court_order_date: '',
      partial_bill: '',
      partial_bill_paid_date: '',
      is_settled_after_order: false,
      date_of_settlement: '',
      commissioner_fees_paid: false,
      commissioner_fees_date: '',
      commissioner_fees_amount: 5000,
      court_fees_paid_by: 'Bank',
      pursis_for_writ: false,
      pursis_for_writ_date: '',
      writ_received: false,
      writ_received_date: '',
      notice_to_borrower: false,
      notice_to_borrower_date: '',
      police_bhatta_paid: false,
      police_bhatta_amount: 0,
      police_bhatta_date: '',
      possession_date: '',
      final_bill: '',
      final_bill_number: '',
      final_bill_status: '',
      final_bill_paid_date: '',
      panchnama_report: false,
      panchnama_report_date: '',
      is_case_settled: false,
    })
    setActiveFormTab('sec1')
    setIsFullModalOpen(true)
  }

  // Open Full 36-Field Modal for Edit
  const handleOpenEdit = (c: PossessionCase) => {
    setFullFormData({ ...c })
    setActiveFormTab('sec1')
    setIsFullModalOpen(true)
  }

  // Save Full Form (Create or Update)
  const handleSaveFullForm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullFormData.borrower_name?.trim()) {
      showToast('Borrower Name is required', 'error')
      setActiveFormTab('sec1')
      return
    }

    setSubmitting(true)
    try {
      if (fullFormData.id) {
        // Update
        const res = await fetch(`/api/possession-tracker/${fullFormData.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fullFormData),
        })
        const json = await res.json()
        if (json.success) {
          showToast(`Case "${json.case.borrower_name}" updated successfully!`)
          setIsFullModalOpen(false)
          loadData(currentPage)
        } else {
          showToast(json.error || 'Failed to update case', 'error')
        }
      } else {
        // Create
        const res = await fetch('/api/possession-tracker', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fullFormData),
        })
        const json = await res.json()
        if (json.success) {
          showToast(`Case registered successfully under BLS Enforcement!`)
          setIsFullModalOpen(false)
          loadData(1)
        } else {
          showToast(json.error || 'Failed to create case', 'error')
        }
      }
    } catch {
      showToast('Network error saving case', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Quick Milestone Drawer
  const handleOpenMilestones = (c: PossessionCase) => {
    setMilestoneDrawerCase(c)
    setMilestoneFormData({
      court_order: c.court_order,
      court_order_date: c.court_order_date || '',
      commissioner_fees_paid: c.commissioner_fees_paid,
      commissioner_fees_amount: c.commissioner_fees_amount || 0,
      commissioner_fees_date: c.commissioner_fees_date || '',
      pursis_for_writ: c.pursis_for_writ,
      pursis_for_writ_date: c.pursis_for_writ_date || '',
      writ_received: c.writ_received,
      writ_received_date: c.writ_received_date || '',
      notice_to_borrower: c.notice_to_borrower,
      notice_to_borrower_date: c.notice_to_borrower_date || '',
      police_bhatta_paid: c.police_bhatta_paid || false,
      police_bhatta_amount: c.police_bhatta_amount || 0,
      police_bhatta_date: c.police_bhatta_date || '',
      possession_date: c.possession_date || '',
      panchnama_report: c.panchnama_report || false,
      panchnama_report_date: c.panchnama_report_date || '',
      is_case_settled: c.is_case_settled || false,
    })
  }

  const handleSaveMilestones = async () => {
    if (!milestoneDrawerCase) return
    setSubmitting(true)
    try {
      const res = await fetch(`/api/possession-tracker/${milestoneDrawerCase.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(milestoneFormData),
      })
      const json = await res.json()
      if (json.success) {
        showToast(`Milestones updated for Case #${milestoneDrawerCase.case_number || milestoneDrawerCase.unique_code}`)
        setMilestoneDrawerCase(null)
        loadData(currentPage)
      } else {
        showToast(json.error || 'Failed to save milestones', 'error')
      }
    } catch {
      showToast('Network error saving milestones', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Delete Case
  const handleDeleteCase = async () => {
    if (!deleteCandidate) return
    try {
      const res = await fetch(`/api/possession-tracker/${deleteCandidate.id}`, {
        method: 'DELETE',
      })
      const json = await res.json()
      if (json.success) {
        showToast(`Case #${deleteCandidate.unique_code} deleted successfully`)
        setDeleteCandidate(null)
        loadData(currentPage)
      } else {
        showToast(json.error || 'Failed to delete case', 'error')
      }
    } catch {
      showToast('Network error deleting case', 'error')
    }
  }

  // Export CSV matching exact 36 fields of 'Possession Tracker old'
  const handleExportCSV = () => {
    const headers = ['#', 'Unique Code', ...EXACT_EXCEL_COLUMNS]
    const rows = cases.map((c, idx) => [
      idx + 1,
      `"${c.unique_code}"`,
      `"${(c.bank_name || '').replace(/"/g, '""')}"`,
      `"${(c.branch || '').replace(/"/g, '""')}"`,
      `"${(c.borrower_name || '').replace(/"/g, '""')}"`,
      `"${(c.property_details || '').replace(/"/g, '""')}"`,
      `"${c.loan_amount || ''}"`,
      `"${c.outstanding_amount || ''}"`,
      c.petition_filed ? 'TRUE' : 'FALSE',
      `"${c.date_of_filing || ''}"`,
      `"${(c.case_number || '').replace(/"/g, '""')}"`,
      c.court_order ? 'TRUE' : 'FALSE',
      `"${c.court_order_date || ''}"`,
      `"${c.partial_bill || ''}"`,
      `"${c.partial_bill_paid_date || ''}"`,
      c.is_settled_after_order ? 'TRUE' : 'FALSE',
      `"${c.date_of_settlement || ''}"`,
      c.commissioner_fees_paid ? 'TRUE' : 'FALSE',
      `"${c.commissioner_fees_date || ''}"`,
      c.commissioner_fees_amount || 0,
      `"${c.court_fees_paid_by || ''}"`,
      c.pursis_for_writ ? 'TRUE' : 'FALSE',
      `"${c.pursis_for_writ_date || ''}"`,
      c.writ_received ? 'TRUE' : 'FALSE',
      `"${c.writ_received_date || ''}"`,
      c.notice_to_borrower ? 'TRUE' : 'FALSE',
      `"${c.notice_to_borrower_date || ''}"`,
      c.police_bhatta_paid ? 'TRUE' : 'FALSE',
      c.police_bhatta_amount || 0,
      `"${c.police_bhatta_date || ''}"`,
      `"${c.possession_date || ''}"`,
      `"${c.final_bill || ''}"`,
      `"${c.final_bill_number || ''}"`,
      `"${c.final_bill_status || ''}"`,
      `"${c.final_bill_paid_date || ''}"`,
      c.panchnama_report ? 'TRUE' : 'FALSE',
      `"${c.panchnama_report_date || ''}"`,
      c.is_case_settled ? 'TRUE' : 'FALSE',
    ])

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute(
      'download',
      `BLS_Enforcement_Possession_Tracker_Old_${new Date().toISOString().slice(0, 10)}.csv`
    )
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const renderBool = (val?: boolean) => {
    return val ? (
      <span className="pt-bool-badge yes">YES</span>
    ) : (
      <span className="pt-bool-badge no">NO</span>
    )
  }

  return (
    <div className="pt-container">
      {/* Toast Notification */}
      {toast && (
        <div className={`pt-toast ${toast.type}`}>
          {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* 1. Top Header Banner */}
      <div className="pt-header">
        <div>
          <div className="pt-entity-badge">
            <Shield size={13} />
            <span>BLS Enforcement Private Limited</span>
          </div>
          <h1 className="pt-title">
            <span>SARFAESI Section 14 Possession Tracker</span>
          </h1>
          <p className="pt-subtitle">
            Dedicated enforcement portfolio based on <strong>Possession Tracker old</strong>: Chief Judicial Magistrate (CJM) &amp; District Magistrate (DM) Section 14 physical possession applications, court orders, warrants, police bhatta protection, and spot panchnama seizure execution.
          </p>
        </div>

        <div className="pt-header-actions">
          <button type="button" onClick={() => loadData(1)} className="pt-btn-secondary" title="Refresh list">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          <button type="button" onClick={handleExportCSV} className="pt-btn-secondary" title="Export all 36 columns to CSV">
            <Download size={14} />
            <span>Export CSV (36 Columns)</span>
          </button>
          <button type="button" onClick={handleOpenCreate} className="pt-btn-primary">
            <Plus size={16} />
            <span>+ Register Sec 14 Case</span>
          </button>
        </div>
      </div>

      {/* 2. KPI Summary Cards */}
      <div className="pt-kpis">
        <div className="pt-kpi-card highlight">
          <div className="pt-kpi-icon red">
            <DollarSign size={22} />
          </div>
          <div className="pt-kpi-content">
            <div className="pt-kpi-label">NPA Portfolio Outstanding</div>
            <div className="pt-kpi-val">{formatINR(stats.totalNpaOutstanding)}</div>
            <div className="pt-kpi-sub">Total Sanctioned: {formatINR(stats.totalLoanExposure)}</div>
          </div>
        </div>

        <div className="pt-kpi-card">
          <div className="pt-kpi-icon blue">
            <FileText size={22} />
          </div>
          <div className="pt-kpi-content">
            <div className="pt-kpi-label">Total Section 14 Cases</div>
            <div className="pt-kpi-val">{stats.totalCases}</div>
            <div className="pt-kpi-sub">{stats.activeCases} Active • {stats.archiveCases} Archive</div>
          </div>
        </div>

        <div className="pt-kpi-card">
          <div className="pt-kpi-icon amber">
            <Scale size={22} />
          </div>
          <div className="pt-kpi-content">
            <div className="pt-kpi-label">DM/CJM Orders Passed</div>
            <div className="pt-kpi-val">{stats.courtOrdersPassed}</div>
            <div className="pt-kpi-sub">{stats.courtOrdersPending} Awaiting Order</div>
          </div>
        </div>

        <div className="pt-kpi-card">
          <div className="pt-kpi-icon indigo">
            <CheckCircle2 size={22} />
          </div>
          <div className="pt-kpi-content">
            <div className="pt-kpi-label">Writs of Possession Issued</div>
            <div className="pt-kpi-val">{stats.writsReceived}</div>
            <div className="pt-kpi-sub">Ready for Police Bandobast</div>
          </div>
        </div>

        <div className="pt-kpi-card">
          <div className="pt-kpi-icon green">
            <CheckCircle2 size={22} />
          </div>
          <div className="pt-kpi-content">
            <div className="pt-kpi-label">Possessions Executed</div>
            <div className="pt-kpi-val">{stats.possessionsExecuted}</div>
            <div className="pt-kpi-sub">Spot Panchnama Complete</div>
          </div>
        </div>

        <div className="pt-kpi-card">
          <div className="pt-kpi-icon purple">
            <Shield size={22} />
          </div>
          <div className="pt-kpi-content">
            <div className="pt-kpi-label">Settled / OTS Recovery</div>
            <div className="pt-kpi-val">{stats.casesSettled}</div>
            <div className="pt-kpi-sub">Compromise reached with Bank</div>
          </div>
        </div>
      </div>

      {/* 3. Stage Tabs */}
      <div className="pt-stages-bar">
        <button
          type="button"
          onClick={() => handleApplyFilter('all')}
          className={`pt-stage-tab ${stageFilter === 'all' ? 'active' : ''}`}
        >
          <span>All Cases</span>
          <span className="pt-stage-count">{stats.totalCases}</span>
        </button>

        <button
          type="button"
          onClick={() => handleApplyFilter('order_pending')}
          className={`pt-stage-tab ${stageFilter === 'order_pending' ? 'active' : ''}`}
        >
          <span>1. Section 14 Order Pending</span>
          <span className="pt-stage-count">{stats.courtOrdersPending}</span>
        </button>

        <button
          type="button"
          onClick={() => handleApplyFilter('order_passed')}
          className={`pt-stage-tab ${stageFilter === 'order_passed' ? 'active' : ''}`}
        >
          <span>2. Court Order Passed</span>
          <span className="pt-stage-count">{stats.courtOrdersPassed}</span>
        </button>

        <button
          type="button"
          onClick={() => handleApplyFilter('writ_received')}
          className={`pt-stage-tab ${stageFilter === 'writ_received' ? 'active' : ''}`}
        >
          <span>3. Writ &amp; Notice Issued</span>
          <span className="pt-stage-count">{stats.writsReceived}</span>
        </button>

        <button
          type="button"
          onClick={() => handleApplyFilter('possession_done')}
          className={`pt-stage-tab ${stageFilter === 'possession_done' ? 'active' : ''}`}
        >
          <span>4. Possession Executed</span>
          <span className="pt-stage-count">{stats.possessionsExecuted}</span>
        </button>

        <button
          type="button"
          onClick={() => handleApplyFilter('settled')}
          className={`pt-stage-tab ${stageFilter === 'settled' ? 'active' : ''}`}
        >
          <span>5. Closed / Settled</span>
          <span className="pt-stage-count">{stats.casesSettled}</span>
        </button>
      </div>

      {/* 4. Search and Filter Bar */}
      <div className="pt-filters-card">
        <form onSubmit={handleSearchSubmit} className="pt-search-form">
          <Search size={16} className="pt-search-icon" />
          <input
            type="search"
            placeholder="Search by borrower name, case no, property details, bank..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pt-search-input"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                loadData(1, '', stageFilter, bankFilter, branchFilter, statusBucket)
              }}
              className="pt-search-clear"
            >
              <X size={14} />
            </button>
          )}
        </form>

        <div className="pt-filter-group">
          <select
            value={bankFilter}
            onChange={(e) => {
              setBankFilter(e.target.value)
              loadData(1, search, stageFilter, e.target.value, branchFilter, statusBucket)
            }}
            className="pt-select"
          >
            <option value="">All Lending Banks ({filterOptions.banks.length})</option>
            {filterOptions.banks.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>

          <select
            value={branchFilter}
            onChange={(e) => {
              setBranchFilter(e.target.value)
              loadData(1, search, stageFilter, bankFilter, e.target.value, statusBucket)
            }}
            className="pt-select"
          >
            <option value="">All Branches ({filterOptions.branches.length})</option>
            {filterOptions.branches.map((br) => (
              <option key={br} value={br}>{br}</option>
            ))}
          </select>

          <select
            value={statusBucket}
            onChange={(e) => {
              setStatusBucket(e.target.value)
              loadData(1, search, stageFilter, bankFilter, branchFilter, e.target.value)
            }}
            className="pt-select"
          >
            <option value="all">All Portfolios ({stats.totalCases})</option>
            <option value="ACTIVE">Active (In-Progress)</option>
            <option value="ARCHIVE">Archive (Historical Record)</option>
          </select>

          {(search || bankFilter || branchFilter || stageFilter !== 'all' || statusBucket !== 'all') && (
            <button type="button" onClick={handleResetFilters} className="pt-btn-link">
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* 5. Complete 36-Column Spreadsheet Table matching 'Possession Tracker old' */}
      <div className="pt-table-card">
        <div style={{ padding: '10px 16px', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>
            <span>📊 Complete 36-Field Spreadsheet View matching Excel </span>
            <span style={{ color: '#64748B', fontWeight: 500 }}>({totalCount} records • Scroll horizontally to inspect all 36 columns)</span>
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
            Showing Page {currentPage} of {totalPages || 1}
          </div>
        </div>

        <div className="pt-table-wrapper">
          <table className="pt-table spreadsheet">
            <thead>
              <tr>
                <th style={{ minWidth: '45px', textAlign: 'center' }}>#</th>
                <th style={{ minWidth: '85px', textAlign: 'center' }}>Actions</th>
                <th style={{ minWidth: '160px' }}>Bank name</th>
                <th style={{ minWidth: '100px' }}>Branch</th>
                <th style={{ minWidth: '200px' }}>Borrower Name</th>
                <th style={{ minWidth: '260px' }}>Property Details</th>
                <th style={{ minWidth: '120px' }}>Loan Amount</th>
                <th style={{ minWidth: '130px' }}>Outstanding Amount</th>
                <th style={{ minWidth: '100px', textAlign: 'center' }}>Petition Filed</th>
                <th style={{ minWidth: '110px' }}>Date of Filing</th>
                <th style={{ minWidth: '120px' }}>Case Number</th>
                <th style={{ minWidth: '100px', textAlign: 'center' }}>Court Order</th>
                <th style={{ minWidth: '120px' }}>Court Order date</th>
                <th style={{ minWidth: '100px' }}>Partial Bill</th>
                <th style={{ minWidth: '150px' }}>Partial Bill Paid Date(if paid)</th>
                <th style={{ minWidth: '120px', textAlign: 'center' }}>Is Case is Settled?</th>
                <th style={{ minWidth: '180px' }}>Date of settlement after court order</th>
                <th style={{ minWidth: '160px', textAlign: 'center' }}>Court Commissioner Fees Paid</th>
                <th style={{ minWidth: '180px' }}>Court Commissioner Fees paid date</th>
                <th style={{ minWidth: '180px' }}>Court Commissioner Fees amount</th>
                <th style={{ minWidth: '130px' }}>Court fees Paid By</th>
                <th style={{ minWidth: '110px', textAlign: 'center' }}>Pursis for writ</th>
                <th style={{ minWidth: '140px' }}>Date of Pursis for writ</th>
                <th style={{ minWidth: '110px', textAlign: 'center' }}>Writ Received</th>
                <th style={{ minWidth: '130px' }}>Writ Received Date</th>
                <th style={{ minWidth: '120px', textAlign: 'center' }}>Notice to Borrower</th>
                <th style={{ minWidth: '140px' }}>Notice to Borrower Date</th>
                <th style={{ minWidth: '120px', textAlign: 'center' }}>Police Bhatta Paid</th>
                <th style={{ minWidth: '160px' }}>Amount of Police Bhatta Paid</th>
                <th style={{ minWidth: '150px' }}>Date of Police Bhatta paid</th>
                <th style={{ minWidth: '120px' }}>Possession Date</th>
                <th style={{ minWidth: '130px' }}>Final Bill Generated</th>
                <th style={{ minWidth: '130px' }}>Final Bill Number</th>
                <th style={{ minWidth: '140px' }}>Final Bill payment Status</th>
                <th style={{ minWidth: '190px' }}>Final Bill payment received on Date</th>
                <th style={{ minWidth: '220px', textAlign: 'center' }}>Court Comissioner Report Panchnama Inventory</th>
                <th style={{ minWidth: '180px' }}>Date of Court Comissioner Report</th>
                <th style={{ minWidth: '110px', textAlign: 'center' }}>Is Case Settled?</th>
              </tr>
            </thead>
            <tbody>
              {cases.length === 0 ? (
                <tr>
                  <td colSpan={38} style={{ textAlign: 'center', padding: '50px', color: '#64748B' }}>
                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>🛡️</div>
                    <div style={{ fontWeight: 600, fontSize: '14px' }}>No SARFAESI Section 14 cases found</div>
                    <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '4px' }}>
                      Try adjusting your search criteria or stage filter.
                    </div>
                  </td>
                </tr>
              ) : (
                cases.map((c, idx) => (
                  <tr key={c.id}>
                    {/* Index */}
                    <td style={{ textAlign: 'center', color: '#94A3B8', fontWeight: 600 }}>
                      {(currentPage - 1) * pageSize + idx + 1}
                    </td>

                    {/* Actions */}
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <button
                          type="button"
                          onClick={() => handleOpenMilestones(c)}
                          className="pt-action-btn edit"
                          title="Quick Update Milestones (Order, Writ, Bhatta, Seizure)"
                        >
                          <Sliders size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(c)}
                          className="pt-action-btn edit"
                          title="Edit Full 36-Field Case Entry"
                        >
                          <Edit size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteCandidate(c)}
                          className="pt-action-btn delete"
                          title="Delete Case"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>

                    {/* 1. Bank name */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <BankLogo bankName={c.bank_name} size={18} />
                        <span style={{ fontWeight: 600, color: '#0F172A' }}>{c.bank_name || '—'}</span>
                      </div>
                    </td>

                    {/* 2. Branch */}
                    <td>
                      <span className="pt-branch-pill">{c.branch || '—'}</span>
                    </td>

                    {/* 3. Borrower Name */}
                    <td style={{ fontWeight: 700, color: '#1E3A8A' }}>{c.borrower_name || '—'}</td>

                    {/* 4. Property Details */}
                    <td title={c.property_details} style={{ maxWidth: '260px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {c.property_details || '—'}
                    </td>

                    {/* 5. Loan Amount */}
                    <td style={{ fontWeight: 600, color: '#475569' }}>
                      {c.loan_amount ? `₹ ${c.loan_amount}` : '—'}
                    </td>

                    {/* 6. Outstanding Amount */}
                    <td style={{ fontWeight: 700, color: '#DC2626' }}>
                      {c.outstanding_amount ? `₹ ${c.outstanding_amount}` : '—'}
                    </td>

                    {/* 7. Petition Filed */}
                    <td style={{ textAlign: 'center' }}>{renderBool(c.petition_filed)}</td>

                    {/* 8. Date of Filing */}
                    <td>{c.date_of_filing || '—'}</td>

                    {/* 9. Case Number */}
                    <td style={{ fontWeight: 600 }}>{c.case_number || '—'}</td>

                    {/* 10. Court Order */}
                    <td style={{ textAlign: 'center' }}>{renderBool(c.court_order)}</td>

                    {/* 11. Court Order date */}
                    <td style={{ color: c.court_order_date ? '#059669' : '#94A3B8', fontWeight: 600 }}>
                      {c.court_order_date || '—'}
                    </td>

                    {/* 12. Partial Bill */}
                    <td>{c.partial_bill || '—'}</td>

                    {/* 13. Partial Bill Paid Date(if paid) */}
                    <td>{c.partial_bill_paid_date || '—'}</td>

                    {/* 14. Is Case is Settled? */}
                    <td style={{ textAlign: 'center' }}>{renderBool(c.is_settled_after_order)}</td>

                    {/* 15. Date of settlement after court order */}
                    <td>{c.date_of_settlement || '—'}</td>

                    {/* 16. Court Commissioner Fees Paid */}
                    <td style={{ textAlign: 'center' }}>{renderBool(c.commissioner_fees_paid)}</td>

                    {/* 17. Court Commissioner Fees paid date */}
                    <td>{c.commissioner_fees_date || '—'}</td>

                    {/* 18. Court Commissioner Fees amount */}
                    <td>{c.commissioner_fees_amount ? `₹ ${c.commissioner_fees_amount}` : '—'}</td>

                    {/* 19. Court fees Paid By */}
                    <td>{c.court_fees_paid_by || '—'}</td>

                    {/* 20. Pursis for writ */}
                    <td style={{ textAlign: 'center' }}>{renderBool(c.pursis_for_writ)}</td>

                    {/* 21. Date of Pursis for writ */}
                    <td>{c.pursis_for_writ_date || '—'}</td>

                    {/* 22. Writ Received */}
                    <td style={{ textAlign: 'center' }}>{renderBool(c.writ_received)}</td>

                    {/* 23. Writ Received Date */}
                    <td style={{ color: c.writ_received_date ? '#2563EB' : '#94A3B8', fontWeight: 600 }}>
                      {c.writ_received_date || '—'}
                    </td>

                    {/* 24. Notice to Borrower */}
                    <td style={{ textAlign: 'center' }}>{renderBool(c.notice_to_borrower)}</td>

                    {/* 25. Notice to Borrower Date */}
                    <td>{c.notice_to_borrower_date || '—'}</td>

                    {/* 26. Police Bhatta Paid */}
                    <td style={{ textAlign: 'center' }}>{renderBool(c.police_bhatta_paid)}</td>

                    {/* 27. Amount of Police Bhatta Paid */}
                    <td>{c.police_bhatta_amount ? `₹ ${c.police_bhatta_amount}` : '—'}</td>

                    {/* 28. Date of Police Bhatta paid */}
                    <td>{c.police_bhatta_date || '—'}</td>

                    {/* 29. Possession Date */}
                    <td style={{ color: c.possession_date ? '#D97706' : '#94A3B8', fontWeight: 700 }}>
                      {c.possession_date || '—'}
                    </td>

                    {/* 30. Final Bill Generated */}
                    <td>{c.final_bill || '—'}</td>

                    {/* 31. Final Bill Number */}
                    <td>{c.final_bill_number || '—'}</td>

                    {/* 32. Final Bill payment Status */}
                    <td>
                      {c.final_bill_status ? (
                        <span className={`pt-badge ${c.final_bill_status.toLowerCase() === 'paid' ? 'executed' : 'pending'}`}>
                          {c.final_bill_status}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>

                    {/* 33. Final Bill payment received on Date */}
                    <td>{c.final_bill_paid_date || '—'}</td>

                    {/* 34. Court Comissioner Report Panchnama Inventory */}
                    <td style={{ textAlign: 'center' }}>{renderBool(c.panchnama_report)}</td>

                    {/* 35. Date of Court Comissioner Report */}
                    <td>{c.panchnama_report_date || '—'}</td>

                    {/* 36. Is Case Settled? */}
                    <td style={{ textAlign: 'center' }}>
                      {c.is_case_settled ? (
                        <span className="pt-badge settled">🤝 SETTLED</span>
                      ) : (
                        <span className="pt-badge pending">ACTIVE</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="pt-pagination">
          <div className="pt-pagination-info">
            Showing {(currentPage - 1) * pageSize + 1} to{' '}
            {Math.min(currentPage * pageSize, totalCount)} of {totalCount} SARFAESI Cases
          </div>

          <div className="pt-pagination-controls">
            <button
              type="button"
              disabled={currentPage <= 1 || loading}
              onClick={() => loadData(currentPage - 1)}
              className="pt-page-btn"
            >
              <ChevronLeft size={16} />
              <span>Previous</span>
            </button>

            <span className="pt-page-indicator">
              Page {currentPage} of {totalPages || 1}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages || loading}
              onClick={() => loadData(currentPage + 1)}
              className="pt-page-btn"
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* 6. Comprehensive 36-Field Entry Form Modal - Full Form Only */}
      {isFullModalOpen && (
        <div className="pt-modal-overlay" onClick={() => !submitting && setIsFullModalOpen(false)}>
          <div className="pt-modal-card" style={{ maxWidth: '980px', maxHeight: '94vh' }} onClick={(e) => e.stopPropagation()}>
            <div className="pt-modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', background: '#FFFFFF', borderBottom: '1px solid #E2E8F0' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                  <span style={{ fontSize: '11px', color: '#DC2626', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.5px' }}>
                    BLS Enforcement Private Limited • Possession Case Registry
                  </span>
                  <span style={{ fontSize: '10px', background: '#DC2626', color: '#FFF', padding: '2px 8px', borderRadius: '4px', fontWeight: 800 }}>
                    Full Form • All 36 Lifecycle Fields
                  </span>
                </div>
                <h3 className="pt-modal-title" style={{ margin: 0, fontSize: '19px', fontWeight: 800, color: '#0F172A' }}>
                  {fullFormData.id ? `Edit Case #${fullFormData.unique_code}` : 'Register New Possession Case'}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setIsFullModalOpen(false)}
                className="pt-modal-close"
                disabled={submitting}
              >
                <X size={18} />
              </button>
            </div>

            {/* Quick Jump Navigation across all 6 steps */}
            <div className="pt-modal-tabs" style={{ display: 'flex', alignItems: 'center', overflowX: 'auto', padding: '10px 20px', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', gap: '8px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', whiteSpace: 'nowrap', marginRight: '4px' }}>
                Jump to Section:
              </span>
              {[
                { id: 'sec1' as const, num: 1, label: '1. Bank & Borrower', count: 6 },
                { id: 'sec2' as const, num: 2, label: '2. Filing & Court Order', count: 9 },
                { id: 'sec3' as const, num: 3, label: '3. Commissioner Fees', count: 4 },
                { id: 'sec4' as const, num: 4, label: '4. Pursis & Writ', count: 6 },
                { id: 'sec5' as const, num: 5, label: '5. Police Bhatta & Seizure', count: 4 },
                { id: 'sec6' as const, num: 6, label: '6. Final Billing & Panchnama', count: 7 },
              ].map((step) => (
                <button
                  key={step.id}
                  type="button"
                  className={`pt-modal-tab-btn ${activeFormTab === step.id ? 'active' : ''}`}
                  onClick={() => {
                    setActiveFormTab(step.id)
                    const el = document.getElementById(`pt-${step.id}`)
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }}
                  style={{ whiteSpace: 'nowrap', fontSize: '12px' }}
                >
                  <span>{step.label}</span>
                  <span style={{ fontSize: '10px', background: activeFormTab === step.id ? '#DC2626' : '#E2E8F0', color: activeFormTab === step.id ? '#FFF' : '#475569', padding: '1px 5px', borderRadius: '10px', marginLeft: '5px' }}>
                    {step.count}
                  </span>
                </button>
              ))}
            </div>

            <form onSubmit={handleSaveFullForm}>
              <div className="pt-modal-body" style={{ maxHeight: '72vh', overflowY: 'auto', padding: '20px 24px', background: '#F8FAFC' }}>
                {/* Step 1: Bank & Borrower Details (6 Fields) */}
                <div id="pt-sec1" className="pt-form-section-card">
                  <div className="pt-form-section-header">
                    <div className="pt-section-title-wrap">
                      <span className="pt-step-tag">Step 1</span>
                      <h4 className="pt-section-title">Financial Institution &amp; Borrower Profile</h4>
                    </div>
                    <span className="pt-section-badge">6 Fields</span>
                  </div>
                  <div className="pt-form-grid">
                    <div className="pt-form-group">
                      <label className="pt-form-label">Bank name *</label>
                      <input
                        type="text"
                        required
                        list="pt-form-bank-list"
                        placeholder="e.g. Home First Housing Finance"
                        value={fullFormData.bank_name || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, bank_name: e.target.value })}
                        className="pt-form-input"
                      />
                      <datalist id="pt-form-bank-list">
                        {filterOptions.banks.map((b) => (
                          <option key={b} value={b} />
                        ))}
                      </datalist>
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Branch *</label>
                      <input
                        type="text"
                        required
                        list="pt-form-branch-list"
                        placeholder="e.g. Jalgaon"
                        value={fullFormData.branch || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, branch: e.target.value })}
                        className="pt-form-input"
                      />
                      <datalist id="pt-form-branch-list">
                        {filterOptions.branches.map((b) => (
                          <option key={b} value={b} />
                        ))}
                      </datalist>
                    </div>

                    <div className="pt-form-group" style={{ gridColumn: 'span 2' }}>
                      <label className="pt-form-label">Borrower Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ismail Pyare Gavali"
                        value={fullFormData.borrower_name || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, borrower_name: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group" style={{ gridColumn: 'span 2' }}>
                      <label className="pt-form-label">Property Details</label>
                      <textarea
                        rows={2}
                        placeholder="e.g. Gat no. 81/2/1 plot no. 13 kanhale bk. bhusawal district jalgaon"
                        value={fullFormData.property_details || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, property_details: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Loan Amount</label>
                      <input
                        type="text"
                        placeholder="e.g. 12,79,520"
                        value={fullFormData.loan_amount || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, loan_amount: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Outstanding Amount</label>
                      <input
                        type="text"
                        placeholder="e.g. 13,30,441"
                        value={fullFormData.outstanding_amount || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, outstanding_amount: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>
                  </div>
                </div>

                {/* Step 2: Court Filing & Orders (9 Fields) */}
                <div id="pt-sec2" className="pt-form-section-card">
                  <div className="pt-form-section-header">
                    <div className="pt-section-title-wrap">
                      <span className="pt-step-tag">Step 2</span>
                      <h4 className="pt-section-title">Petition Filing, Case Number &amp; DM/CMM Order</h4>
                    </div>
                    <span className="pt-section-badge">9 Fields</span>
                  </div>
                  <div className="pt-form-grid">
                    <div className="pt-form-group">
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginTop: '6px' }}>
                        <input
                          type="checkbox"
                          checked={!!fullFormData.petition_filed}
                          onChange={(e) => setFullFormData({ ...fullFormData, petition_filed: e.target.checked })}
                          style={{ accentColor: '#DC2626' }}
                        />
                        <span style={{ fontWeight: 600 }}>Petition Filed</span>
                      </label>
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Date of Filing</label>
                      <input
                        type="text"
                        placeholder="DD-MM-YYYY"
                        value={fullFormData.date_of_filing || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, date_of_filing: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Case Number</label>
                      <input
                        type="text"
                        placeholder="e.g. 624/2024"
                        value={fullFormData.case_number || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, case_number: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginTop: '6px' }}>
                        <input
                          type="checkbox"
                          checked={!!fullFormData.court_order}
                          onChange={(e) => setFullFormData({ ...fullFormData, court_order: e.target.checked })}
                          style={{ accentColor: '#DC2626' }}
                        />
                        <span style={{ fontWeight: 600 }}>Court Order (Passed)</span>
                      </label>
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Court Order date</label>
                      <input
                        type="text"
                        placeholder="DD-MM-YYYY"
                        value={fullFormData.court_order_date || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, court_order_date: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Partial Bill</label>
                      <input
                        type="text"
                        placeholder="e.g. Bill Ref / Amount"
                        value={fullFormData.partial_bill || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, partial_bill: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Partial Bill Paid Date (if paid)</label>
                      <input
                        type="text"
                        placeholder="DD-MM-YYYY"
                        value={fullFormData.partial_bill_paid_date || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, partial_bill_paid_date: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginTop: '6px' }}>
                        <input
                          type="checkbox"
                          checked={!!fullFormData.is_settled_after_order}
                          onChange={(e) => setFullFormData({ ...fullFormData, is_settled_after_order: e.target.checked })}
                          style={{ accentColor: '#7C3AED' }}
                        />
                        <span style={{ fontWeight: 600 }}>Is Case Settled? (After Order)</span>
                      </label>
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Date of settlement after court order</label>
                      <input
                        type="text"
                        placeholder="DD-MM-YYYY"
                        value={fullFormData.date_of_settlement || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, date_of_settlement: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>
                  </div>
                </div>

                {/* Step 3: Court Commissioner Fees (4 Fields) */}
                <div id="pt-sec3" className="pt-form-section-card">
                  <div className="pt-form-section-header">
                    <div className="pt-section-title-wrap">
                      <span className="pt-step-tag">Step 3</span>
                      <h4 className="pt-section-title">Court Commissioner Fees &amp; Payment Modality</h4>
                    </div>
                    <span className="pt-section-badge">4 Fields</span>
                  </div>
                  <div className="pt-form-grid">
                    <div className="pt-form-group">
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginTop: '6px' }}>
                        <input
                          type="checkbox"
                          checked={!!fullFormData.commissioner_fees_paid}
                          onChange={(e) => setFullFormData({ ...fullFormData, commissioner_fees_paid: e.target.checked })}
                          style={{ accentColor: '#DC2626' }}
                        />
                        <span style={{ fontWeight: 600 }}>Court Commissioner Fees Paid</span>
                      </label>
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Court Commissioner Fees paid date</label>
                      <input
                        type="text"
                        placeholder="DD-MM-YYYY"
                        value={fullFormData.commissioner_fees_date || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, commissioner_fees_date: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Court Commissioner Fees amount (₹)</label>
                      <input
                        type="number"
                        placeholder="e.g. 5000"
                        value={fullFormData.commissioner_fees_amount || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, commissioner_fees_amount: parseFloat(e.target.value) || 0 })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Court fees Paid By</label>
                      <input
                        type="text"
                        placeholder="e.g. Bank / Direct"
                        value={fullFormData.court_fees_paid_by || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, court_fees_paid_by: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>
                  </div>
                </div>

                {/* Step 4: Pursis, Official Writ & Borrower Notice (6 Fields) */}
                <div id="pt-sec4" className="pt-form-section-card">
                  <div className="pt-form-section-header">
                    <div className="pt-section-title-wrap">
                      <span className="pt-step-tag">Step 4</span>
                      <h4 className="pt-section-title">Pursis for Writ, Official Writ &amp; Borrower Notice</h4>
                    </div>
                    <span className="pt-section-badge">6 Fields</span>
                  </div>
                  <div className="pt-form-grid">
                    <div className="pt-form-group">
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginTop: '6px' }}>
                        <input
                          type="checkbox"
                          checked={!!fullFormData.pursis_for_writ}
                          onChange={(e) => setFullFormData({ ...fullFormData, pursis_for_writ: e.target.checked })}
                          style={{ accentColor: '#DC2626' }}
                        />
                        <span style={{ fontWeight: 600 }}>Pursis for writ</span>
                      </label>
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Date of Pursis for writ</label>
                      <input
                        type="text"
                        placeholder="DD-MM-YYYY"
                        value={fullFormData.pursis_for_writ_date || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, pursis_for_writ_date: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginTop: '6px' }}>
                        <input
                          type="checkbox"
                          checked={!!fullFormData.writ_received}
                          onChange={(e) => setFullFormData({ ...fullFormData, writ_received: e.target.checked })}
                          style={{ accentColor: '#2563EB' }}
                        />
                        <span style={{ fontWeight: 600 }}>Writ Received</span>
                      </label>
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Writ Received Date</label>
                      <input
                        type="text"
                        placeholder="DD-MM-YYYY"
                        value={fullFormData.writ_received_date || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, writ_received_date: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginTop: '6px' }}>
                        <input
                          type="checkbox"
                          checked={!!fullFormData.notice_to_borrower}
                          onChange={(e) => setFullFormData({ ...fullFormData, notice_to_borrower: e.target.checked })}
                          style={{ accentColor: '#D97706' }}
                        />
                        <span style={{ fontWeight: 600 }}>Notice to Borrower</span>
                      </label>
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Notice to Borrower Date</label>
                      <input
                        type="text"
                        placeholder="DD-MM-YYYY"
                        value={fullFormData.notice_to_borrower_date || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, notice_to_borrower_date: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>
                  </div>
                </div>

                {/* Step 5: Police Bhatta Paid & Physical Possession (4 Fields) */}
                <div id="pt-sec5" className="pt-form-section-card">
                  <div className="pt-form-section-header">
                    <div className="pt-section-title-wrap">
                      <span className="pt-step-tag">Step 5</span>
                      <h4 className="pt-section-title">Police Bhatta Paid &amp; Physical Possession</h4>
                    </div>
                    <span className="pt-section-badge">4 Fields</span>
                  </div>
                  <div className="pt-form-grid">
                    <div className="pt-form-group">
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginTop: '6px' }}>
                        <input
                          type="checkbox"
                          checked={!!fullFormData.police_bhatta_paid}
                          onChange={(e) => setFullFormData({ ...fullFormData, police_bhatta_paid: e.target.checked })}
                          style={{ accentColor: '#DC2626' }}
                        />
                        <span style={{ fontWeight: 600 }}>Police Bhatta Paid</span>
                      </label>
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Amount of Police Bhatta Paid (₹)</label>
                      <input
                        type="number"
                        placeholder="e.g. 5000"
                        value={fullFormData.police_bhatta_amount || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, police_bhatta_amount: parseFloat(e.target.value) || 0 })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Date of Police Bhatta paid</label>
                      <input
                        type="text"
                        placeholder="DD-MM-YYYY"
                        value={fullFormData.police_bhatta_date || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, police_bhatta_date: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Possession Date</label>
                      <input
                        type="text"
                        placeholder="DD-MM-YYYY"
                        value={fullFormData.possession_date || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, possession_date: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>
                  </div>
                </div>

                {/* Step 6: Final Billing, Panchnama Inventory & Settlement (7 Fields) */}
                <div id="pt-sec6" className="pt-form-section-card">
                  <div className="pt-form-section-header">
                    <div className="pt-section-title-wrap">
                      <span className="pt-step-tag">Step 6</span>
                      <h4 className="pt-section-title">Final Billing, Panchnama Inventory &amp; Closure</h4>
                    </div>
                    <span className="pt-section-badge">7 Fields</span>
                  </div>
                  <div className="pt-form-grid">
                    <div className="pt-form-group">
                      <label className="pt-form-label">Final Bill Generated</label>
                      <input
                        type="text"
                        placeholder="e.g. Yes / Amount"
                        value={fullFormData.final_bill || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, final_bill: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Final Bill Number</label>
                      <input
                        type="text"
                        placeholder="e.g. BLS-INV-2025-001"
                        value={fullFormData.final_bill_number || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, final_bill_number: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Final Bill payment Status</label>
                      <input
                        type="text"
                        placeholder="e.g. PAID / UNPAID / NO"
                        value={fullFormData.final_bill_status || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, final_bill_status: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Final Bill payment received on Date</label>
                      <input
                        type="text"
                        placeholder="DD-MM-YYYY"
                        value={fullFormData.final_bill_paid_date || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, final_bill_paid_date: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group" style={{ gridColumn: 'span 2' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginTop: '6px' }}>
                        <input
                          type="checkbox"
                          checked={!!fullFormData.panchnama_report}
                          onChange={(e) => setFullFormData({ ...fullFormData, panchnama_report: e.target.checked })}
                          style={{ accentColor: '#059669' }}
                        />
                        <span style={{ fontWeight: 600 }}>Court Commissioner Report Panchnama Inventory</span>
                      </label>
                    </div>

                    <div className="pt-form-group">
                      <label className="pt-form-label">Date of Court Commissioner Report</label>
                      <input
                        type="text"
                        placeholder="DD-MM-YYYY"
                        value={fullFormData.panchnama_report_date || ''}
                        onChange={(e) => setFullFormData({ ...fullFormData, panchnama_report_date: e.target.value })}
                        className="pt-form-input"
                      />
                    </div>

                    <div className="pt-form-group">
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginTop: '6px' }}>
                        <input
                          type="checkbox"
                          checked={!!fullFormData.is_case_settled}
                          onChange={(e) => setFullFormData({ ...fullFormData, is_case_settled: e.target.checked })}
                          style={{ accentColor: '#7C3AED' }}
                        />
                        <span style={{ fontWeight: 700, color: '#6D28D9' }}>Is Case Settled?</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-modal-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 24px', background: '#FFFFFF', borderTop: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#16A34A' }} />
                  <span style={{ fontSize: '12px', color: '#475569', fontWeight: 600 }}>
                    <strong>Full Form:</strong> All 6 Steps &amp; 36 Lifecycle Fields
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setIsFullModalOpen(false)}
                    className="pt-btn-secondary"
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="pt-btn-primary"
                    disabled={submitting}
                    style={{ padding: '8px 22px', fontWeight: 800, letterSpacing: '0.3px' }}
                  >
                    {submitting
                      ? 'Saving to Case Store...'
                      : fullFormData.id
                      ? 'Save Changes (All 36 Fields)'
                      : 'Register Complete Case in Store'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. Slide-over Drawer for Quick Milestone Updates */}
      {milestoneDrawerCase && (
        <div className="pt-drawer-overlay" onClick={() => setMilestoneDrawerCase(null)}>
          <div className="pt-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="pt-drawer-header">
              <div>
                <span style={{ fontSize: '11px', color: '#FCA5A5', textTransform: 'uppercase', fontWeight: 700 }}>
                  Quick Milestone Checkpoints
                </span>
                <h3 style={{ margin: '4px 0 0', fontSize: '17px', fontWeight: 800 }}>
                  Case #{milestoneDrawerCase.unique_code}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                  <span style={{ fontSize: '12px', color: '#94A3B8' }}>{milestoneDrawerCase.borrower_name} •</span>
                  <BankLogo bankName={milestoneDrawerCase.bank_name} size={15} />
                  <span style={{ fontSize: '12px', color: '#CBD5E1', fontWeight: 600 }}>{milestoneDrawerCase.bank_name}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMilestoneDrawerCase(null)}
                className="pt-modal-close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="pt-drawer-body">
              {/* Step 1: Court Order */}
              <div className="pt-milestone-step-card">
                <div className="pt-step-header">
                  <div>
                    <span className="pt-step-num">1</span>
                    <span>DM / CJM Court Order</span>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '12px' }}>
                    <input
                      type="checkbox"
                      checked={!!milestoneFormData.court_order}
                      onChange={(e) => setMilestoneFormData({ ...milestoneFormData, court_order: e.target.checked })}
                      style={{ accentColor: '#DC2626' }}
                    />
                    <span>Order Passed</span>
                  </label>
                </div>
                {milestoneFormData.court_order && (
                  <div className="pt-form-group" style={{ marginTop: '8px' }}>
                    <label className="pt-form-label">Court Order Date</label>
                    <input
                      type="text"
                      placeholder="DD-MM-YYYY"
                      value={milestoneFormData.court_order_date || ''}
                      onChange={(e) => setMilestoneFormData({ ...milestoneFormData, court_order_date: e.target.value })}
                      className="pt-form-input"
                    />
                  </div>
                )}
              </div>

              {/* Step 2: Commissioner Fees */}
              <div className="pt-milestone-step-card">
                <div className="pt-step-header">
                  <div>
                    <span className="pt-step-num">2</span>
                    <span>Court Commissioner Fees</span>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '12px' }}>
                    <input
                      type="checkbox"
                      checked={!!milestoneFormData.commissioner_fees_paid}
                      onChange={(e) =>
                        setMilestoneFormData({ ...milestoneFormData, commissioner_fees_paid: e.target.checked })
                      }
                      style={{ accentColor: '#DC2626' }}
                    />
                    <span>Fee Paid</span>
                  </label>
                </div>
                {milestoneFormData.commissioner_fees_paid && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '6px' }}>
                    <div className="pt-form-group">
                      <label className="pt-form-label">Amount (₹)</label>
                      <input
                        type="number"
                        placeholder="e.g. 5000"
                        value={milestoneFormData.commissioner_fees_amount || ''}
                        onChange={(e) =>
                          setMilestoneFormData({ ...milestoneFormData, commissioner_fees_amount: parseFloat(e.target.value) || 0 })
                        }
                        className="pt-form-input"
                      />
                    </div>
                    <div className="pt-form-group">
                      <label className="pt-form-label">Payment Date</label>
                      <input
                        type="text"
                        placeholder="DD-MM-YYYY"
                        value={milestoneFormData.commissioner_fees_date || ''}
                        onChange={(e) =>
                          setMilestoneFormData({ ...milestoneFormData, commissioner_fees_date: e.target.value })
                        }
                        className="pt-form-input"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Step 3: Pursis for Writ & Writ Received */}
              <div className="pt-milestone-step-card">
                <div className="pt-step-header">
                  <div>
                    <span className="pt-step-num">3</span>
                    <span>Pursis for Writ &amp; Official Writ</span>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '12px' }}>
                    <input
                      type="checkbox"
                      checked={!!milestoneFormData.writ_received}
                      onChange={(e) =>
                        setMilestoneFormData({ ...milestoneFormData, writ_received: e.target.checked })
                      }
                      style={{ accentColor: '#2563EB' }}
                    />
                    <span>Writ Received</span>
                  </label>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '6px' }}>
                  <div className="pt-form-group">
                    <label className="pt-form-label">Pursis Date</label>
                    <input
                      type="text"
                      placeholder="DD-MM-YYYY"
                      value={milestoneFormData.pursis_for_writ_date || ''}
                      onChange={(e) =>
                        setMilestoneFormData({ ...milestoneFormData, pursis_for_writ_date: e.target.value })
                      }
                      className="pt-form-input"
                    />
                  </div>
                  <div className="pt-form-group">
                    <label className="pt-form-label">Writ Received Date</label>
                    <input
                      type="text"
                      placeholder="DD-MM-YYYY"
                      value={milestoneFormData.writ_received_date || ''}
                      onChange={(e) =>
                        setMilestoneFormData({ ...milestoneFormData, writ_received_date: e.target.value })
                      }
                      className="pt-form-input"
                    />
                  </div>
                </div>
              </div>

              {/* Step 4: Police Bhatta Paid */}
              <div className="pt-milestone-step-card">
                <div className="pt-step-header">
                  <div>
                    <span className="pt-step-num">4</span>
                    <span>Police Bhatta Paid</span>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '12px' }}>
                    <input
                      type="checkbox"
                      checked={!!milestoneFormData.police_bhatta_paid}
                      onChange={(e) =>
                        setMilestoneFormData({ ...milestoneFormData, police_bhatta_paid: e.target.checked })
                      }
                      style={{ accentColor: '#DC2626' }}
                    />
                    <span>Bhatta Paid</span>
                  </label>
                </div>
                {milestoneFormData.police_bhatta_paid && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '6px' }}>
                    <div className="pt-form-group">
                      <label className="pt-form-label">Amount (₹)</label>
                      <input
                        type="number"
                        placeholder="e.g. 5000"
                        value={milestoneFormData.police_bhatta_amount || ''}
                        onChange={(e) =>
                          setMilestoneFormData({ ...milestoneFormData, police_bhatta_amount: parseFloat(e.target.value) || 0 })
                        }
                        className="pt-form-input"
                      />
                    </div>
                    <div className="pt-form-group">
                      <label className="pt-form-label">Paid Date</label>
                      <input
                        type="text"
                        placeholder="DD-MM-YYYY"
                        value={milestoneFormData.police_bhatta_date || ''}
                        onChange={(e) =>
                          setMilestoneFormData({ ...milestoneFormData, police_bhatta_date: e.target.value })
                        }
                        className="pt-form-input"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Step 5: Spot Panchnama & Possession */}
              <div className="pt-milestone-step-card">
                <div className="pt-step-header">
                  <div>
                    <span className="pt-step-num">5</span>
                    <span>Panchnama &amp; Possession</span>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '12px' }}>
                    <input
                      type="checkbox"
                      checked={!!milestoneFormData.panchnama_report}
                      onChange={(e) =>
                        setMilestoneFormData({ ...milestoneFormData, panchnama_report: e.target.checked })
                      }
                      style={{ accentColor: '#059669' }}
                    />
                    <span>Panchnama Executed</span>
                  </label>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '6px' }}>
                  <div className="pt-form-group">
                    <label className="pt-form-label">Possession Date</label>
                    <input
                      type="text"
                      placeholder="DD-MM-YYYY"
                      value={milestoneFormData.possession_date || ''}
                      onChange={(e) =>
                        setMilestoneFormData({ ...milestoneFormData, possession_date: e.target.value })
                      }
                      className="pt-form-input"
                    />
                  </div>
                  <div className="pt-form-group">
                    <label className="pt-form-label">Report Date</label>
                    <input
                      type="text"
                      placeholder="DD-MM-YYYY"
                      value={milestoneFormData.panchnama_report_date || ''}
                      onChange={(e) =>
                        setMilestoneFormData({ ...milestoneFormData, panchnama_report_date: e.target.value })
                      }
                      className="pt-form-input"
                    />
                  </div>
                </div>
              </div>

              {/* Case Settlement */}
              <div style={{ background: '#F5F3FF', border: '1px solid #DDD6FE', padding: '12px', borderRadius: '8px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 700, color: '#5B21B6', fontSize: '13px' }}>
                  <input
                    type="checkbox"
                    checked={!!milestoneFormData.is_case_settled}
                    onChange={(e) => setMilestoneFormData({ ...milestoneFormData, is_case_settled: e.target.checked })}
                    style={{ accentColor: '#7C3AED' }}
                  />
                  <span>Is Case Settled? (Compromise / OTS Recovery)</span>
                </label>
              </div>
            </div>

            <div className="pt-drawer-footer">
              <button
                type="button"
                onClick={() => setMilestoneDrawerCase(null)}
                className="pt-btn-secondary"
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveMilestones}
                className="pt-btn-primary"
                disabled={submitting}
              >
                {submitting ? 'Saving...' : 'Save Milestones'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. Delete Confirmation Modal */}
      {deleteCandidate && (
        <div className="pt-modal-overlay" onClick={() => setDeleteCandidate(null)}>
          <div className="pt-modal-card" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '24px', textAlign: 'center' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  background: '#FEE2E2',
                  color: '#DC2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 14px',
                }}
              >
                <Trash2 size={24} />
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: 800 }}>Delete Section 14 Case?</h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#64748B', lineHeight: '1.5' }}>
                Are you sure you want to delete case <strong>#{deleteCandidate.unique_code}</strong> (
                {deleteCandidate.borrower_name})? This action cannot be undone.
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '20px' }}>
                <button
                  type="button"
                  onClick={() => setDeleteCandidate(null)}
                  className="pt-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteCase}
                  className="pt-btn-primary"
                  style={{ background: '#DC2626' }}
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
