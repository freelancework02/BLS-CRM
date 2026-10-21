'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  Landmark,
  Plus,
  Search,
  Download,
  Edit2,
  Trash2,
  Power,
  X,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Phone,
  Mail,
  Clock,
  Banknote,
  FileSpreadsheet,
  ArrowRight
} from 'lucide-react'
import { BankRecord, BankStats } from '@/lib/masterTypes'
import '@/components/MasterManagement.css'

interface BankManagementClientProps {
  initialBanks: BankRecord[]
  initialTotal: number
  initialPage: number
  initialPageSize: number
  initialTotalPages: number
  initialStats: BankStats
}

const BANK_CATEGORY_OPTIONS = [
  'NBFC / Housing Finance',
  'Public Sector Bank',
  'Private Sector Bank',
  'Small Finance Bank',
  'Cooperative Bank',
  'Financial Institution'
]

export default function BankManagementClient({
  initialBanks,
  initialTotal,
  initialPage,
  initialPageSize,
  initialTotalPages,
  initialStats,
}: BankManagementClientProps) {
  const [banks, setBanks] = useState<BankRecord[]>(initialBanks)
  const [total, setTotal] = useState(initialTotal)
  const [page, setPage] = useState(initialPage)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [totalPages, setTotalPages] = useState(initialTotalPages)
  const [stats, setStats] = useState<BankStats>(initialStats)

  // Filters
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [loading, setLoading] = useState(false)

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingBank, setEditingBank] = useState<BankRecord | null>(null)
  const [deleteCandidate, setDeleteCandidate] = useState<BankRecord | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    short_code: '',
    category: BANK_CATEGORY_OPTIONS[0],
    nodal_officer: '',
    email: '',
    phone: '',
    base_fee: 1200,
    target_tat_hours: 48,
    address: '',
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
  })

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  // Fetch banks from API
  const fetchBanks = async (p = page, q = search, st = statusFilter, cat = categoryFilter) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', String(p))
      params.set('pageSize', String(pageSize))
      if (q) params.set('q', q)
      if (st && st !== 'all') params.set('status', st)
      if (cat && cat !== 'all') params.set('category', cat)

      const res = await fetch(`/api/banks?${params.toString()}`)
      const json = await res.json()
      if (json.success) {
        setBanks(json.banks)
        setTotal(json.total)
        setPage(json.page)
        setTotalPages(json.totalPages)
        if (json.stats) setStats(json.stats)
      }
    } catch {
      showToast('Error loading banks', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleSearchChange = (val: string) => {
    setSearch(val)
    setPage(1)
    fetchBanks(1, val, statusFilter, categoryFilter)
  }

  const handleStatusFilterChange = (val: string) => {
    setStatusFilter(val)
    setPage(1)
    fetchBanks(1, search, val, categoryFilter)
  }

  const handleCategoryFilterChange = (val: string) => {
    setCategoryFilter(val)
    setPage(1)
    fetchBanks(1, search, statusFilter, val)
  }

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return
    setPage(newPage)
    fetchBanks(newPage, search, statusFilter, categoryFilter)
  }

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingBank(null)
    setFormData({
      name: '',
      short_code: '',
      category: BANK_CATEGORY_OPTIONS[0],
      nodal_officer: '',
      email: '',
      phone: '',
      base_fee: 1200,
      target_tat_hours: 48,
      address: '',
      status: 'ACTIVE',
    })
    setIsModalOpen(true)
  }

  // Open Edit Modal
  const handleOpenEdit = (bank: BankRecord) => {
    setEditingBank(bank)
    setFormData({
      name: bank.name,
      short_code: bank.short_code,
      category: bank.category,
      nodal_officer: bank.nodal_officer || '',
      email: bank.email || '',
      phone: bank.phone || '',
      base_fee: bank.base_fee || 1200,
      target_tat_hours: bank.target_tat_hours || 48,
      address: bank.address || '',
      status: bank.status,
    })
    setIsModalOpen(true)
  }

  // Form Submit (Create or Update)
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim() || !formData.short_code.trim()) {
      showToast('Bank Name and Short Code are required', 'error')
      return
    }

    setSubmitting(true)
    try {
      if (editingBank) {
        // Update
        const res = await fetch(`/api/banks/${editingBank.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        const json = await res.json()
        if (json.success && json.bank) {
          setBanks((prev) =>
            prev.map((b) => (b.id === editingBank.id ? json.bank : b))
          )
          showToast(`Bank "${json.bank.name}" updated successfully!`)
          setIsModalOpen(false)
        } else {
          showToast(json.error || 'Failed to update bank', 'error')
        }
      } else {
        // Create
        const res = await fetch('/api/banks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        const json = await res.json()
        if (json.success && json.bank) {
          setBanks((prev) => [json.bank, ...prev])
          setTotal((prev) => prev + 1)
          setStats((prev) => ({
            ...prev,
            total: prev.total + 1,
            active: prev.active + (json.bank.status === 'ACTIVE' ? 1 : 0),
          }))
          showToast(`Bank "${json.bank.name}" added to master!`)
          setIsModalOpen(false)
        } else {
          showToast(json.error || 'Failed to add bank', 'error')
        }
      }
    } catch {
      showToast('Network error while saving bank', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Toggle Bank Status
  const handleToggleStatus = async (bank: BankRecord) => {
    try {
      const res = await fetch(`/api/banks/${bank.id}`, { method: 'PATCH' })
      const json = await res.json()
      if (json.success && json.bank) {
        setBanks((prev) =>
          prev.map((b) => (b.id === bank.id ? json.bank : b))
        )
        const isNowActive = json.bank.status === 'ACTIVE'
        setStats((prev) => ({
          ...prev,
          active: prev.active + (isNowActive ? 1 : -1),
          inactive: prev.inactive + (isNowActive ? -1 : 1),
        }))
        showToast(`Status changed to ${json.bank.status}`)
      } else {
        showToast(json.error || 'Failed to toggle status', 'error')
      }
    } catch {
      showToast('Error toggling bank status', 'error')
    }
  }

  // Delete Bank
  const handleConfirmDelete = async () => {
    if (!deleteCandidate) return
    setSubmitting(true)
    try {
      const res = await fetch(`/api/banks/${deleteCandidate.id}`, { method: 'DELETE' })
      const json = await res.json()
      if (json.success) {
        setBanks((prev) => prev.filter((b) => b.id !== deleteCandidate.id))
        setTotal((prev) => Math.max(0, prev - 1))
        setStats((prev) => ({
          ...prev,
          total: Math.max(0, prev.total - 1),
          active: prev.active - (deleteCandidate.status === 'ACTIVE' ? 1 : 0),
        }))
        showToast(`Bank "${deleteCandidate.name}" removed`)
        setDeleteCandidate(null)
      } else {
        showToast(json.error || 'Cannot delete bank', 'error')
      }
    } catch {
      showToast('Error deleting bank', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['#', 'Bank Name', 'Code', 'Category', 'Nodal Officer', 'Email', 'Phone', 'Base Fee (INR)', 'Target TAT (Hours)', 'Cases Handled', 'Total Billed (INR)', 'Status']
    const rows = banks.map((b, idx) => [
      (page - 1) * pageSize + idx + 1,
      `"${b.name.replace(/"/g, '""')}"`,
      `"${b.short_code}"`,
      `"${b.category}"`,
      `"${b.nodal_officer || ''}"`,
      `"${b.email || ''}"`,
      `"${b.phone || ''}"`,
      b.base_fee,
      b.target_tat_hours,
      b.case_count,
      b.total_billed,
      b.status,
    ])
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `BLS_Bank_Directory_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Get Category Class
  const getCategoryClass = (category: string) => {
    const cat = category.toLowerCase()
    if (cat.includes('housing') || cat.includes('nbfc')) return 'nbfc'
    if (cat.includes('public')) return 'public'
    if (cat.includes('private')) return 'private'
    if (cat.includes('small finance')) return 'sfb'
    return 'other'
  }

  return (
    <div className="master-page-container">
      {/* Toast Notification */}
      {toast && (
        <div className={`master-toast ${toast.type}`}>
          {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* 1. Header Bar */}
      <div className="master-header">
        <div>
          <div className="master-header-tag">
            <Sparkles size={12} />
            <span>Administration &amp; Masters</span>
          </div>
          <h1 className="master-title">
            <Landmark size={26} className="text-navy" />
            <span>Bank &amp; Institution Master</span>
          </h1>
          <p className="master-subtitle">
            Directory of empanelled banks, financial institutions, nodal officer contacts, standard fee structures, and SLA targets.
          </p>
        </div>

        <div className="master-header-actions">
          <Link href="/dashboard/bank-reports" className="btn-master-secondary">
            <FileSpreadsheet size={15} />
            <span>Collection Reports</span>
          </Link>

          <button type="button" onClick={handleExportCSV} className="btn-master-secondary">
            <Download size={15} />
            <span>Export CSV</span>
          </button>

          <button type="button" onClick={handleOpenCreate} className="btn-master-primary" id="btn-add-bank">
            <Plus size={16} />
            <span>Add Bank</span>
          </button>
        </div>
      </div>

      {/* 2. KPI Summary Grid */}
      <div className="master-kpi-grid">
        <div className="master-kpi-card">
          <div className="master-kpi-icon blue">
            <Landmark size={22} />
          </div>
          <div>
            <div className="master-kpi-label">Empanelled Banks</div>
            <div className="master-kpi-value">{stats.total}</div>
            <div className="master-kpi-sub">Total financial partners</div>
          </div>
        </div>

        <div className="master-kpi-card">
          <div className="master-kpi-icon emerald">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="master-kpi-label">Active Institutions</div>
            <div className="master-kpi-value">{stats.active}</div>
            <div className="master-kpi-sub">{stats.inactive} inactive / paused</div>
          </div>
        </div>

        <div className="master-kpi-card">
          <div className="master-kpi-icon purple">
            <Banknote size={22} />
          </div>
          <div>
            <div className="master-kpi-label">Total Volume Billed</div>
            <div className="master-kpi-value">₹{(stats.totalBilled / 100000).toFixed(1)}L</div>
            <div className="master-kpi-sub">{stats.totalCases.toLocaleString('en-IN')} total cases</div>
          </div>
        </div>

        <div className="master-kpi-card">
          <div className="master-kpi-icon amber">
            <Clock size={22} />
          </div>
          <div>
            <div className="master-kpi-label">SLA Benchmark</div>
            <div className="master-kpi-value">48h / 72h</div>
            <div className="master-kpi-sub">Standard search TAT</div>
          </div>
        </div>
      </div>

      {/* 3. Toolbar & Filters */}
      <div className="master-toolbar-card">
        <div className="master-search-box">
          <Search size={15} className="master-search-icon" />
          <input
            type="text"
            className="master-search-input"
            placeholder="Search bank name, short code, nodal officer, or category..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
          {search && (
            <button type="button" onClick={() => handleSearchChange('')} className="master-search-clear">
              <X size={14} />
            </button>
          )}
        </div>

        <div className="master-filter-group">
          <select
            className="master-select"
            value={statusFilter}
            onChange={(e) => handleStatusFilterChange(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="ACTIVE">Active Banks</option>
            <option value="INACTIVE">Inactive Banks</option>
          </select>

          <select
            className="master-select"
            value={categoryFilter}
            onChange={(e) => handleCategoryFilterChange(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {BANK_CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <span style={{ fontSize: '13px', color: '#64748B', fontWeight: 600 }}>
            {total} Banks Found
          </span>
        </div>
      </div>

      {/* 4. Bank Data Table */}
      <div className="master-table-card">
        <div className="master-table-wrapper">
          <table className="master-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}>#</th>
                <th>Bank / Institution Name</th>
                <th>Code</th>
                <th>Category</th>
                <th>Nodal Officer &amp; Contact</th>
                <th className="num">Base Fee</th>
                <th className="num">Target TAT</th>
                <th className="num">Total In Cases</th>
                <th style={{ textAlign: 'center' }}>Status</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', padding: '40px', color: '#64748B' }}>
                    Loading bank directory...
                  </td>
                </tr>
              ) : banks.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', padding: '50px', color: '#64748B' }}>
                    No banks matching &quot;{search}&quot;.
                  </td>
                </tr>
              ) : (
                banks.map((bank, idx) => (
                  <tr key={bank.id}>
                    <td style={{ color: '#94A3B8', fontFamily: 'var(--font-mono)' }}>
                      {(page - 1) * pageSize + idx + 1}
                    </td>
                    <td>
                      <div>
                        <strong style={{ fontSize: '14px', color: '#0F172A' }}>{bank.name}</strong>
                        {bank.address && (
                          <div style={{ fontSize: '11.5px', color: '#64748B' }}>{bank.address}</div>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="dept-code-badge blue">{bank.short_code}</span>
                    </td>
                    <td>
                      <span className={`category-pill ${getCategoryClass(bank.category)}`}>
                        {bank.category}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: '12.5px', color: '#1E293B', fontWeight: 600 }}>
                        {bank.nodal_officer}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                        {bank.phone && <span>{bank.phone}</span>}
                        {bank.phone && bank.email && <span> • </span>}
                        {bank.email && <span>{bank.email}</span>}
                      </div>
                    </td>
                    <td className="num" style={{ fontWeight: 700, color: '#047857' }}>
                      ₹{bank.base_fee.toLocaleString('en-IN')}
                    </td>
                    <td className="num">
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}>
                        {bank.target_tat_hours}h
                      </span>
                    </td>
                    <td className="num" style={{ fontWeight: 800 }}>
                      {bank.case_count.toLocaleString('en-IN')}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`status-badge ${bank.status.toLowerCase()}`}>
                        <span className="status-dot" />
                        <span>{bank.status}</span>
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                        <Link
                          href={`/dashboard/in-entries?bank=${encodeURIComponent(bank.name)}`}
                          className="btn-action-icon"
                          title="View Inward Cases"
                        >
                          <ArrowRight size={13} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(bank)}
                          className="btn-action-icon"
                          title="Toggle Status"
                        >
                          <Power size={13} style={{ color: bank.status === 'ACTIVE' ? '#059669' : '#94A3B8' }} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(bank)}
                          className="btn-action-icon"
                          title="Edit Bank"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteCandidate(bank)}
                          className="btn-action-icon danger"
                          title="Delete Bank"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div
            style={{
              padding: '14px 20px',
              borderTop: '1px solid var(--color-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#F8FAFC',
              flexWrap: 'wrap',
              gap: '10px',
            }}
          >
            <div style={{ fontSize: '12.5px', color: '#64748B' }}>
              Showing {Math.min(total, (page - 1) * pageSize + 1)} to {Math.min(total, page * pageSize)} of {total} institutions
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                className="btn-master-secondary"
                style={{ padding: '4px 10px', fontSize: '12px' }}
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
              >
                <ChevronLeft size={14} />
                <span>Prev</span>
              </button>

              <span style={{ fontSize: '12.5px', fontWeight: 700, padding: '0 8px' }}>
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                className="btn-master-secondary"
                style={{ padding: '4px 10px', fontSize: '12px' }}
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages}
              >
                <span>Next</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5. Create / Edit Bank Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                <Landmark size={20} className="text-navy" />
                <span>{editingBank ? 'Edit Bank Information' : 'Add New Bank to Master'}</span>
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="modal-close-btn"
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmitForm}>
              <div className="modal-body">
                <div className="modal-form-grid">
                  <div className="modal-form-group full">
                    <label className="modal-form-label required">Bank / Institution Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Cholamandalam Investment and Finance Company"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="modal-form-input"
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label required">Short Code / Alias</label>
                    <input
                      type="text"
                      required
                      maxLength={12}
                      placeholder="e.g. CHOLA"
                      value={formData.short_code}
                      onChange={(e) => setFormData({ ...formData, short_code: e.target.value.toUpperCase() })}
                      className="modal-form-input"
                      style={{ textTransform: 'uppercase' }}
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Institution Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="modal-form-select"
                    >
                      {BANK_CATEGORY_OPTIONS.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Nodal Officer / Contact Person</label>
                    <input
                      type="text"
                      placeholder="e.g. Mr. Rajesh Verma"
                      value={formData.nodal_officer}
                      onChange={(e) => setFormData({ ...formData, nodal_officer: e.target.value })}
                      className="modal-form-input"
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Contact Phone / Desk Number</label>
                    <input
                      type="tel"
                      placeholder="e.g. +91 98230 44000"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="modal-form-input"
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Contact Email</label>
                    <input
                      type="email"
                      placeholder="e.g. legal.desk@institution.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="modal-form-input"
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Base LSR / Vetting Fee (₹)</label>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={formData.base_fee}
                      onChange={(e) => setFormData({ ...formData, base_fee: parseFloat(e.target.value) || 0 })}
                      className="modal-form-input"
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Target SLA TAT (Hours)</label>
                    <input
                      type="number"
                      min={12}
                      step={12}
                      value={formData.target_tat_hours}
                      onChange={(e) => setFormData({ ...formData, target_tat_hours: parseInt(e.target.value, 10) || 48 })}
                      className="modal-form-input"
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Operational Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as 'ACTIVE' | 'INACTIVE' })}
                      className="modal-form-select"
                    >
                      <option value="ACTIVE">ACTIVE — Open for Intake</option>
                      <option value="INACTIVE">INACTIVE — Paused</option>
                    </select>
                  </div>

                  <div className="modal-form-group full">
                    <label className="modal-form-label">Regional Hub / Branch Address</label>
                    <input
                      type="text"
                      placeholder="e.g. Regional Legal Cell, FC Road, Pune"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="modal-form-input"
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-master-secondary"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-master-primary"
                  disabled={submitting}
                >
                  {submitting ? 'Saving...' : editingBank ? 'Update Bank' : 'Add Bank'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Delete Confirmation Dialog */}
      {deleteCandidate && (
        <div className="modal-overlay" onClick={() => setDeleteCandidate(null)}>
          <div className="modal-card delete-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="delete-dialog-icon">
              <ShieldAlert size={28} />
            </div>
            <h3 className="delete-dialog-title">Delete Bank from Master?</h3>
            <p className="delete-dialog-desc">
              Are you sure you want to remove <strong>{deleteCandidate.name} ({deleteCandidate.short_code})</strong> from the master directory?
              {deleteCandidate.case_count > 0 && (
                <span style={{ display: 'block', color: '#DC2626', marginTop: '6px', fontWeight: 600 }}>
                  Warning: This bank has {deleteCandidate.case_count} active legal files recorded in the CRM.
                </span>
              )}
            </p>
            <div className="delete-dialog-actions">
              <button
                type="button"
                onClick={() => setDeleteCandidate(null)}
                className="btn-master-secondary"
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="btn-danger"
                disabled={submitting}
              >
                {submitting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
