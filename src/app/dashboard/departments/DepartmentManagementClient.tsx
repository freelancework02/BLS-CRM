'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  Building2,
  Plus,
  Search,
  Filter,
  Users,
  FolderDown,
  Phone,
  Mail,
  Edit2,
  Trash2,
  Power,
  X,
  CheckCircle2,
  AlertCircle,
  Download,
  LayoutGrid,
  Table as TableIcon,
  ShieldAlert,
  Sparkles
} from 'lucide-react'
import { DepartmentRecord, DepartmentStats } from '@/lib/masterTypes'
import '@/components/MasterManagement.css'

interface DepartmentManagementClientProps {
  initialDepartments: DepartmentRecord[]
  initialStats: DepartmentStats
}

const CATEGORY_OPTIONS = [
  'Title Scrutiny & Search Reports',
  'Litigation & Court Proceedings',
  'Legal Drafting & Documentation',
  'Operations & Administration',
  'Judicial & Tribunal Practice',
  'Facility & Runner Operations',
  'Corporate & Compliance',
  'General Operations'
]

const COLOR_OPTIONS: Array<DepartmentRecord['color']> = [
  'blue',
  'purple',
  'emerald',
  'amber',
  'rose',
  'indigo',
  'cyan'
]

export default function DepartmentManagementClient({
  initialDepartments,
  initialStats,
}: DepartmentManagementClientProps) {
  const [departments, setDepartments] = useState<DepartmentRecord[]>(initialDepartments)
  const [stats, setStats] = useState<DepartmentStats>(initialStats)

  // Filters
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDept, setEditingDept] = useState<DepartmentRecord | null>(null)
  const [deleteCandidate, setDeleteCandidate] = useState<DepartmentRecord | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    head_name: '',
    email: '',
    phone: '',
    category: CATEGORY_OPTIONS[0],
    scope_description: '',
    color: 'blue' as DepartmentRecord['color'],
    member_count: 5,
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
  })

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  // Filter departments locally for immediate responsive UI
  const filteredDepartments = departments.filter((d) => {
    const q = search.toLowerCase().trim()
    const matchesSearch =
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.code.toLowerCase().includes(q) ||
      d.head_name.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q)

    const matchesStatus = statusFilter === 'all' || d.status === statusFilter
    const matchesCategory = categoryFilter === 'all' || d.category === categoryFilter

    return matchesSearch && matchesStatus && matchesCategory
  })

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingDept(null)
    setFormData({
      name: '',
      code: '',
      head_name: '',
      email: '',
      phone: '',
      category: CATEGORY_OPTIONS[0],
      scope_description: '',
      color: 'blue',
      member_count: 5,
      status: 'ACTIVE',
    })
    setIsModalOpen(true)
  }

  // Open Edit Modal
  const handleOpenEdit = (dept: DepartmentRecord) => {
    setEditingDept(dept)
    setFormData({
      name: dept.name,
      code: dept.code,
      head_name: dept.head_name,
      email: dept.email || '',
      phone: dept.phone || '',
      category: dept.category,
      scope_description: dept.scope_description || '',
      color: dept.color,
      member_count: dept.member_count || 1,
      status: dept.status,
    })
    setIsModalOpen(true)
  }

  // Handle Form Submit (Create or Update)
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim() || !formData.code.trim()) {
      showToast('Department Name and Code are required', 'error')
      return
    }

    setSubmitting(true)

    try {
      if (editingDept) {
        // Update
        const res = await fetch(`/api/departments/${editingDept.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        const json = await res.json()
        if (json.success && json.department) {
          setDepartments((prev) =>
            prev.map((d) => (d.id === editingDept.id ? json.department : d))
          )
          showToast(`Department "${json.department.name}" updated successfully!`)
          setIsModalOpen(false)
        } else {
          showToast(json.error || 'Failed to update department', 'error')
        }
      } else {
        // Create
        const res = await fetch('/api/departments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        const json = await res.json()
        if (json.success && json.department) {
          setDepartments((prev) => [json.department, ...prev])
          setStats((prev) => ({
            ...prev,
            total: prev.total + 1,
            active: prev.active + (json.department.status === 'ACTIVE' ? 1 : 0),
          }))
          showToast(`Department "${json.department.name}" created successfully!`)
          setIsModalOpen(false)
        } else {
          showToast(json.error || 'Failed to create department', 'error')
        }
      }
    } catch {
      showToast('Network error while saving department', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Toggle Active/Inactive Status
  const handleToggleStatus = async (dept: DepartmentRecord) => {
    try {
      const res = await fetch(`/api/departments/${dept.id}`, { method: 'PATCH' })
      const json = await res.json()
      if (json.success && json.department) {
        setDepartments((prev) =>
          prev.map((d) => (d.id === dept.id ? json.department : d))
        )
        const isNowActive = json.department.status === 'ACTIVE'
        setStats((prev) => ({
          ...prev,
          active: prev.active + (isNowActive ? 1 : -1),
          inactive: prev.inactive + (isNowActive ? -1 : 1),
        }))
        showToast(`Status changed to ${json.department.status}`)
      } else {
        showToast(json.error || 'Failed to toggle status', 'error')
      }
    } catch {
      showToast('Error toggling department status', 'error')
    }
  }

  // Confirm and Execute Delete
  const handleConfirmDelete = async () => {
    if (!deleteCandidate) return
    setSubmitting(true)
    try {
      const res = await fetch(`/api/departments/${deleteCandidate.id}`, { method: 'DELETE' })
      const json = await res.json()
      if (json.success) {
        setDepartments((prev) => prev.filter((d) => d.id !== deleteCandidate.id))
        setStats((prev) => ({
          ...prev,
          total: Math.max(0, prev.total - 1),
          active: prev.active - (deleteCandidate.status === 'ACTIVE' ? 1 : 0),
          inactive: prev.inactive - (deleteCandidate.status === 'INACTIVE' ? 1 : 0),
        }))
        showToast(`Department "${deleteCandidate.name}" removed`)
        setDeleteCandidate(null)
      } else {
        showToast(json.error || 'Cannot delete department', 'error')
      }
    } catch {
      showToast('Error deleting department', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['#', 'Department Name', 'Code', 'Head / Leader', 'Category', 'Email', 'Phone', 'Scope Description', 'Cases Handled', 'Members', 'Status']
    const rows = departments.map((d, idx) => [
      idx + 1,
      `"${d.name.replace(/"/g, '""')}"`,
      `"${d.code}"`,
      `"${d.head_name}"`,
      `"${d.category}"`,
      `"${d.email || ''}"`,
      `"${d.phone || ''}"`,
      `"${(d.scope_description || '').replace(/"/g, '""')}"`,
      d.case_count,
      d.member_count,
      d.status,
    ])
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `BLS_Departments_Master_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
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
            <Building2 size={26} className="text-navy" />
            <span>Department Management</span>
          </h1>
          <p className="master-subtitle">
            Configure operational departments, practice scopes, team leaders, and advocate assignments across BLS Legal.
          </p>
        </div>

        <div className="master-header-actions">
          <button type="button" onClick={handleExportCSV} className="btn-master-secondary">
            <Download size={15} />
            <span>Export CSV</span>
          </button>

          <button type="button" onClick={handleOpenCreate} className="btn-master-primary" id="btn-add-department">
            <Plus size={16} />
            <span>Add Department</span>
          </button>
        </div>
      </div>

      {/* 2. KPI Summary Grid */}
      <div className="master-kpi-grid">
        <div className="master-kpi-card">
          <div className="master-kpi-icon blue">
            <Building2 size={22} />
          </div>
          <div>
            <div className="master-kpi-label">Total Departments</div>
            <div className="master-kpi-value">{stats.total}</div>
            <div className="master-kpi-sub">Practice units &amp; teams</div>
          </div>
        </div>

        <div className="master-kpi-card">
          <div className="master-kpi-icon emerald">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="master-kpi-label">Active Units</div>
            <div className="master-kpi-value">{stats.active}</div>
            <div className="master-kpi-sub">{stats.inactive} inactive / archived</div>
          </div>
        </div>

        <div className="master-kpi-card">
          <div className="master-kpi-icon purple">
            <FolderDown size={22} />
          </div>
          <div>
            <div className="master-kpi-label">Practice Cases</div>
            <div className="master-kpi-value">{stats.totalCases.toLocaleString('en-IN')}</div>
            <div className="master-kpi-sub">Total live files handled</div>
          </div>
        </div>

        <div className="master-kpi-card">
          <div className="master-kpi-icon amber">
            <Users size={22} />
          </div>
          <div>
            <div className="master-kpi-label">Team Members</div>
            <div className="master-kpi-value">{stats.totalMembers}</div>
            <div className="master-kpi-sub">Advocates &amp; staff assigned</div>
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
            placeholder="Search department name, code, leader, or practice category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button type="button" onClick={() => setSearch('')} className="master-search-clear">
              <X size={14} />
            </button>
          )}
        </div>

        <div className="master-filter-group">
          <select
            className="master-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="ACTIVE">Active Units</option>
            <option value="INACTIVE">Inactive Units</option>
          </select>

          <select
            className="master-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All Practice Categories</option>
            {CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="view-toggle-wrap">
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Card Grid View"
            >
              <LayoutGrid size={15} />
              <span>Cards</span>
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
              title="Table View"
            >
              <TableIcon size={15} />
              <span>Table</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. Main Content: Grid vs Table View */}
      {filteredDepartments.length === 0 ? (
        <div className="master-table-card" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <Building2 size={44} style={{ color: '#94A3B8', margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '17px', color: '#1E293B', marginBottom: '6px' }}>No Departments Found</h3>
          <p style={{ color: '#64748B', fontSize: '13.5px', marginBottom: '16px' }}>
            No departments match your search &quot;{search}&quot;.
          </p>
          <button type="button" onClick={() => { setSearch(''); setStatusFilter('all'); setCategoryFilter('all'); }} className="btn-master-secondary">
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="departments-grid">
          {filteredDepartments.map((dept) => (
            <div key={dept.id} className="dept-card">
              <div className={`dept-card-top-bar ${dept.color}`} />
              <div>
                <div className="dept-card-header">
                  <div className="dept-title-group">
                    <span className={`dept-code-badge ${dept.color}`}>{dept.code}</span>
                    <h3 className="dept-name">{dept.name}</h3>
                  </div>
                  <span className={`status-badge ${dept.status.toLowerCase()}`}>
                    <span className="status-dot" />
                    <span>{dept.status}</span>
                  </span>
                </div>

                <div className="dept-category-tag">{dept.category}</div>
                <div className="dept-scope">{dept.scope_description || 'General departmental legal operations.'}</div>

                <div className="dept-meta-grid">
                  <div className="dept-meta-item">
                    <span className="dept-meta-label">Head of Dept</span>
                    <span className="dept-meta-val" title={dept.head_name}>{dept.head_name}</span>
                  </div>
                  <div className="dept-meta-item">
                    <span className="dept-meta-label">Contact</span>
                    <span className="dept-meta-val" title={dept.email || dept.phone || '—'}>
                      {dept.phone || dept.email || '—'}
                    </span>
                  </div>
                </div>

                <div className="dept-stats-row">
                  <div className="dept-stat-pill">
                    <FolderDown size={14} className="text-blue" />
                    <span>Cases: <strong>{dept.case_count.toLocaleString('en-IN')}</strong></span>
                  </div>
                  <div className="dept-stat-pill">
                    <Users size={14} className="text-purple" />
                    <span>Advocates: <strong>{dept.member_count}</strong></span>
                  </div>
                </div>
              </div>

              <div className="dept-card-actions">
                <Link
                  href={`/dashboard/in-entries?team=${encodeURIComponent(dept.name)}`}
                  className="btn-action-text"
                  title="View Cases"
                >
                  <FolderDown size={13} />
                  <span>Cases</span>
                </Link>

                <button
                  type="button"
                  onClick={() => handleToggleStatus(dept)}
                  className="btn-action-icon"
                  title={dept.status === 'ACTIVE' ? 'Deactivate Department' : 'Activate Department'}
                >
                  <Power size={14} style={{ color: dept.status === 'ACTIVE' ? '#059669' : '#94A3B8' }} />
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenEdit(dept)}
                  className="btn-action-icon"
                  title="Edit Department"
                >
                  <Edit2 size={14} />
                </button>

                <button
                  type="button"
                  onClick={() => setDeleteCandidate(dept)}
                  className="btn-action-icon danger"
                  title="Delete Department"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="master-table-card">
          <div className="master-table-wrapper">
            <table className="master-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>#</th>
                  <th>Department Name &amp; Code</th>
                  <th>Practice Category</th>
                  <th>Head of Department</th>
                  <th>Contact Info</th>
                  <th className="num">Cases Handled</th>
                  <th className="num">Advocates</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDepartments.map((dept, idx) => (
                  <tr key={dept.id}>
                    <td style={{ color: '#94A3B8', fontFamily: 'var(--font-mono)' }}>{idx + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className={`dept-code-badge ${dept.color}`}>{dept.code}</span>
                        <strong style={{ fontSize: '14px', color: '#0F172A' }}>{dept.name}</strong>
                      </div>
                    </td>
                    <td>
                      <span className="category-pill other">{dept.category}</span>
                    </td>
                    <td>{dept.head_name}</td>
                    <td>
                      <div style={{ fontSize: '12px', color: '#64748B' }}>
                        {dept.phone && <div>{dept.phone}</div>}
                        {dept.email && <div>{dept.email}</div>}
                      </div>
                    </td>
                    <td className="num" style={{ fontWeight: 800 }}>{dept.case_count.toLocaleString('en-IN')}</td>
                    <td className="num">{dept.member_count}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`status-badge ${dept.status.toLowerCase()}`}>
                        <span className="status-dot" />
                        <span>{dept.status}</span>
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(dept)}
                          className="btn-action-icon"
                          title="Toggle Status"
                        >
                          <Power size={13} style={{ color: dept.status === 'ACTIVE' ? '#059669' : '#94A3B8' }} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(dept)}
                          className="btn-action-icon"
                          title="Edit Department"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteCandidate(dept)}
                          className="btn-action-icon danger"
                          title="Delete Department"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Create / Edit Department Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                <Building2 size={20} className="text-navy" />
                <span>{editingDept ? 'Edit Department' : 'Create New Department'}</span>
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
                  <div className="modal-form-group">
                    <label className="modal-form-label required">Department Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Legal Research &amp; Writs"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="modal-form-input"
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label required">Acronym / Code</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="e.g. LRW"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      className="modal-form-input"
                      style={{ textTransform: 'uppercase' }}
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Head of Department / Lead</label>
                    <input
                      type="text"
                      placeholder="e.g. Adv. Amit Soni"
                      value={formData.head_name}
                      onChange={(e) => setFormData({ ...formData, head_name: e.target.value })}
                      className="modal-form-input"
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Practice Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="modal-form-select"
                    >
                      {CATEGORY_OPTIONS.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Contact Email</label>
                    <input
                      type="email"
                      placeholder="e.g. team@blslegal.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="modal-form-input"
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Contact Phone</label>
                    <input
                      type="tel"
                      placeholder="e.g. +91 98230 00000"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="modal-form-input"
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Assigned Advocates / Staff</label>
                    <input
                      type="number"
                      min={0}
                      value={formData.member_count}
                      onChange={(e) => setFormData({ ...formData, member_count: parseInt(e.target.value, 10) || 0 })}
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
                      <option value="INACTIVE">INACTIVE — Archived</option>
                    </select>
                  </div>

                  <div className="modal-form-group full">
                    <label className="modal-form-label">Color Theme Badge</label>
                    <div className="color-picker-row">
                      {COLOR_OPTIONS.map((col) => (
                        <button
                          key={col}
                          type="button"
                          onClick={() => setFormData({ ...formData, color: col })}
                          className={`color-option ${col} ${formData.color === col ? 'selected' : ''}`}
                          title={col}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="modal-form-group full">
                    <label className="modal-form-label">Practice Scope &amp; Responsibilities</label>
                    <textarea
                      placeholder="Describe what kind of cases, search reports, or court litigation this unit handles..."
                      value={formData.scope_description}
                      onChange={(e) => setFormData({ ...formData, scope_description: e.target.value })}
                      className="modal-form-textarea"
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
                  {submitting ? 'Saving...' : editingDept ? 'Update Department' : 'Create Department'}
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
            <h3 className="delete-dialog-title">Delete Department?</h3>
            <p className="delete-dialog-desc">
              Are you sure you want to delete <strong>{deleteCandidate.name} ({deleteCandidate.code})</strong>?
              {deleteCandidate.case_count > 0 && (
                <span style={{ display: 'block', color: '#DC2626', marginTop: '6px', fontWeight: 600 }}>
                  Warning: This department has {deleteCandidate.case_count} linked legal cases!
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
