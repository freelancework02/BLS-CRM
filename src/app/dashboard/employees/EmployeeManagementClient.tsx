'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  Users,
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
  Eye,
  EyeOff,
  Copy,
  KeyRound,
  ShieldCheck,
  Building2,
  Lock,
  Sparkles,
  Phone,
  Mail,
  UserCheck,
  Check,
  Layers
} from 'lucide-react'
import {
  EmployeeRecord,
  EmployeeStats,
  EmployeeRole,
  AVAILABLE_MENUS,
  DEFAULT_ROLE_MENUS,
  MenuDefinition,
} from '@/lib/masterTypes'
import '@/components/MasterManagement.css'

interface EmployeeManagementClientProps {
  initialEmployees: EmployeeRecord[]
  initialStats: EmployeeStats
  departmentsList: string[]
}

const ROLE_OPTIONS: Array<{ value: EmployeeRole; label: string; badgeClass: string }> = [
  { value: 'SUPERADMIN', label: 'Admin (Full Access)', badgeClass: 'purple' },
  { value: 'PROJECT_MANAGER', label: 'Team Leader', badgeClass: 'blue' },
  { value: 'ADVOCATE', label: 'Advocate', badgeClass: 'indigo' },
  { value: 'ENTRY_OPERATOR', label: 'Entry Operator', badgeClass: 'emerald' },
]

