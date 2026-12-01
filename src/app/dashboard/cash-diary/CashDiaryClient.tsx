'use client'

import React, { useState, useEffect, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Wallet,
  PlusCircle,
  Download,
  Search,
  RotateCcw,
  Calendar,
  Users,
  CheckCircle2,
  DollarSign,
  FileText,
  Clock,
  Printer,
  ChevronLeft,
  ChevronRight,
  X,
  CreditCard,
  Building2,
  Tag,
  ArrowRight,
  TrendingUp,
  Receipt
} from 'lucide-react'
import { CashDiaryEntry, CashDiaryStats, CashPaymentMode } from '@/lib/cashDiaryStore'
import './CashDiary.css'

interface CashDiaryClientProps {
  initialRecords: CashDiaryEntry[]
  initialStats: CashDiaryStats
  totalCount: number
  totalPages: number
  currentPage: number
  pageSize: number
  totalAmountFiltered: number
  currentEmployeeName: string
  teamScope?: string | null
}

const TEAM_OPTIONS = [
  'Defenders',
  'Spartans',
  'Attorney in Action',
  'Management',
  'Scriptus',
  'Office & Admin',
  'External Vendor',
]

const CATEGORY_OPTIONS = [
  'Court Fees & Stamping',
  'Field Conveyance / Fuel',
  'Search Fee (Govt Sub-Registrar)',
  'Paper Notice & Publication',
  'Stationery, Xerox & Printing',
  'Client Hospitality & Refreshments',
  'Office Maintenance & Sundry',
  'Advocate Expense Advance',
  'Other Miscellaneous',
]

const ROLE_OPTIONS = [
  'Advocate',
  'Field Officer',
  'Office Boy / Runner',
  'Court Clerk',
  'Accountant',
  'Vendor',
  'Other',
]

const COMMON_PERSONS = [
  { name: 'Adv. Priyanka Nikam', team: 'Defenders', role: 'Advocate' },
  { name: 'Adv. Mansi Medhe', team: 'Defenders', role: 'Advocate' },
  { name: 'Adv. Nisha Tap', team: 'Spartans', role: 'Advocate' },
  { name: 'Adv. Ashwini Katole', team: 'Defenders', role: 'Advocate' },
  { name: 'Santosh Runner', team: 'Office & Admin', role: 'Office Boy / Runner' },
  { name: 'Balaji Xerox & Printers', team: 'External Vendor', role: 'Vendor' },
]

function numberToIndianWords(num: number): string {
  if (!num || isNaN(num)) return ''
  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen'
  ]
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

  const convertBelowThousand = (n: number): string => {
    let str = ''
    if (n >= 100) {
      str += ones[Math.floor(n / 100)] + ' Hundred '
      n %= 100
    }
    if (n >= 20) {
      str += tens[Math.floor(n / 10)] + ' '
      n %= 10
    }
    if (n > 0) {
      str += ones[n] + ' '
    }
    return str.trim()
  }

  let words = ''
  const absNum = Math.round(Math.abs(num))
  const crore = Math.floor(absNum / 10000000)
  let remainder = absNum % 10000000
  const lakh = Math.floor(remainder / 100000)
  remainder = remainder % 100000
  const thousand = Math.floor(remainder / 1000)
  remainder = remainder % 1000

  if (crore > 0) words += convertBelowThousand(crore) + ' Crore '
  if (lakh > 0) words += convertBelowThousand(lakh) + ' Lakh '
  if (thousand > 0) words += convertBelowThousand(thousand) + ' Thousand '
  if (remainder > 0) words += convertBelowThousand(remainder) + ' '

  const result = words.trim()
  return result ? `${result} Rupees Only` : ''
}

