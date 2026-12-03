'use client'

import React, { useState, useCallback } from 'react'
import { Compass, Plus, Search, Trash2, FileText } from 'lucide-react'
import { IN_ENTRY_MAKERS_LIST } from '@/lib/formOptions'
import type { FrontierEntry } from '@/lib/frontierStore'

const FRONTIER_DEPARTMENTS = [
  'Defenders',
  'Spartans',
  'Attorney in Action',
  'Management',
  'Courts',
  'Office & Admin',
]

interface FrontierStats {
  total: number
  todayCount: number
  uniquePersons: number
  deptCounts: Record<string, number>
  personCounts: Record<string, number>
}

interface Props {
  initialEntries: FrontierEntry[]
  initialStats: FrontierStats
  currentUser: {
    full_name: string
    team_name: string
    isAdmin: boolean
  }
}

export default function FrontierClient({ initialEntries, initialStats, currentUser }: Props) {
  const [entries, setEntries] = useState<FrontierEntry[]>(initialEntries)
  const [stats, setStats] = useState<FrontierStats>(initialStats)

  // Form state
  const defaultPerson = IN_ENTRY_MAKERS_LIST.includes(currentUser.full_name)
    ? currentUser.full_name
    : IN_ENTRY_MAKERS_LIST[0] || 'Aarti Chauhan'
  const defaultDept = FRONTIER_DEPARTMENTS.includes(currentUser.team_name)
    ? currentUser.team_name
    : 'Defenders'

  const [entryPersonName, setEntryPersonName] = useState(defaultPerson)
  const [department, setDepartment] = useState(defaultDept)
  const [borrowerName, setBorrowerName] = useState('')
  const [reportWorkDone, setReportWorkDone] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Dashboard filters
  const [deptFilter, setDeptFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  const refreshData = useCallback(
    async (overrides?: { department?: string; q?: string }) => {
      setLoading(true)
      try {
        const params = new URLSearchParams()
        params.set('department', overrides?.department ?? deptFilter)
        const qVal = overrides?.q ?? searchQuery
        if (qVal.trim()) params.set('q', qVal.trim())

        const res = await fetch(`/api/frontier?${params.toString()}`, { cache: 'no-store' })
        const data = await res.json()
        if (data.success) {
          setEntries(data.entries)
          setStats(data.stats)
        }
      } catch {
        showToast('Failed to refresh frontier dashboard', 'error')
      } finally {
        setLoading(false)
      }
    },
    [deptFilter, searchQuery]
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!borrowerName.trim() || !reportWorkDone.trim()) {
      showToast('Please enter Borrower Name and What was done in report.', 'error')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/frontier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entry_person_name: entryPersonName,
          department,
          borrower_name: borrowerName.trim(),
          report_work_done: reportWorkDone.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit frontier entry')
      }

      showToast(data.message || 'Frontier entry logged!')
      setBorrowerName('')
      setReportWorkDone('')
      await refreshData()
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Error saving frontier entry', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this frontier entry?')) return
    try {
      const res = await fetch(`/api/frontier/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.error || 'Delete failed')
      showToast('Frontier entry deleted.')
      await refreshData()
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to delete', 'error')
    }
  }

  const topDept = Object.entries(stats.deptCounts || {}).sort((a, b) => b[1] - a[1])[0]

  return (
    <div className="ops-page">
      {toast && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '24px',
            zIndex: 2000,
            padding: '12px 18px',
            borderRadius: '10px',
            background: toast.type === 'error' ? '#FEE2E2' : '#DCFCE7',
            color: toast.type === 'error' ? '#991B1B' : '#166534',
            border: `1px solid ${toast.type === 'error' ? '#FCA5A5' : '#86EFAC'}`,
            fontWeight: 700,
            fontSize: '13.5px',
            boxShadow: '0 8px 20px rgba(0,0,0,0.12)',
          }}
        >
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="ops-header">
        <div>
          <div className="ops-tag">
            <Compass size={13} />
            <span>Frontier Operations &amp; Collection Log</span>
          </div>
          <h1 className="ops-title">Frontier Section &amp; Dashboard</h1>
          <p className="ops-subtitle">
            Record files collected across departments (Spartans, Defenders, etc.), borrower details, and exact work done in the report.
          </p>
        </div>
      </div>

      {/* Dashboard KPI Strip */}
      <div className="ops-kpi-grid">
        <div className="ops-kpi-card">
          <div className="ops-kpi-label">Total Frontier Entries</div>
          <div className="ops-kpi-value">{stats.total}</div>
        </div>
        <div className="ops-kpi-card">
          <div className="ops-kpi-label">Logged Today</div>
          <div className="ops-kpi-value" style={{ color: '#2563EB' }}>{stats.todayCount}</div>
        </div>
        <div className="ops-kpi-card">
          <div className="ops-kpi-label">Active Staff Members</div>
          <div className="ops-kpi-value" style={{ color: '#059669' }}>{stats.uniquePersons}</div>
        </div>
        <div className="ops-kpi-card">
          <div className="ops-kpi-label">Top Collecting Dept</div>
          <div className="ops-kpi-value" style={{ fontSize: '20px', color: '#7C3AED' }}>
            {topDept ? `${topDept[0]} (${topDept[1]})` : '—'}
          </div>
        </div>
      </div>

      {/* Main Split: Form + Dashboard Table */}
      <div className="ops-grid">
        {/* Left: Frontier Entry Form */}
        <div className="ops-card">
          <h2 className="ops-card-title">New Frontier Entry</h2>
          <p className="ops-card-desc">Log collection department, borrower, and report summary.</p>

          <form onSubmit={handleSubmit}>
            <div className="ops-form-group">
              <label className="ops-form-label">Entry Person Name *</label>
              <select
                required
                className="ops-form-input"
                value={entryPersonName}
                onChange={(e) => setEntryPersonName(e.target.value)}
              >
                {IN_ENTRY_MAKERS_LIST.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="ops-form-group">
              <label className="ops-form-label">Department (Collecting From) *</label>
              <select
                required
                className="ops-form-input"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              >
                {FRONTIER_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="ops-form-group">
              <label className="ops-form-label">Borrower Name *</label>
              <input
                type="text"
                required
                className="ops-form-input"
                placeholder="e.g. Rajeshwar Kisan Patil"
                value={borrowerName}
                onChange={(e) => setBorrowerName(e.target.value)}
              />
            </div>

            <div className="ops-form-group">
              <label className="ops-form-label">What was done in Report *</label>
              <textarea
                rows={4}
                required
                className="ops-form-input"
                placeholder="Describe what was completed/verified in the report..."
                value={reportWorkDone}
                onChange={(e) => setReportWorkDone(e.target.value)}
              />
            </div>

            <button type="submit" className="ops-btn-primary" disabled={submitting}>
              <Plus size={16} />
              <span>{submitting ? 'Saving Entry...' : 'Submit Frontier Entry'}</span>
            </button>
          </form>
        </div>

        {/* Right: Frontier Dashboard & Records */}
        <div className="ops-card">
          <h2 className="ops-card-title">Frontier Activity Dashboard</h2>
          <p className="ops-card-desc">Filter by collecting department or search by borrower, person, or report notes.</p>

          {/* Department Filter Pills */}
          <div className="ops-dept-pills">
            <button
              type="button"
              className={`ops-dept-pill ${deptFilter === 'all' ? 'active' : ''}`}
              onClick={() => {
                setDeptFilter('all')
                void refreshData({ department: 'all' })
              }}
            >
              All ({stats.total})
            </button>
            {FRONTIER_DEPARTMENTS.map((dept) => (
              <button
                key={dept}
                type="button"
                className={`ops-dept-pill ${deptFilter === dept ? 'active' : ''}`}
                onClick={() => {
                  setDeptFilter(dept)
                  void refreshData({ department: dept })
                }}
              >
                {dept} ({stats.deptCounts?.[dept] || 0})
              </button>
            ))}
          </div>

          {/* Search Row */}
          <form
            className="ops-filter-row"
            onSubmit={(e) => {
              e.preventDefault()
              void refreshData()
            }}
          >
            <div className="ops-search-wrap">
              <Search size={15} className="ops-search-icon" />
              <input
                type="text"
                className="ops-search-input"
                placeholder="Search by Code, Borrower, Person, or Report Work..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button type="submit" className="ops-btn-secondary" disabled={loading}>
              {loading ? 'Loading...' : 'Search'}
            </button>
          </form>

          {/* Table */}
          <div className="ops-table-wrap">
            <table className="ops-table">
              <thead>
                <tr>
                  <th>Code &amp; Time</th>
                  <th>Entry Person</th>
                  <th>Department</th>
                  <th>Borrower Name</th>
                  <th>What Was Done in Report</th>
                  {currentUser.isAdmin && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {entries.length === 0 ? (
                  <tr>
                    <td colSpan={currentUser.isAdmin ? 6 : 5} style={{ textAlign: 'center', padding: '36px', color: '#64748B' }}>
                      No frontier entries recorded yet.
                    </td>
                  </tr>
                ) : (
                  entries.map((item) => (
                    <tr key={item.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 800, color: '#2563EB' }}>{item.frontier_code}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                          {new Date(item.created_at).toLocaleString('en-IN', {
                            timeZone: 'Asia/Kolkata',
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </td>
                      <td style={{ fontWeight: 700 }}>{item.entry_person_name}</td>
                      <td>
                        <span className="ops-badge">{item.department}</span>
                      </td>
                      <td style={{ fontWeight: 700, color: '#0F172A' }}>{item.borrower_name}</td>
                      <td style={{ maxWidth: '340px', whiteSpace: 'pre-wrap', lineHeight: 1.45 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'flex-start', gap: '6px' }}>
                          <FileText size={13} style={{ color: '#64748B', marginTop: '3px', flexShrink: 0 }} />
                          <span>{item.report_work_done}</span>
                        </span>
                      </td>
                      {currentUser.isAdmin && (
                        <td>
                          <button
                            type="button"
                            className="ops-btn-secondary"
                            style={{ padding: '4px 8px', color: '#DC2626', borderColor: '#FECACA' }}
                            onClick={() => void handleDelete(item.id)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