export default function EmployeeManagementClient({
  initialEmployees,
  initialStats,
  departmentsList,
}: EmployeeManagementClientProps) {
  const [employees, setEmployees] = useState<EmployeeRecord[]>(initialEmployees)
  const [stats, setStats] = useState<EmployeeStats>(initialStats)

  // Filters
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [teamFilter, setTeamFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<EmployeeRecord | null>(null)
  const [deleteCandidate, setDeleteCandidate] = useState<EmployeeRecord | null>(null)
  const [viewingCreds, setViewingCreds] = useState<EmployeeRecord | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  // Form Fields
  const [formData, setFormData] = useState({
    full_name: '',
    emp_code: '',
    username: '',
    email: '',
    mobile: '',
    password: '',
    primary_role: 'ADVOCATE' as EmployeeRole,
    team_name: departmentsList[0] || 'Defenders',
    role_in_team: 'ADVOCATE',
    allowed_menus: [...DEFAULT_ROLE_MENUS.ADVOCATE],
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
    avatar_color: '#2563EB',
  })

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  // Filter employees
  const filteredEmployees = employees.filter((emp) => {
    const q = search.toLowerCase().trim()
    const matchesSearch =
      !q ||
      emp.full_name.toLowerCase().includes(q) ||
      emp.username.toLowerCase().includes(q) ||
      emp.email.toLowerCase().includes(q) ||
      emp.emp_code.toLowerCase().includes(q) ||
      emp.mobile.includes(q) ||
      (emp.team_name && emp.team_name.toLowerCase().includes(q))

    const matchesRole = roleFilter === 'all' || emp.primary_role === roleFilter
    const matchesTeam = teamFilter === 'all' || emp.team_name === teamFilter
    const matchesStatus = statusFilter === 'all' || emp.status === statusFilter

    return matchesSearch && matchesRole && matchesTeam && matchesStatus
  })

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingEmployee(null)
    const nextNum = employees.length + 1
    const nextCode = `BLS-${String(nextNum).padStart(3, '0')}`

    setFormData({
      full_name: '',
      emp_code: nextCode,
      username: '',
      email: '',
      mobile: '',
      password: '',
      primary_role: 'ADVOCATE',
      team_name: departmentsList[0] || 'Defenders',
      role_in_team: 'ADVOCATE',
      allowed_menus: [...DEFAULT_ROLE_MENUS.ADVOCATE],
      status: 'ACTIVE',
      avatar_color: '#2563EB',
    })
    setShowPassword(true)
    setIsModalOpen(true)
  }

  // Open Edit Modal
  const handleOpenEdit = (emp: EmployeeRecord) => {
    setEditingEmployee(emp)
    setFormData({
      full_name: emp.full_name,
      emp_code: emp.emp_code,
      username: emp.username,
      email: emp.email,
      mobile: emp.mobile,
      password: emp.password,
      primary_role: emp.primary_role,
      team_name: emp.team_name || departmentsList[0] || 'Defenders',
      role_in_team: emp.role_in_team || 'MEMBER',
      allowed_menus: emp.allowed_menus || [...(DEFAULT_ROLE_MENUS[emp.primary_role] || [])],
      status: emp.status,
      avatar_color: emp.avatar_color || '#2563EB',
    })
    setShowPassword(false)
    setIsModalOpen(true)
  }

  // Quick apply default role menus
  const handleApplyRoleDefaults = (role: EmployeeRole) => {
    const defaults = DEFAULT_ROLE_MENUS[role] || []
    setFormData((prev) => ({
      ...prev,
      primary_role: role,
      allowed_menus: [...defaults],
    }))
  }

  // Toggle single menu checkbox
  const handleToggleMenu = (menuKey: string) => {
    setFormData((prev) => {
      const exists = prev.allowed_menus.includes(menuKey)
      const updated = exists
        ? prev.allowed_menus.filter((k) => k !== menuKey)
        : [...prev.allowed_menus, menuKey]
      return { ...prev, allowed_menus: updated }
    })
  }

  // Select / Deselect all menus
  const handleSelectAllMenus = (select: boolean) => {
    setFormData((prev) => ({
      ...prev,
      allowed_menus: select ? AVAILABLE_MENUS.map((m) => m.key) : [],
    }))
  }

  // Form Submit (Create or Update)
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.full_name.trim() || !formData.username.trim() || !formData.password.trim()) {
      showToast('Full Name, Username, and Password are required', 'error')
      return
    }

    setSubmitting(true)
    try {
      if (editingEmployee) {
        // Update
        const res = await fetch(`/api/employees/${editingEmployee.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        const json = await res.json()
        if (json.success && json.employee) {
          setEmployees((prev) =>
            prev.map((e) => (e.id === editingEmployee.id ? json.employee : e))
          )
          showToast(`Employee "${json.employee.full_name}" updated successfully!`)
          setIsModalOpen(false)
        } else {
          showToast(json.error || 'Failed to update employee', 'error')
        }
      } else {
        // Create
        const res = await fetch('/api/employees', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        const json = await res.json()
        if (json.success && json.employee) {
          setEmployees((prev) => [json.employee, ...prev])
          setStats((prev) => ({
            ...prev,
            total: prev.total + 1,
            active: prev.active + (json.employee.status === 'ACTIVE' ? 1 : 0),
          }))
          showToast(`Account for "${json.employee.full_name}" created! Credentials ready.`)
          setIsModalOpen(false)
        } else {
          showToast(json.error || 'Failed to create employee', 'error')
        }
      }
    } catch {
      showToast('Network error while saving employee', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Toggle Active/Inactive Status
  const handleToggleStatus = async (emp: EmployeeRecord) => {
    try {
      const res = await fetch(`/api/employees/${emp.id}`, { method: 'PATCH' })
      const json = await res.json()
      if (json.success && json.employee) {
        setEmployees((prev) =>
          prev.map((e) => (e.id === emp.id ? json.employee : e))
        )
        const isNowActive = json.employee.status === 'ACTIVE'
        setStats((prev) => ({
          ...prev,
          active: prev.active + (isNowActive ? 1 : -1),
          inactive: prev.inactive + (isNowActive ? -1 : 1),
        }))
        showToast(`Account status changed to ${json.employee.status}`)
      } else {
        showToast(json.error || 'Cannot modify account status', 'error')
      }
    } catch {
      showToast('Error toggling status', 'error')
    }
  }

  // Delete Employee
  const handleConfirmDelete = async () => {
    if (!deleteCandidate) return
    setSubmitting(true)
    try {
      const res = await fetch(`/api/employees/${deleteCandidate.id}`, { method: 'DELETE' })
      const json = await res.json()
      if (json.success) {
        setEmployees((prev) => prev.filter((e) => e.id !== deleteCandidate.id))
        setStats((prev) => ({
          ...prev,
          total: Math.max(0, prev.total - 1),
          active: prev.active - (deleteCandidate.status === 'ACTIVE' ? 1 : 0),
        }))
        showToast(`Employee account "${deleteCandidate.full_name}" deleted`)
        setDeleteCandidate(null)
      } else {
        showToast(json.error || 'Cannot delete account', 'error')
      }
    } catch {
      showToast('Error deleting employee', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Copy to clipboard helper
  const handleCopyText = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text)
    setCopiedField(fieldName)
    showToast(`Copied ${fieldName} to clipboard!`)
    setTimeout(() => setCopiedField(null), 2000)
  }

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['#', 'Emp Code', 'Full Name', 'Username', 'Email', 'Mobile', 'Role', 'Department', 'Team Role', 'Allowed Menus Count', 'Status']
    const rows = employees.map((emp, idx) => [
      idx + 1,
      `"${emp.emp_code}"`,
      `"${emp.full_name.replace(/"/g, '""')}"`,
      `"${emp.username}"`,
      `"${emp.email}"`,
      `"${emp.mobile}"`,
      `"${emp.primary_role}"`,
      `"${emp.team_name || 'None'}"`,
      `"${emp.role_in_team || 'Member'}"`,
      emp.allowed_menus?.length || 0,
      emp.status,
    ])
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `BLS_Staff_Directory_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Group menus by category for the modal checklist
  const menusByCategory = AVAILABLE_MENUS.reduce<Record<string, MenuDefinition[]>>((acc, menu) => {
    if (!acc[menu.category]) acc[menu.category] = []
    acc[menu.category].push(menu)
    return acc
  }, {})

  const getRoleBadge = (role: EmployeeRole) => {
    switch (role) {
      case 'SUPERADMIN':
        return <span className="dept-code-badge purple">Admin</span>
      case 'PROJECT_MANAGER':
        return <span className="dept-code-badge blue">Team Leader</span>
      case 'ADVOCATE':
        return <span className="dept-code-badge indigo">Advocate</span>
      case 'ENTRY_OPERATOR':
        return <span className="dept-code-badge emerald">Entry Operator</span>
      default:
        return <span className="dept-code-badge cyan">{role}</span>
    }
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
            <Users size={26} className="text-navy" />
            <span>Employee &amp; User Master</span>
          </h1>
          <p className="master-subtitle">
            Create employee logins, assign passwords, configure primary RBAC roles, assign operational departments, and customize sidebar menu permissions.
          </p>
        </div>

        <div className="master-header-actions">
          <button type="button" onClick={handleExportCSV} className="btn-master-secondary">
            <Download size={15} />
            <span>Export CSV</span>
          </button>

          <button type="button" onClick={handleOpenCreate} className="btn-master-primary" id="btn-add-employee">
            <Plus size={16} />
            <span>Add Employee</span>
          </button>
        </div>
      </div>

      {/* 2. KPI Summary Grid */}
      <div className="master-kpi-grid">
        <div className="master-kpi-card">
          <div className="master-kpi-icon blue">
            <Users size={22} />
          </div>
          <div>
            <div className="master-kpi-label">Total Staff Accounts</div>
            <div className="master-kpi-value">{stats.total}</div>
            <div className="master-kpi-sub">Registered employees</div>
          </div>
        </div>

        <div className="master-kpi-card">
          <div className="master-kpi-icon emerald">
            <UserCheck size={22} />
          </div>
          <div>
            <div className="master-kpi-label">Active Logins</div>
            <div className="master-kpi-value">{stats.active}</div>
            <div className="master-kpi-sub">{stats.inactive} inactive / paused</div>
          </div>
        </div>

        <div className="master-kpi-card">
          <div className="master-kpi-icon purple">
            <ShieldCheck size={22} />
          </div>
          <div>
            <div className="master-kpi-label">Admins &amp; Team Leads</div>
            <div className="master-kpi-value">{stats.superadmins + stats.teamLeaders}</div>
            <div className="master-kpi-sub">{stats.superadmins} Admins, {stats.teamLeaders} Leads</div>
          </div>
        </div>

        <div className="master-kpi-card">
          <div className="master-kpi-icon amber">
            <Building2 size={22} />
          </div>
          <div>
            <div className="master-kpi-label">Advocates &amp; Operators</div>
            <div className="master-kpi-value">{stats.advocates + stats.operators}</div>
            <div className="master-kpi-sub">{stats.advocates} Advocates, {stats.operators} Operators</div>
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
            placeholder="Search staff by name, @username, code, email, or mobile..."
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
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filter by role"
          >
            <option value="all">All Roles</option>
            <option value="SUPERADMIN">Admin</option>
            <option value="PROJECT_MANAGER">Team Leader</option>
            <option value="ADVOCATE">Advocate</option>
            <option value="ENTRY_OPERATOR">Entry Operator</option>
          </select>

          <select
            className="master-select"
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            aria-label="Filter by department"
          >
            <option value="all">All Departments</option>
            {departmentsList.map((tm) => (
              <option key={tm} value={tm}>
                {tm}
              </option>
            ))}
          </select>

          <select
            className="master-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="ACTIVE">Active Users</option>
            <option value="INACTIVE">Inactive Users</option>
          </select>
        </div>
      </div>

      {/* 4. Employee Table */}
      <div className="master-table-card">
        <div className="master-table-wrapper">
          <table className="master-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}>#</th>
                <th>Employee Code</th>
                <th>Staff Name &amp; Username</th>
                <th>Contact Details</th>
                <th>Primary Role (RBAC)</th>
                <th>Department / Team</th>
                <th>Sidebar Menus Allowed</th>
                <th style={{ textAlign: 'center' }}>Status</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '40px', color: '#64748B' }}>
                    No employees found matching &quot;{search}&quot;.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp, idx) => (
                  <tr key={emp.id}>
                    <td style={{ color: '#94A3B8', fontFamily: 'var(--font-mono)' }}>{idx + 1}</td>
                    <td>
                      <span className="dept-code-badge cyan">{emp.emp_code}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            background: emp.avatar_color || '#2563EB',
                            color: '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '12px',
                          }}
                        >
                          {emp.full_name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <strong style={{ fontSize: '13.5px', color: '#0F172A', display: 'block' }}>
                            {emp.full_name}
                          </strong>
                          <span style={{ fontSize: '11.5px', color: '#64748B', fontFamily: 'var(--font-mono)' }}>
                            @{emp.username}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '12px', color: '#475569' }}>
                        <div>{emp.email}</div>
                        <div style={{ color: '#64748B' }}>{emp.mobile}</div>
                      </div>
                    </td>
                    <td>{getRoleBadge(emp.primary_role)}</td>
                    <td>
                      {emp.team_name ? (
                        <div>
                          <span className="category-pill other">{emp.team_name}</span>
                          {emp.role_in_team && (
                            <span style={{ fontSize: '11px', color: '#64748B', display: 'block', marginTop: '2px' }}>
                              {emp.role_in_team}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span style={{ color: '#94A3B8', fontSize: '12px' }}>—</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="dept-code-badge amber" style={{ fontSize: '10.5px' }}>
                          {emp.allowed_menus?.length || 0} / {AVAILABLE_MENUS.length} Menus
                        </span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`status-badge ${emp.status.toLowerCase()}`}>
                        <span className="status-dot" />
                        <span>{emp.status}</span>
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={() => setViewingCreds(emp)}
                          className="btn-action-icon"
                          title="View Login Credentials"
                        >
                          <KeyRound size={13} style={{ color: '#D97706' }} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(emp)}
                          className="btn-action-icon"
                          title="Toggle Status"
                          disabled={emp.username === 'admin'}
                        >
                          <Power size={13} style={{ color: emp.status === 'ACTIVE' ? '#059669' : '#94A3B8' }} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(emp)}
                          className="btn-action-icon"
                          title="Edit Employee & Permissions"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteCandidate(emp)}
                          className="btn-action-icon danger"
                          title="Delete Employee"
                          disabled={emp.username === 'admin'}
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
      </div>

      {/* 5. Create / Edit Employee Modal with Custom Sidebar Menus */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card" style={{ maxWidth: '780px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                <Users size={20} className="text-navy" />
                <span>{editingEmployee ? 'Edit Employee & RBAC Access' : 'Create New Employee Account'}</span>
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
                {/* Basic Info Grid */}
                <h3 style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.6px', marginBottom: '12px' }}>
                  1. Profile &amp; Contact Information
                </h3>
                <div className="modal-form-grid" style={{ marginBottom: '20px' }}>
                  <div className="modal-form-group">
                    <label className="modal-form-label required">Full Legal Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Adv. Amit Soni"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      className="modal-form-input"
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Employee ID Code</label>
                    <input
                      type="text"
                      placeholder="e.g. BLS-005"
                      value={formData.emp_code}
                      onChange={(e) => setFormData({ ...formData, emp_code: e.target.value.toUpperCase() })}
                      className="modal-form-input"
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label required">Login Username</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. amit.soni"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, '') })}
                      className="modal-form-input"
                      disabled={!!editingEmployee && editingEmployee.username === 'admin'}
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label required">Login Password</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="Create strong password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="modal-form-input"
                        style={{ paddingRight: '36px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          position: 'absolute',
                          right: '8px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          color: '#64748B',
                          cursor: 'pointer',
                        }}
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Email Address</label>
                    <input
                      type="email"
                      placeholder="e.g. amit.soni@blslegal.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="modal-form-input"
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Mobile Number</label>
                    <input
                      type="tel"
                      placeholder="e.g. 98230 55000"
                      value={formData.mobile}
                      onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                      className="modal-form-input"
                    />
                  </div>
                </div>

                {/* Role & Department Section */}
                <h3 style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.6px', marginBottom: '12px' }}>
                  2. Role &amp; Operational Department
                </h3>
                <div className="modal-form-grid" style={{ marginBottom: '20px' }}>
                  <div className="modal-form-group">
                    <label className="modal-form-label required">Primary Role (RBAC)</label>
                    <select
                      value={formData.primary_role}
                      onChange={(e) => {
                        const newRole = e.target.value as EmployeeRole
                        handleApplyRoleDefaults(newRole)
                      }}
                      className="modal-form-select"
                      disabled={!!editingEmployee && editingEmployee.username === 'admin'}
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Assigned Department</label>
                    <select
                      value={formData.team_name}
                      onChange={(e) => setFormData({ ...formData, team_name: e.target.value })}
                      className="modal-form-select"
                    >
                      {departmentsList.map((tm) => (
                        <option key={tm} value={tm}>{tm}</option>
                      ))}
                    </select>
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Role in Team / Designation</label>
                    <input
                      type="text"
                      placeholder="e.g. Senior Scrutiny Advocate"
                      value={formData.role_in_team}
                      onChange={(e) => setFormData({ ...formData, role_in_team: e.target.value })}
                      className="modal-form-input"
                    />
                  </div>

                  <div className="modal-form-group">
                    <label className="modal-form-label">Account Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as 'ACTIVE' | 'INACTIVE' })}
                      className="modal-form-select"
                      disabled={!!editingEmployee && editingEmployee.username === 'admin'}
                    >
                      <option value="ACTIVE">ACTIVE — Enabled</option>
                      <option value="INACTIVE">INACTIVE — Deactivated</option>
                    </select>
                  </div>
                </div>

                {/* Sidebar Menu Custom Permissions */}
                <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <h3 style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.6px', margin: 0 }}>
                        3. Sidebar Menu &amp; Module Access
                      </h3>
                      <p style={{ fontSize: '11.5px', color: '#94A3B8', margin: '2px 0 0' }}>
                        Check which modules appear in this user&apos;s sidebar ({formData.allowed_menus.length} selected).
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => handleApplyRoleDefaults(formData.primary_role)}
                        className="btn-master-secondary"
                        style={{ padding: '3px 8px', fontSize: '11px' }}
                      >
                        Role Defaults
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectAllMenus(true)}
                        className="btn-master-secondary"
                        style={{ padding: '3px 8px', fontSize: '11px' }}
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectAllMenus(false)}
                        className="btn-master-secondary"
                        style={{ padding: '3px 8px', fontSize: '11px' }}
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      maxHeight: '260px',
                      overflowY: 'auto',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '12px',
                      background: '#F8FAFC',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                    }}
                  >
                    {Object.entries(menusByCategory).map(([category, items]) => (
                      <div key={category}>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: '#1E40AF', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
                          {category}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '8px' }}>
                          {items.map((menu) => {
                            const isChecked = formData.allowed_menus.includes(menu.key)
                            return (
                              <label
                                key={menu.key}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  fontSize: '12.5px',
                                  color: isChecked ? '#0F172A' : '#64748B',
                                  background: isChecked ? '#EFF6FF' : '#FFFFFF',
                                  border: `1px solid ${isChecked ? '#BFDBFE' : '#E2E8F0'}`,
                                  padding: '6px 10px',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  fontWeight: isChecked ? 600 : 400,
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => handleToggleMenu(menu.key)}
                                  style={{ accentColor: '#1E40AF' }}
                                />
                                <span>{menu.label}</span>
                              </label>
                            )
                          })}
                        </div>
                      </div>
                    ))}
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
                  {submitting ? 'Saving...' : editingEmployee ? 'Update Account' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. View Credentials Modal */}
      {viewingCreds && (
        <div className="modal-overlay" onClick={() => setViewingCreds(null)}>
          <div className="modal-card" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                <KeyRound size={20} className="text-navy" />
                <span>Login Credentials</span>
              </h2>
              <button
                type="button"
                onClick={() => setViewingCreds(null)}
                className="modal-close-btn"
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <span className="modal-form-label">Employee</span>
                <strong style={{ fontSize: '15px', color: '#0F172A', display: 'block' }}>
                  {viewingCreds.full_name} ({viewingCreds.emp_code})
                </strong>
              </div>

              <div>
                <span className="modal-form-label">Login Username / Email</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                  <input
                    type="text"
                    readOnly
                    value={viewingCreds.username}
                    className="modal-form-input"
                    style={{ flex: 1, fontFamily: 'var(--font-mono)', fontWeight: 600 }}
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyText(viewingCreds.username, 'Username')}
                    className="btn-action-icon"
                    title="Copy Username"
                  >
                    {copiedField === 'Username' ? <Check size={14} style={{ color: '#059669' }} /> : <Copy size={14} />}
                  </button>
                </div>
              </div>

              <div>
                <span className="modal-form-label">Password</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                  <input
                    type="text"
                    readOnly
                    value={viewingCreds.password}
                    className="modal-form-input"
                    style={{ flex: 1, fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#D97706' }}
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyText(viewingCreds.password, 'Password')}
                    className="btn-action-icon"
                    title="Copy Password"
                  >
                    {copiedField === 'Password' ? <Check size={14} style={{ color: '#059669' }} /> : <Copy size={14} />}
                  </button>
                </div>
              </div>

              <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '10px 12px', borderRadius: '6px', fontSize: '12px', color: '#1E40AF' }}>
                <InfoTip /> The user can log in at <code>/login</code> using either their <strong>username</strong> ({viewingCreds.username}), <strong>email</strong> ({viewingCreds.email}), or <strong>mobile</strong> ({viewingCreds.mobile}).
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                onClick={() => setViewingCreds(null)}
                className="btn-master-primary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. Delete Confirmation Dialog */}
      {deleteCandidate && (
        <div className="modal-overlay" onClick={() => setDeleteCandidate(null)}>
          <div className="modal-card delete-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="delete-dialog-icon">
              <ShieldAlert size={28} />
            </div>
            <h3 className="delete-dialog-title">Delete Employee Account?</h3>
            <p className="delete-dialog-desc">
              Are you sure you want to delete the account for <strong>{deleteCandidate.full_name} (@{deleteCandidate.username})</strong>?
              This will revoke login access to the CRM immediately.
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
                {submitting ? 'Deleting...' : 'Yes, Delete Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function InfoTip() {
  return <span style={{ fontWeight: 700 }}>Note:</span>
}
