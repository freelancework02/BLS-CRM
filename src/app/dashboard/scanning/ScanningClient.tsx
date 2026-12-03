'use client'

import React, { useState, useCallback } from 'react'
import { ScanLine, Plus, Search, Trash2, FileCheck } from 'lucide-react'
import { IN_ENTRY_MAKERS_LIST } from '@/lib/formOptions'
import type { ScanningEntry } from '@/lib/scanningStore'

const SCANNING_DEPARTMENTS = [
  'Defenders',
  'Spartans',
  'Attorney in Action',
  'Management',
  'Courts',
  'Office & Admin',
]

interface ScanningStats {
  totalScans: number
  totalDocuments: number
  todayScans: number
  todayDocuments: number
  deptDocs: Record<string, number>
  deptScans: Record<string, number>
  personDocs: Record<string, number>
}

interface Props {
  initialEntries: ScanningEntry[]
  initialStats: ScanningStats
  currentUser: {
    full_name: string
    team_name: string
    isAdmin: boolean
  }
}

export default function ScanningClient({ initialEntries, initialStats, currentUser }: Props) {
  const [entries, setEntries] = useState<ScanningEntry[]>(initialEntries)
  const [stats, setStats] = useState<ScanningStats>(initialStats)

  const defaultPerson = IN_ENTRY_MAKERS_LIST.includes(currentUser.full_name)
    ? currentUser.full_name
    : IN_ENTRY_MAKERS_LIST[0] || 'Aarti Chauhan'
  const defaultDept = SCANNING_DEPARTMENTS.includes(currentUser.team_name)
    ? currentUser.team_name
    : 'Defenders'

  // Form state
  const [entryPersonName, setEntryPersonName] = useState(defaultPerson)
  const [department, setDepartment] = useState(defaultDept)
  const [documentName, setDocumentName] = useState('')
  const [documentsScanned, setDocumentsScanned] = useState('1')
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

        const res = await fetch(`/api/scanning?${params.toString()}`, { cache: 'no-store' })
        const data = await res.json()
        if (data.success) {
          setEntries(data.entries)
          setStats(data.stats)
        }
      } catch {
        showToast('Failed to refresh scanning dashboard', 'error')
      } finally {
        setLoading(false)
      }
    },
    [deptFilter, searchQuery]
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const count = Number(documentsScanned)
    if (!documentName.trim() || !count || count < 1) {
      showToast('Please enter Document Name and valid document count (>= 1).', 'error')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/scanning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entry_person_name: entryPersonName,
          department,
          document_name: documentName.trim(),
          documents_scanned: count,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save scanning log')
      }

      showToast(data.message || 'Scanning entry saved!')
      setDocumentName('')
      setDocumentsScanned('1')
      await refreshData()
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Error saving scanning entry', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this scanning entry?')) return
    try {
      const res = await fetch(`/api/scanning/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.error || 'Delete failed')
      showToast('Scanning entry deleted.')
      await refreshData()
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to delete', 'error')
    }
  }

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
            <ScanLine size={13} />
            <span>Document Digitization &amp; Scanning</span>
          </div>
          <h1 className="ops-title">Scanning Section &amp; Dashboard</h1>
          <p className="ops-subtitle">
            Log scanned documents by department, track total document volume, and monitor daily scanning output.
          </p>
        </div>
      </div>

      {/* Dashboard KPI Strip */}
      <div className="ops-kpi-grid">
        <div className="ops-kpi-card">
          <div className="ops-kpi-label">Total Scan Entries</div>
          <div className="ops-kpi-value">{stats.totalScans}</div>
        </div>
        <div className="ops-kpi-card">
          <div className="ops-kpi-label">Total Documents Scanned</div>
          <div className="ops-kpi-value" style={{ color: '#2563EB' }}>{stats.totalDocuments.toLocaleString()}</div>
        </div>
        <div className="ops-kpi-card">
          <div className="ops-kpi-label">Today&apos;s Scan Logs</div>
          <div className="ops-kpi-value" style={{ color: '#7C3AED' }}>{stats.todayScans}</div>
        </div>
        <div className="ops-kpi-card">
          <div className="ops-kpi-label">Today&apos;s Docs Scanned</div>
          <div className="ops-kpi-value" style={{ color: '#059669' }}>{stats.todayDocuments.toLocaleString()}</div>
        </div>
      </div>

      {/* Main Split: Scanning Form + Dashboard Table */}
      <div className="ops-grid">
        {/* Left: Scanning Form */}
        <div className="ops-card">
          <h2 className="ops-card-title">Scanning Entry Form</h2>
          <p className="ops-card-desc">Record person, document department, document name, and scan count.</p>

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
              <label className="ops-form-label">Department of the Document *</label>
              <select
                required
                className="ops-form-input"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              >
                {SCANNING_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="ops-form-group">
              <label className="ops-form-label">Document Name *</label>
              <input
                type="text"
                required
                className="ops-form-input"
                placeholder="e.g. Sale Deed, 7/12 Extract, Index II"
                value={documentName}
                onChange={(e) => setDocumentName(e.target.value)}
              />
            </div>

            <div className="ops-form-group">
              <label className="ops-form-label">How Many Documents Scanned *</label>
              <input
                type="number"
                min={1}
                required
                className="ops-form-input"
                placeholder="e.g. 12"
                value={documentsScanned}
                onChange={(e) => setDocumentsScanned(e.target.value)}
              />
            </div>

            <button type="submit" className="ops-btn-primary" disabled={submitting}>
              <Plus size={16} />
              <span>{submitting ? 'Saving Scan...' : 'Submit Scanning Entry'}</span>
            </button>
          </form>
        </div>

        {/* Right: Scanning Dashboard & Records */}
        <div className="ops-card">
          <h2 className="ops-card-title">Scanning Activity Dashboard</h2>
          <p className="ops-card-desc">Department-wise scanned document totals and searchable log.</p>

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
              All ({stats.totalDocuments} docs)
            </button>
            {SCANNING_DEPARTMENTS.map((dept) => (
              <button
                key={dept}
                type="button"
                className={`ops-dept-pill ${deptFilter === dept ? 'active' : ''}`}
                onClick={() => {
                  setDeptFilter(dept)
                  void refreshData({ department: dept })
                }}
              >
                {dept} ({stats.deptDocs?.[dept] || 0} docs)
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
                placeholder="Search by Scan Code, Document Name, Person, or Dept..."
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
                  <th>Scan Code &amp; Time</th>
                  <th>Entry Person</th>
                  <th>Document Department</th>
                  <th>Document Name</th>
                  <th>Docs Scanned</th>
                  {currentUser.isAdmin && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {entries.length === 0 ? (
                  <tr>
                    <td colSpan={currentUser.isAdmin ? 6 : 5} style={{ textAlign: 'center', padding: '36px', color: '#64748B' }}>
                      No scanning entries recorded yet.
                    </td>
                  </tr>
                ) : (
                  entries.map((item) => (
                    <tr key={item.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 800, color: '#2563EB' }}>{item.scan_code}</div>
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
                      <td style={{ fontWeight: 700, color: '#0F172A' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <FileCheck size={14} style={{ color: '#059669' }} />
                          <span>{item.document_name}</span>
                        </span>
                      </td>
                      <td>
                        <span
                          style={{
                            display: 'inline-flex',
                            padding: '3px 10px',
                            borderRadius: '999px',
                            background: '#ECFDF5',
                            color: '#065F46',
                            fontWeight: 800,
                            fontSize: '12px',
                          }}
                        >
                          {item.documents_scanned} docs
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