export default function CashDiaryClient({
  initialRecords,
  initialStats,
  totalCount: initTotalCount,
  totalPages: initTotalPages,
  currentPage: initPage,
  pageSize: initPageSize,
  totalAmountFiltered: initTotalAmount,
  currentEmployeeName,
  teamScope,
}: CashDiaryClientProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  // State
  const [records, setRecords] = useState<CashDiaryEntry[]>(initialRecords)
  const [stats, setStats] = useState<CashDiaryStats>(initialStats)
  const [totalCount, setTotalCount] = useState(initTotalCount)
  const [totalPages, setTotalPages] = useState(initTotalPages)
  const [page, setPage] = useState(initPage)
  const [totalAmount, setTotalAmount] = useState(initTotalAmount)

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTeam, setSelectedTeam] = useState(teamScope || '')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedMode, setSelectedMode] = useState('')
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'yesterday' | 'this_week' | 'this_month' | 'custom'>('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [viewingVoucher, setViewingVoucher] = useState<CashDiaryEntry | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Synchronize print class on document.body for single-slip printing
  useEffect(() => {
    if (viewingVoucher) {
      document.body.classList.add('cash-voucher-print-active')
    } else {
      document.body.classList.remove('cash-voucher-print-active')
    }
    return () => {
      document.body.classList.remove('cash-voucher-print-active')
    }
  }, [viewingVoucher])

  const handlePrintSlip = () => {
    if (typeof window !== 'undefined') {
      document.body.classList.add('cash-voucher-print-active')
      window.print()
    }
  }

  // New Form Fields
  const [amountInput, setAmountInput] = useState('')
  const [givenToName, setGivenToName] = useState('')
  const [givenToTeam, setGivenToTeam] = useState(teamScope || 'Defenders')
  const [givenToRole, setGivenToRole] = useState('Advocate')
  const [expenseCategory, setExpenseCategory] = useState('Court Fees & Stamping')
  const [paymentMode, setPaymentMode] = useState<CashPaymentMode>('Cash')
  const [linkedCaseCode, setLinkedCaseCode] = useState('')
  const [givenByName, setGivenByName] = useState(currentEmployeeName || 'BLS Admin')
  const [remarks, setRemarks] = useState('')
  const [receiptRef, setReceiptRef] = useState('')
  const [entryDate, setEntryDate] = useState(() => new Date().toISOString().split('T')[0])
  const [entryTime, setEntryTime] = useState(() => new Date().toTimeString().slice(0, 5))
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Fetch / Refresh Data with Current Filters
  async function refreshData(overrideParams: Partial<{
    p: number
    q: string
    t: string
    c: string
    m: string
    d: string
    s: string
    e: string
  }> = {}) {
    const p = overrideParams.p !== undefined ? overrideParams.p : page
    const q = overrideParams.q !== undefined ? overrideParams.q : searchQuery
    const t = overrideParams.t !== undefined ? overrideParams.t : selectedTeam
    const c = overrideParams.c !== undefined ? overrideParams.c : selectedCategory
    const m = overrideParams.m !== undefined ? overrideParams.m : selectedMode
    const d = overrideParams.d !== undefined ? overrideParams.d : dateFilter
    const s = overrideParams.s !== undefined ? overrideParams.s : startDate
    const e = overrideParams.e !== undefined ? overrideParams.e : endDate

    try {
      const url = `/api/cash-diary?page=${p}&pageSize=20&q=${encodeURIComponent(q)}&team=${encodeURIComponent(t)}&category=${encodeURIComponent(c)}&paymentMode=${encodeURIComponent(m)}&dateFilter=${d}&startDate=${s}&endDate=${e}`
      const res = await fetch(url)
      const data = await res.json()

      if (data.success) {
        setRecords(data.records)
        setTotalCount(data.totalCount)
        setTotalPages(data.totalPages)
        setPage(data.currentPage)
        setTotalAmount(data.totalAmountFiltered)
        if (data.stats) {
          setStats(data.stats)
        }
      }
    } catch (err) {
      console.error('Failed to refresh cash diary records:', err)
    }
  }

  function handleFilterChange(key: string, val: string) {
    if (key === 'team') setSelectedTeam(val)
    if (key === 'category') setSelectedCategory(val)
    if (key === 'mode') setSelectedMode(val)
    if (key === 'date') setDateFilter(val as 'all' | 'today' | 'yesterday' | 'this_week' | 'this_month' | 'custom')
    setPage(1)

    refreshData({
      p: 1,
      t: key === 'team' ? val : selectedTeam,
      c: key === 'category' ? val : selectedCategory,
      m: key === 'mode' ? val : selectedMode,
      d: key === 'date' ? val : dateFilter,
    })
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPage(1)
    refreshData({ p: 1, q: searchQuery })
  }

  function handleResetFilters() {
    setSearchQuery('')
    setSelectedTeam(teamScope || '')
    setSelectedCategory('')
    setSelectedMode('')
    setDateFilter('all')
    setStartDate('')
    setEndDate('')
    setPage(1)
    refreshData({ p: 1, q: '', t: teamScope || '', c: '', m: '', d: 'all', s: '', e: '' })
  }

  // Quick Amount helper
  function addAmount(val: number) {
    const current = parseInt(amountInput || '0', 10) || 0
    setAmountInput(String(current + val))
  }

  // Select quick person
  function selectQuickPerson(p: { name: string; team: string; role: string }) {
    setGivenToName(p.name)
    setGivenToTeam(p.team)
    setGivenToRole(p.role)
  }

  // Handle Form Submission
  async function handleCreateEntry(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)

    const numAmount = Number(amountInput)
    if (!numAmount || numAmount <= 0) {
      setFormError('Please enter a valid disbursement amount in ₹.')
      return
    }

    if (!givenToName.trim()) {
      setFormError('Please enter the name of the person taking the cash.')
      return
    }

    setSubmitting(true)

    try {
      const payload = {
        entry_date: entryDate,
        entry_time: entryTime,
        amount: numAmount,
        given_to_name: givenToName.trim(),
        given_to_team: givenToTeam,
        given_to_role: givenToRole,
        expense_category: expenseCategory,
        payment_mode: paymentMode,
        linked_case_code: linkedCaseCode.trim() || undefined,
        given_by_name: givenByName.trim() || currentEmployeeName,
        remarks: remarks.trim() || 'Disbursed against cash voucher',
        receipt_voucher_ref: receiptRef.trim() || undefined,
      }

      const res = await fetch('/api/cash-diary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const result = await res.json()

      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Failed to record cash entry.')
      }

      // Reset form
      setAmountInput('')
      setGivenToName('')
      setLinkedCaseCode('')
      setRemarks('')
      setReceiptRef('')
      setIsModalOpen(false)

      setToastMessage(result.message)
      setTimeout(() => setToastMessage(null), 5000)

      // Refresh list
      await refreshData({ p: 1 })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error submitting voucher'
      setFormError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  // Export CSV url
  const exportUrl = `/api/cash-diary/export?q=${encodeURIComponent(searchQuery)}&team=${encodeURIComponent(selectedTeam)}&category=${encodeURIComponent(selectedCategory)}&paymentMode=${encodeURIComponent(selectedMode)}&dateFilter=${dateFilter}&startDate=${startDate}&endDate=${endDate}`

  return (
    <div className={`cash-diary-root ${viewingVoucher ? 'has-active-voucher-slip' : ''}`}>
      {/* ------------------------------------------------------------
          1. Header Section
          ------------------------------------------------------------ */}
      <div className="cash-diary-header">
        <div>
          <div className="cash-diary-tag">
            <Wallet size={14} />
            <span>Accounts &amp; Expense Register</span>
          </div>
          <h1 className="cash-diary-title">Daily Cash Diary</h1>
          <p className="cash-diary-desc">
            Complete daily cash disbursement log. Record money given, receiver name, team affiliation, purpose category, and voucher references.
          </p>
        </div>

        <div className="cash-header-actions">
          <a
            href={exportUrl}
            className="btn-cash-secondary"
            title="Download CSV / Excel ledger"
          >
            <Download size={15} />
            <span>Export CSV</span>
          </a>

          <button
            type="button"
            className="btn-cash-primary"
            onClick={() => setIsModalOpen(true)}
            id="open-cash-modal-btn"
          >
            <PlusCircle size={16} />
            <span>+ Add Cash Entry</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="cash-toast-banner" role="status">
          <CheckCircle2 size={18} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ------------------------------------------------------------
          2. KPI Cards
          ------------------------------------------------------------ */}
      <div className="cash-kpi-grid">
        {/* Card 1: Today Disbursed */}
        <div className="cash-kpi-card green">
          <div className="cash-kpi-top">
            <span className="cash-kpi-label">Disbursed Today</span>
            <div className="cash-kpi-icon">
              <Calendar size={18} />
            </div>
          </div>
          <div className="cash-kpi-amount">₹{stats.todayTotal.toLocaleString('en-IN')}</div>
          <div className="cash-kpi-meta">
            <span className="cash-kpi-badge positive">
              <CheckCircle2 size={11} />
              <span>{stats.todayCount} Vouchers</span>
            </span>
            <span>recorded today</span>
          </div>
        </div>

        {/* Card 2: This Month */}
        <div className="cash-kpi-card blue">
          <div className="cash-kpi-top">
            <span className="cash-kpi-label">This Month Disbursed</span>
            <div className="cash-kpi-icon">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="cash-kpi-amount">₹{stats.monthTotal.toLocaleString('en-IN')}</div>
          <div className="cash-kpi-meta">
            <span style={{ fontWeight: 700, color: '#1E40AF' }}>{stats.monthCount} entries</span>
            <span>in current calendar month</span>
          </div>
        </div>

        {/* Card 3: All Time Total */}
        <div className="cash-kpi-card amber">
          <div className="cash-kpi-top">
            <span className="cash-kpi-label">Total Cash Disbursed</span>
            <div className="cash-kpi-icon">
              <Wallet size={18} />
            </div>
          </div>
          <div className="cash-kpi-amount">₹{stats.allTimeTotal.toLocaleString('en-IN')}</div>
          <div className="cash-kpi-meta">
            <span>{stats.allTimeCount} lifetime vouchers logged</span>
          </div>
        </div>

        {/* Card 4: Top Category */}
        <div className="cash-kpi-card purple">
          <div className="cash-kpi-top">
            <span className="cash-kpi-label">Top Expense Purpose</span>
            <div className="cash-kpi-icon">
              <Tag size={18} />
            </div>
          </div>
          <div className="cash-kpi-amount" style={{ fontSize: '18px', lineHeight: 1.2 }}>
            {stats.categoryBreakdown[0]?.category || 'Court Fees & Stamping'}
          </div>
          <div className="cash-kpi-meta">
            <span>
              ₹{(stats.categoryBreakdown[0]?.totalAmount || 0).toLocaleString('en-IN')} ({stats.categoryBreakdown[0]?.percentage || 0}%)
            </span>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------
          3. Team Disbursement Breakdown
          ------------------------------------------------------------ */}
      <div className="cash-team-bar-card">
        <div className="cash-team-bar-header">
          <div className="cash-team-bar-title">
            <Users size={16} />
            <span>Team-Wise Cash Distribution (Click to Filter)</span>
          </div>
          <span style={{ fontSize: '12px', color: '#64748B' }}>
            Current Filter Total: <strong>₹{totalAmount.toLocaleString('en-IN')}</strong> ({totalCount} vouchers)
          </span>
        </div>

        <div className="team-chips-row">
          <button
            type="button"
            className={`team-chip-stat ${!selectedTeam ? 'active' : ''}`}
            onClick={() => handleFilterChange('team', '')}
          >
            <span className="team-chip-name">All Teams</span>
            <span className="team-chip-val">₹{stats.allTimeTotal.toLocaleString('en-IN')}</span>
          </button>

          {stats.teamBreakdown.map((item) => {
            const isActive = selectedTeam.toLowerCase() === item.team.toLowerCase()
            const dotColor =
              item.team === 'Defenders' ? '#2563EB' :
              item.team === 'Spartans' ? '#7C3AED' :
              item.team === 'Attorney in Action' ? '#D97706' :
              item.team === 'Management' ? '#059669' :
              item.team === 'Scriptus' ? '#DB2777' : '#64748B'

            return (
              <button
                key={item.team}
                type="button"
                className={`team-chip-stat ${isActive ? 'active' : ''}`}
                onClick={() => handleFilterChange('team', isActive ? '' : item.team)}
              >
                <span className="team-color-dot" style={{ backgroundColor: dotColor }} />
                <span className="team-chip-name">{item.team}</span>
                <span className="team-chip-val">₹{item.totalAmount.toLocaleString('en-IN')}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* ------------------------------------------------------------
          4. Search & Filter Controls
          ------------------------------------------------------------ */}
      <div className="cash-controls-card">
        <form onSubmit={handleSearchSubmit} className="cash-search-row">
          <div className="cash-search-input-group">
            <Search size={15} className="cash-search-icon" />
            <input
              type="text"
              className="cash-search-input"
              placeholder="Search by Person taking money, Voucher #, Remarks, Case code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="cash-filter-dropdowns">
            {/* Team Filter */}
            <select
              className="cash-select"
              value={selectedTeam}
              onChange={(e) => handleFilterChange('team', e.target.value)}
            >
              <option value="">All Teams (7)</option>
              {TEAM_OPTIONS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>

            {/* Category Filter */}
            <select
              className="cash-select"
              value={selectedCategory}
              onChange={(e) => handleFilterChange('category', e.target.value)}
            >
              <option value="">All Expense Categories</option>
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            {/* Payment Mode */}
            <select
              className="cash-select"
              value={selectedMode}
              onChange={(e) => handleFilterChange('mode', e.target.value)}
            >
              <option value="">All Payment Modes</option>
              <option value="Cash">Cash</option>
              <option value="UPI / Online">UPI / Online</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cheque">Cheque</option>
            </select>

            <button type="submit" className="btn-cash-primary" style={{ padding: '8px 14px', fontSize: '13px' }}>
              <Search size={14} />
              <span>Search</span>
            </button>

            {(searchQuery || selectedTeam || selectedCategory || selectedMode || dateFilter !== 'all') && (
              <button
                type="button"
                className="btn-cash-secondary"
                onClick={handleResetFilters}
                style={{ padding: '8px 12px', fontSize: '13px' }}
              >
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </form>

        {/* Date Scope Pills */}
        <div className="date-pills-row">
          <span className="date-pill-label">Time Scope:</span>
          {(['all', 'today', 'yesterday', 'this_week', 'this_month'] as const).map((d) => (
            <button
              key={d}
              type="button"
              className={`date-pill-btn ${dateFilter === d ? 'active' : ''}`}
              onClick={() => handleFilterChange('date', d)}
            >
              {d === 'all' && 'All Dates'}
              {d === 'today' && 'Today Only'}
              {d === 'yesterday' && 'Yesterday'}
              {d === 'this_week' && 'Past 7 Days'}
              {d === 'this_month' && 'This Month'}
            </button>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------------
          5. Ledger Table
          ------------------------------------------------------------ */}
      <div className="cash-table-card">
        <div className="cash-table-header-bar">
          <div className="cash-table-counter">
            Showing <strong>{records.length}</strong> of <strong>{totalCount}</strong> vouchers | Filtered Total: <strong>₹{totalAmount.toLocaleString('en-IN')}</strong>
          </div>
          <div style={{ fontSize: '12px', color: '#64748B' }}>
            Page {page} of {totalPages || 1}
          </div>
        </div>

        <div className="cash-table-wrapper">
          <table className="cash-table">
            <thead>
              <tr>
                <th style={{ width: '130px' }}>Voucher No</th>
                <th style={{ width: '110px' }}>Date &amp; Time</th>
                <th>Person Taking Money (Given To)</th>
                <th>Team</th>
                <th>Expense Purpose</th>
                <th className="num">Amount (₹)</th>
                <th>Mode</th>
                <th>Authorizer</th>
                <th>Remarks / Case</th>
                <th style={{ textAlign: 'center', width: '80px' }}>Slip</th>
              </tr>
            </thead>
            <tbody>
              {records.length > 0 ? (
                records.map((r) => {
                  const teamLower = r.given_to_team.toLowerCase()
                  const teamClass =
                    teamLower.includes('defenders') ? 'defenders' :
                    teamLower.includes('spartan') ? 'spartans' :
                    teamLower.includes('attorney') ? 'attorney' :
                    teamLower.includes('management') ? 'management' :
                    teamLower.includes('scriptus') ? 'scriptus' :
                    teamLower.includes('vendor') ? 'external' : 'admin'

                  const modeClass =
                    r.payment_mode === 'Cash' ? 'cash' :
                    r.payment_mode.includes('UPI') ? 'upi' :
                    r.payment_mode.includes('Transfer') ? 'transfer' : 'cheque'

                  const initials = r.given_to_name
                    .replace(/Adv\.\s*/i, '')
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()

                  return (
                    <tr key={r.id}>
                      <td>
                        <span className="voucher-badge">{r.voucher_no}</span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: '#0F172A' }}>
                          {new Date(r.entry_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{r.entry_time}</div>
                      </td>
                      <td>
                        <div className="person-cell">
                          <span className="person-avatar">{initials}</span>
                          <div>
                            <div className="person-name">{r.given_to_name}</div>
                            {r.given_to_role && <div className="person-role">{r.given_to_role}</div>}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`team-badge ${teamClass}`}>
                          {r.given_to_team}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: '#1E293B' }}>{r.expense_category}</div>
                        {r.receipt_voucher_ref && (
                          <div style={{ fontSize: '11px', color: '#64748B', fontFamily: 'monospace' }}>
                            Ref: {r.receipt_voucher_ref}
                          </div>
                        )}
                      </td>
                      <td className="num">
                        <span className="amount-cell">₹{r.amount.toLocaleString('en-IN')}</span>
                      </td>
                      <td>
                        <span className={`mode-badge ${modeClass}`}>
                          {r.payment_mode}
                        </span>
                      </td>
                      <td style={{ fontSize: '12px', color: '#475569' }}>
                        {r.given_by_name}
                      </td>
                      <td>
                        <div style={{ maxWidth: '280px', lineHeight: 1.35 }}>{r.remarks}</div>
                        {r.linked_case_code && (
                          <span style={{ fontSize: '11px', background: '#EFF6FF', color: '#1E40AF', padding: '1px 6px', borderRadius: '4px', display: 'inline-block', marginTop: '3px' }}>
                            Case: {r.linked_case_code}
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => setViewingVoucher(r)}
                          className="btn-cash-secondary"
                          style={{ padding: '4px 8px', fontSize: '11.5px', borderRadius: '6px' }}
                          title="View and print cash voucher slip"
                        >
                          <Receipt size={13} />
                          <span>Slip</span>
                        </button>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', padding: '48px 20px', color: '#64748B' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                      <Wallet size={32} style={{ color: '#94A3B8' }} />
                      <strong style={{ color: '#334155' }}>No cash diary entries found</strong>
                      <span style={{ fontSize: '12.5px' }}>
                        No records match the active search or filters. Click &quot;+ Add Cash Entry&quot; above to log a new cash disbursement.
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer & Pagination */}
        <div style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #E2E8F0', background: '#FAFAFA' }}>
          <span style={{ fontSize: '12.5px', color: '#64748B' }}>
            Total {totalCount} vouchers logged in CRM
          </span>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              type="button"
              className="btn-cash-secondary"
              disabled={page <= 1}
              onClick={() => {
                const nextP = page - 1
                setPage(nextP)
                refreshData({ p: nextP })
              }}
              style={{ padding: '6px 12px', fontSize: '12.5px' }}
            >
              <ChevronLeft size={14} />
              <span>Previous</span>
            </button>
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>
              Page {page} of {totalPages || 1}
            </span>
            <button
              type="button"
              className="btn-cash-secondary"
              disabled={page >= totalPages}
              onClick={() => {
                const nextP = page + 1
                setPage(nextP)
                refreshData({ p: nextP })
              }}
              style={{ padding: '6px 12px', fontSize: '12.5px' }}
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------
          6. Modal Drawer: "+ Add Cash Entry"
          ------------------------------------------------------------ */}
      {isModalOpen && (
        <div className="cash-modal-overlay" role="dialog" aria-modal="true">
          <div className="cash-modal-card">
            <div className="cash-modal-header">
              <div className="cash-modal-title">
                <Wallet size={20} style={{ color: '#059669' }} />
                <span>New Daily Cash Voucher</span>
              </div>
              <button
                type="button"
                className="cash-modal-close-btn"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateEntry}>
              <div className="cash-modal-body">
                {formError && (
                  <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#B91C1C', padding: '10px 14px', borderRadius: '8px', fontSize: '13px' }}>
                    {formError}
                  </div>
                )}

                {/* Amount Section */}
                <div className="cash-form-group">
                  <label className="cash-form-label">
                    <span>Disbursement Amount (₹)</span>
                    <span className="req">*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: '#047857', fontSize: '18px' }}>
                      ₹
                    </span>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      required
                      placeholder="e.g. 1500"
                      className="cash-form-input"
                      style={{ paddingLeft: '32px', fontSize: '18px', fontWeight: 800, color: '#047857' }}
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      autoFocus
                    />
                  </div>
                  {/* Quick Add Chips */}
                  <div className="quick-amount-chips">
                    <span style={{ fontSize: '11px', color: '#64748B', alignSelf: 'center' }}>Quick Add:</span>
                    {[100, 200, 500, 1000, 2000, 5000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        className="quick-amt-btn"
                        onClick={() => addAmount(amt)}
                      >
                        +₹{amt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Receiver & Team (Grid) */}
                <div className="form-grid-2">
                  <div className="cash-form-group">
                    <label className="cash-form-label">
                      <span>Person Taking Money (Given To)</span>
                      <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Adv. Priyanka Nikam"
                      className="cash-form-input"
                      value={givenToName}
                      onChange={(e) => setGivenToName(e.target.value)}
                    />
                  </div>

                  <div className="cash-form-group">
                    <label className="cash-form-label">
                      <span>He / She Is From Which Team</span>
                      <span className="req">*</span>
                    </label>
                    <select
                      className="cash-form-select"
                      value={givenToTeam}
                      onChange={(e) => setGivenToTeam(e.target.value)}
                      required
                    >
                      {TEAM_OPTIONS.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Quick Person selector suggestions */}
                <div style={{ background: '#F8FAFC', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', marginBottom: '6px' }}>
                    Quick Select Frequent Advocates &amp; Staff:
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {COMMON_PERSONS.map((cp) => (
                      <button
                        key={cp.name}
                        type="button"
                        onClick={() => selectQuickPerson(cp)}
                        style={{
                          background: '#FFFFFF',
                          border: '1px solid #CBD5E1',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '11.5px',
                          cursor: 'pointer',
                          fontWeight: 500,
                          color: '#334155'
                        }}
                      >
                        {cp.name} ({cp.team})
                      </button>
                    ))}
                  </div>
                </div>

                {/* Role & Expense Purpose (Grid) */}
                <div className="form-grid-2">
                  <div className="cash-form-group">
                    <label className="cash-form-label">
                      <span>Role / Designation</span>
                    </label>
                    <select
                      className="cash-form-select"
                      value={givenToRole}
                      onChange={(e) => setGivenToRole(e.target.value)}
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>

                  <div className="cash-form-group">
                    <label className="cash-form-label">
                      <span>Expense Purpose / Category</span>
                      <span className="req">*</span>
                    </label>
                    <select
                      className="cash-form-select"
                      value={expenseCategory}
                      onChange={(e) => setExpenseCategory(e.target.value)}
                      required
                    >
                      {CATEGORY_OPTIONS.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Payment Mode & Linked Case Code (Grid) */}
                <div className="form-grid-2">
                  <div className="cash-form-group">
                    <label className="cash-form-label">
                      <span>Payment Mode</span>
                    </label>
                    <select
                      className="cash-form-select"
                      value={paymentMode}
                      onChange={(e) => setPaymentMode(e.target.value as CashPaymentMode)}
                    >
                      <option value="Cash">Cash (Physical Cash Desk)</option>
                      <option value="UPI / Online">UPI / GPay / PhonePe</option>
                      <option value="Bank Transfer">Bank Transfer (NEFT/IMPS)</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </div>

                  <div className="cash-form-group">
                    <label className="cash-form-label">
                      <span>Linked Case Code (Optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 2026/BLS/1042"
                      className="cash-form-input"
                      value={linkedCaseCode}
                      onChange={(e) => setLinkedCaseCode(e.target.value)}
                    />
                  </div>
                </div>

                {/* Date & Time (Grid) */}
                <div className="form-grid-2">
                  <div className="cash-form-group">
                    <label className="cash-form-label">
                      <span>Disbursement Date</span>
                    </label>
                    <input
                      type="date"
                      className="cash-form-input"
                      value={entryDate}
                      onChange={(e) => setEntryDate(e.target.value)}
                    />
                  </div>

                  <div className="cash-form-group">
                    <label className="cash-form-label">
                      <span>Disbursement Time</span>
                    </label>
                    <input
                      type="time"
                      className="cash-form-input"
                      value={entryTime}
                      onChange={(e) => setEntryTime(e.target.value)}
                    />
                  </div>
                </div>

                {/* Authorizer & Receipt Bill Ref */}
                <div className="form-grid-2">
                  <div className="cash-form-group">
                    <label className="cash-form-label">
                      <span>Given By / Authorizer</span>
                    </label>
                    <input
                      type="text"
                      className="cash-form-input"
                      value={givenByName}
                      onChange={(e) => setGivenByName(e.target.value)}
                      placeholder="e.g. BLS Admin"
                    />
                  </div>

                  <div className="cash-form-group">
                    <label className="cash-form-label">
                      <span>Bill / Receipt / UTR Ref</span>
                    </label>
                    <input
                      type="text"
                      className="cash-form-input"
                      value={receiptRef}
                      onChange={(e) => setReceiptRef(e.target.value)}
                      placeholder="e.g. SRO-7721, BILL-102"
                    />
                  </div>
                </div>

                {/* Remarks */}
                <div className="cash-form-group">
                  <label className="cash-form-label">
                    <span>Remarks / Reason for Money</span>
                    <span className="req">*</span>
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Specific reason e.g. Sub-Registrar 30-year index search fee receipt, travel conveyance to court..."
                    className="cash-form-textarea"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </div>
              </div>

              <div className="cash-modal-footer">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setIsModalOpen(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-modal-submit"
                  disabled={submitting}
                  id="submit-cash-entry-btn"
                >
                  {submitting ? (
                    <span>Registering...</span>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      <span>Authorize &amp; Save Cash Entry</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------
          7. Printable Voucher Slip Modal
          ------------------------------------------------------------ */}
      {viewingVoucher && (
        <div className="cash-modal-overlay cash-voucher-modal-overlay" role="dialog" aria-modal="true">
          <div className="cash-modal-card cash-voucher-modal-card" id="printable-cash-voucher">
            {/* Header */}
            <div className="cash-modal-header cash-voucher-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <img
                    src="/images/bls-law-firm-logo.png"
                    alt="BLS Law Firm — Bhokarikar Legal Services LLP"
                    className="voucher-header-logo"
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="voucher-slip-title-box">
                    <span className="voucher-slip-title">Cash Disbursement Voucher</span>
                    <span className="voucher-slip-subtitle">Official Payment Slip</span>
                  </div>
                  <span className="voucher-print-tag">ORIGINAL</span>
                  <button
                    type="button"
                    onClick={() => setViewingVoucher(null)}
                    className="cash-voucher-close-btn cash-voucher-no-print"
                    aria-label="Close"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
            </div>

            {/* Slip Body */}
            <div className="cash-voucher-modal-body">
              {/* Top metadata strip: Voucher No, Mode, Date & Time */}
              <div className="cash-voucher-meta-row">
                <div>
                  <div className="cash-voucher-meta-label">Voucher No.</div>
                  <div className="cash-voucher-number-badge">
                    {viewingVoucher.voucher_no}
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div className="cash-voucher-meta-label">Payment Mode</div>
                  <div className="cash-voucher-mode-badge">
                    {viewingVoucher.payment_mode}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="cash-voucher-meta-label">Date &amp; Time</div>
                  <div className="cash-voucher-date-val">
                    {viewingVoucher.entry_date} • {viewingVoucher.entry_time}
                  </div>
                </div>
              </div>

              {/* Amount Box */}
              <div className="cash-voucher-amount-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                      Disbursed Amount
                    </span>
                    <div style={{ fontSize: '11px', color: '#047857', marginTop: '2px', fontStyle: 'italic', fontWeight: 600 }}>
                      {numberToIndianWords(viewingVoucher.amount)}
                    </div>
                  </div>
                  <div className="cash-voucher-amount-figure">
                    ₹{viewingVoucher.amount.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Key Details Grid */}
              <div className="cash-voucher-details-grid">
                <div className="cash-voucher-field">
                  <span className="cash-voucher-field-label">Paid To / Payee:</span>
                  <span className="cash-voucher-field-value">
                    <strong>{viewingVoucher.given_to_name}</strong>{' '}
                    <span style={{ color: '#64748B', fontWeight: 500 }}>({viewingVoucher.given_to_role || 'Staff'})</span>
                  </span>
                </div>

                <div className="cash-voucher-field">
                  <span className="cash-voucher-field-label">Department / Team:</span>
                  <span className="cash-voucher-field-value">
                    <strong style={{ color: '#1E40AF' }}>{viewingVoucher.given_to_team}</strong>
                  </span>
                </div>

                <div className="cash-voucher-field">
                  <span className="cash-voucher-field-label">Expense Category:</span>
                  <span className="cash-voucher-field-value">
                    <strong>{viewingVoucher.expense_category}</strong>
                  </span>
                </div>

                <div className="cash-voucher-field">
                  <span className="cash-voucher-field-label">Authorized / Given By:</span>
                  <span className="cash-voucher-field-value">
                    <strong>{viewingVoucher.given_by_name || 'Accounts Admin'}</strong>
                  </span>
                </div>

                {viewingVoucher.linked_case_code && (
                  <div className="cash-voucher-field">
                    <span className="cash-voucher-field-label">Linked Case Code:</span>
                    <span className="cash-voucher-field-value">
                      <strong style={{ color: '#B45309' }}>{viewingVoucher.linked_case_code}</strong>
                    </span>
                  </div>
                )}

                {viewingVoucher.receipt_voucher_ref && (
                  <div className="cash-voucher-field">
                    <span className="cash-voucher-field-label">Bill / Receipt Ref:</span>
                    <span className="cash-voucher-field-value" style={{ fontFamily: 'var(--font-mono, monospace)' }}>
                      {viewingVoucher.receipt_voucher_ref}
                    </span>
                  </div>
                )}
              </div>

              {/* Particulars Box */}
              <div className="cash-voucher-particulars-box">
                <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Particulars / Reason for Disbursement:
                </div>
                <div style={{ color: '#1E293B', marginTop: '3px', fontSize: '12.5px', lineHeight: 1.45 }}>
                  {viewingVoucher.remarks || 'Cash disbursed towards authorized legal / office expenditure.'}
                </div>
              </div>

              {/* Signature Section: 3 columns */}
              <div className="cash-voucher-sig-box">
                <div className="cash-voucher-sig-col">
                  <div className="cash-voucher-sig-line">
                    <span className="cash-voucher-sig-title">Receiver&apos;s Signature</span>
                    <span className="cash-voucher-sig-sub">{viewingVoucher.given_to_name}</span>
                  </div>
                </div>

                <div className="cash-voucher-sig-col">
                  <div className="cash-voucher-sig-line">
                    <span className="cash-voucher-sig-title">Verified / Cashier</span>
                    <span className="cash-voucher-sig-sub">BLS Accounts Desk</span>
                  </div>
                </div>

                <div className="cash-voucher-sig-col">
                  <div className="cash-voucher-sig-line">
                    <span className="cash-voucher-sig-title">Authorizer Signature</span>
                    <span className="cash-voucher-sig-sub">{viewingVoucher.given_by_name || 'Managing Partner'}</span>
                  </div>
                </div>
              </div>

              {/* Watermark Row */}
              <div className="cash-voucher-watermark-row">
                <span>Official System Voucher • BLS Legal CRM</span>
                <span>Verified Financial Record</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="cash-modal-footer cash-voucher-modal-footer cash-voucher-no-print">
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setViewingVoucher(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn-modal-submit"
                onClick={handlePrintSlip}
              >
                <Printer size={15} />
                <span>Print Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
