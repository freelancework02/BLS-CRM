'use client'

import React, { useState, useCallback } from 'react'
import {
  CheckSquare,
  Plus,
  Search,
  Eye,
  UserCheck,
  Send,
  Trash2,
  X,
  Clock,
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  Edit,
} from 'lucide-react'
import type { TaskPriority, TaskRecord, TaskStatus } from '@/lib/taskStore'

interface SimpleEmployee {
  id: string
  full_name: string
  team_name: string
  primary_role: string
}

interface TaskStats {
  total: number
  pending: number
  inProgress: number
  completed: number
  onHold: number
  assignedCount: number
  watchingCount: number
}

interface Props {
  initialTasks: TaskRecord[]
  initialStats: TaskStats
  employees: SimpleEmployee[]
  currentUser: {
    id: string
    full_name: string
    isAdmin: boolean
  }
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  ON_HOLD: 'On Hold',
}

export default function TasksClient({
  initialTasks,
  initialStats,
  employees,
  currentUser,
}: Props) {
  const [tasks, setTasks] = useState<TaskRecord[]>(initialTasks)
  const [stats, setStats] = useState<TaskStats>(initialStats)

  // Filters
  const [viewFilter, setViewFilter] = useState<'all' | 'assigned_to_me' | 'watching'>('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [assigneeFilter, setAssigneeFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)

  // Allocate / Edit Modal (Admin only)
  const [isAllocateOpen, setIsAllocateOpen] = useState(false)
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [formTitle, setFormTitle] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [formAssigneeId, setFormAssigneeId] = useState(employees[0]?.id || '')
  const [formWatcherIds, setFormWatcherIds] = useState<string[]>([])
  const [watcherSearch, setWatcherSearch] = useState('')
  const [formPriority, setFormPriority] = useState<TaskPriority>('MEDIUM')
  const [formDueDate, setFormDueDate] = useState('')
  const [formCaseCode, setFormCaseCode] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Detail & Response Modal
  const [selectedTask, setSelectedTask] = useState<TaskRecord | null>(null)
  const [responseMsg, setResponseMsg] = useState('')
  const [responseStatus, setResponseStatus] = useState<TaskStatus>('IN_PROGRESS')
  const [responding, setResponding] = useState(false)

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  const refreshTasks = useCallback(
    async (overrides?: {
      view?: 'all' | 'assigned_to_me' | 'watching'
      status?: string
      priority?: string
      assigneeId?: string
      q?: string
    }) => {
      setLoading(true)
      try {
        const params = new URLSearchParams()
        params.set('view', overrides?.view ?? viewFilter)
        params.set('status', overrides?.status ?? statusFilter)
        params.set('priority', overrides?.priority ?? priorityFilter)
        if (currentUser.isAdmin) {
          params.set('assigneeId', overrides?.assigneeId ?? assigneeFilter)
        }
        const qVal = overrides?.q ?? searchQuery
        if (qVal.trim()) params.set('q', qVal.trim())

        const res = await fetch(`/api/tasks?${params.toString()}`, { cache: 'no-store' })
        const data = await res.json()
        if (data.success) {
          setTasks(data.tasks)
          setStats(data.stats)
        }
      } catch {
        showToast('Failed to refresh tasks', 'error')
      } finally {
        setLoading(false)
      }
    },
    [viewFilter, statusFilter, priorityFilter, assigneeFilter, searchQuery, currentUser.isAdmin]
  )

  const openCreateModal = () => {
    setEditingTaskId(null)
    setFormTitle('')
    setFormDesc('')
    setFormAssigneeId(employees[0]?.id || '')
    setFormWatcherIds([])
    setWatcherSearch('')
    setFormPriority('MEDIUM')
    setFormDueDate('')
    setFormCaseCode('')
    setIsAllocateOpen(true)
  }

  const openEditModal = (t: TaskRecord) => {
    setEditingTaskId(t.id)
    setFormTitle(t.title)
    setFormDesc(t.description)
    setFormAssigneeId(t.assignee_id)
    setFormWatcherIds(t.watcher_ids || [])
    setWatcherSearch('')
    setFormPriority(t.priority)
    setFormDueDate(t.due_date || '')
    setFormCaseCode(t.linked_case_code || '')
    setIsAllocateOpen(true)
  }

  const toggleWatcher = (empId: string) => {
    if (empId === formAssigneeId) return
    setFormWatcherIds((prev) =>
      prev.includes(empId) ? prev.filter((id) => id !== empId) : [...prev, empId]
    )
  }

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formTitle.trim() || !formDesc.trim() || !formAssigneeId) {
      showToast('Please fill Title, Instructions, and Allocated Person.', 'error')
      return
    }

    setSubmitting(true)
    try {
      const url = editingTaskId ? `/api/tasks/${editingTaskId}` : '/api/tasks'
      const method = editingTaskId ? 'PATCH' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formTitle.trim(),
          description: formDesc.trim(),
          assignee_id: formAssigneeId,
          watcher_ids: formWatcherIds.filter((id) => id !== formAssigneeId),
          priority: formPriority,
          due_date: formDueDate,
          linked_case_code: formCaseCode.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save task')
      }

      showToast(data.message || 'Task saved successfully!')
      setIsAllocateOpen(false)
      await refreshTasks()
      if (selectedTask && data.task && selectedTask.id === data.task.id) {
        setSelectedTask(data.task)
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Error saving task', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Delete this task permanently?')) return
    try {
      const res = await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete task')
      }
      showToast('Task deleted successfully.')
      if (selectedTask?.id === taskId) setSelectedTask(null)
      await refreshTasks()
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Error deleting task', 'error')
    }
  }

  const openDetailModal = (t: TaskRecord) => {
    setSelectedTask(t)
    setResponseMsg('')
    setResponseStatus(t.status === 'PENDING' ? 'IN_PROGRESS' : t.status)
  }

  const handleSubmitResponse = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTask) return
    if (!responseMsg.trim()) {
      showToast('Please enter your response message.', 'error')
      return
    }

    setResponding(true)
    try {
      const res = await fetch(`/api/tasks/${selectedTask.id}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: responseMsg.trim(),
          status_update: responseStatus,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit response')
      }

      showToast('Response submitted successfully!')
      setResponseMsg('')
      setSelectedTask(data.task)
      await refreshTasks()
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to submit response', 'error')
    } finally {
      setResponding(false)
    }
  }

  const filteredWatcherChoices = employees.filter(
    (emp) =>
      emp.id !== formAssigneeId &&
      (emp.full_name.toLowerCase().includes(watcherSearch.toLowerCase()) ||
        emp.team_name.toLowerCase().includes(watcherSearch.toLowerCase()))
  )

  const canRespondToSelected =
    selectedTask &&
    (currentUser.isAdmin || selectedTask.assignee_id === currentUser.id)

  return (
    <div className="tasks-page">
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
      <div className="tasks-header">
        <div>
          <div className="tasks-tag">
            <CheckSquare size={13} />
            <span>{currentUser.isAdmin ? 'Admin Task Allocation Console' : 'My Allocated & Watched Tasks'}</span>
          </div>
          <h1 className="tasks-title">Task Management &amp; Allocation</h1>
          <p className="tasks-subtitle">
            {currentUser.isAdmin
              ? 'Allocate tasks to team members, assign read-only watchers, and track live responses.'
              : 'View tasks allocated to you, submit progress responses, or monitor tasks you are watching.'}
          </p>
        </div>

        {currentUser.isAdmin && (
          <button type="button" className="tasks-btn-primary" onClick={openCreateModal}>
            <Plus size={16} />
            <span>Allocate New Task</span>
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="tasks-kpi-grid">
        <div className="tasks-kpi-card">
          <div className="tasks-kpi-label">Total Visible Tasks</div>
          <div className="tasks-kpi-value">{stats.total}</div>
        </div>
        <div className="tasks-kpi-card">
          <div className="tasks-kpi-label">Pending</div>
          <div className="tasks-kpi-value" style={{ color: '#D97706' }}>{stats.pending}</div>
        </div>
        <div className="tasks-kpi-card">
          <div className="tasks-kpi-label">In Progress</div>
          <div className="tasks-kpi-value" style={{ color: '#2563EB' }}>{stats.inProgress}</div>
        </div>
        <div className="tasks-kpi-card">
          <div className="tasks-kpi-label">Completed</div>
          <div className="tasks-kpi-value" style={{ color: '#059669' }}>{stats.completed}</div>
        </div>
        <div className="tasks-kpi-card">
          <div className="tasks-kpi-label">On Hold</div>
          <div className="tasks-kpi-value" style={{ color: '#DC2626' }}>{stats.onHold}</div>
        </div>
      </div>

      {/* Role View Tabs */}
      {!currentUser.isAdmin && (
        <div className="tasks-tabs">
          <button
            type="button"
            className={`tasks-tab-btn ${viewFilter === 'all' ? 'active' : ''}`}
            onClick={() => {
              setViewFilter('all')
              void refreshTasks({ view: 'all' })
            }}
          >
            <span>All My Tasks</span>
            <span className="tasks-tab-count">{stats.total}</span>
          </button>
          <button
            type="button"
            className={`tasks-tab-btn ${viewFilter === 'assigned_to_me' ? 'active' : ''}`}
            onClick={() => {
              setViewFilter('assigned_to_me')
              void refreshTasks({ view: 'assigned_to_me' })
            }}
          >
            <UserCheck size={14} />
            <span>Allocated to Me (Respond)</span>
            <span className="tasks-tab-count">{stats.assignedCount}</span>
          </button>
          <button
            type="button"
            className={`tasks-tab-btn ${viewFilter === 'watching' ? 'active' : ''}`}
            onClick={() => {
              setViewFilter('watching')
              void refreshTasks({ view: 'watching' })
            }}
          >
            <Eye size={14} />
            <span>Watching (Read-Only)</span>
            <span className="tasks-tab-count">{stats.watchingCount}</span>
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <form
        className="tasks-filters"
        onSubmit={(e) => {
          e.preventDefault()
          void refreshTasks()
        }}
      >
        <div className="tasks-search-wrap">
          <Search size={15} className="tasks-search-icon" />
          <input
            type="text"
            className="tasks-search-input"
            placeholder="Search by Task Code, Title, Case Code, or Assignee..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          className="tasks-select"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value)
            void refreshTasks({ status: e.target.value })
          }}
        >
          <option value="all">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="ON_HOLD">On Hold</option>
        </select>

        <select
          className="tasks-select"
          value={priorityFilter}
          onChange={(e) => {
            setPriorityFilter(e.target.value)
            void refreshTasks({ priority: e.target.value })
          }}
        >
          <option value="all">All Priorities</option>
          <option value="URGENT">Urgent</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>

        {currentUser.isAdmin && (
          <select
            className="tasks-select"
            value={assigneeFilter}
            onChange={(e) => {
              setAssigneeFilter(e.target.value)
              void refreshTasks({ assigneeId: e.target.value })
            }}
          >
            <option value="all">All Allocated Persons</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.full_name} ({emp.team_name})
              </option>
            ))}
          </select>
        )}

        <button type="submit" className="tasks-btn-secondary" disabled={loading}>
          {loading ? 'Loading...' : 'Search'}
        </button>
      </form>

      {/* Tasks Table */}
      <div className="tasks-table-card">
        <div className="tasks-table-wrap">
          <table className="tasks-table">
            <thead>
              <tr>
                <th>Task Code</th>
                <th>Task &amp; Details</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Allocated To</th>
                <th>Watchers</th>
                <th>Due Date</th>
                <th>Responses</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '42px', color: '#64748B' }}>
                    {currentUser.isAdmin
                      ? 'No tasks allocated yet. Click "Allocate New Task" to assign work.'
                      : 'No tasks assigned to you or being watched by you.'}
                  </td>
                </tr>
              ) : (
                tasks.map((t) => {
                  const isAssignee = t.assignee_id === currentUser.id
                  const isWatcherOnly = !currentUser.isAdmin && !isAssignee && t.watcher_ids.includes(currentUser.id)
                  return (
                    <tr key={t.id}>
                      <td>
                        <button
                          type="button"
                          onClick={() => openDetailModal(t)}
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            color: '#2563EB',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          {t.task_code}
                        </button>
                        {!currentUser.isAdmin && (
                          <div style={{ marginTop: '4px' }}>
                            {isAssignee ? (
                              <span className="task-badge task-role-assignee">
                                <UserCheck size={11} /> Allocated
                              </span>
                            ) : isWatcherOnly ? (
                              <span className="task-badge task-role-watcher">
                                <Eye size={11} /> Watching
                              </span>
                            ) : null}
                          </div>
                        )}
                      </td>

                      <td style={{ maxWidth: '300px' }}>
                        <div style={{ fontWeight: 700, color: '#0F172A' }}>{t.title}</div>
                        <div
                          style={{
                            fontSize: '12px',
                            color: '#64748B',
                            marginTop: '2px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {t.description}
                        </div>
                        {t.linked_case_code && (
                          <div style={{ fontSize: '11px', color: '#0284C7', fontWeight: 700, marginTop: '3px' }}>
                            Case Ref: {t.linked_case_code}
                          </div>
                        )}
                      </td>

                      <td>
                        <span className={`task-badge task-priority-${t.priority}`}>{t.priority}</span>
                      </td>

                      <td>
                        <span className={`task-badge task-status-${t.status}`}>{STATUS_LABELS[t.status]}</span>
                      </td>

                      <td>
                        <div style={{ fontWeight: 700 }}>{t.assignee_name}</div>
                        {t.assignee_team && (
                          <div style={{ fontSize: '11.5px', color: '#64748B' }}>{t.assignee_team}</div>
                        )}
                      </td>

                      <td>
                        {t.watchers && t.watchers.length > 0 ? (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: '200px' }}>
                            {t.watchers.map((w) => (
                              <span key={w.id} className="task-badge task-role-watcher">
                                <Eye size={10} /> {w.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span style={{ color: '#94A3B8', fontSize: '12px' }}>None</span>
                        )}
                      </td>

                      <td style={{ whiteSpace: 'nowrap' }}>
                        {t.due_date ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12.5px' }}>
                            <Clock size={13} style={{ color: '#64748B' }} />
                            {t.due_date}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>

                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
                          <MessageSquare size={13} style={{ color: '#2563EB' }} />
                          {t.responses.length}
                        </span>
                      </td>

                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            type="button"
                            className="tasks-btn-secondary"
                            style={{ padding: '5px 10px', fontSize: '12px' }}
                            onClick={() => openDetailModal(t)}
                          >
                            {isWatcherOnly ? 'Watch' : 'Open / Respond'}
                          </button>

                          {currentUser.isAdmin && (
                            <>
                              <button
                                type="button"
                                className="tasks-btn-secondary"
                                style={{ padding: '5px 8px' }}
                                title="Edit Task"
                                onClick={() => openEditModal(t)}
                              >
                                <Edit size={13} />
                              </button>
                              <button
                                type="button"
                                className="tasks-btn-secondary"
                                style={{ padding: '5px 8px', color: '#DC2626', borderColor: '#FECACA' }}
                                title="Delete Task"
                                onClick={() => void handleDeleteTask(t.id)}
                              >
                                <Trash2 size={13} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Admin Allocate / Edit Modal */}
      {isAllocateOpen && currentUser.isAdmin && (
        <div className="tasks-modal-overlay" onClick={() => !submitting && setIsAllocateOpen(false)}>
          <div className="tasks-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="tasks-modal-header">
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>
                  {editingTaskId ? 'Edit Allocated Task' : 'Allocate New Task'}
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748B' }}>
                  Assign one person to execute &amp; respond, and optional watchers with read-only visibility.
                </p>
              </div>
              <button
                type="button"
                className="tasks-btn-secondary"
                style={{ padding: '6px' }}
                onClick={() => setIsAllocateOpen(false)}
                disabled={submitting}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveTask}>
              <div className="tasks-modal-body" style={{ maxHeight: '70vh' }}>
                <div className="tasks-form-group">
                  <label className="tasks-form-label">Task Title *</label>
                  <input
                    type="text"
                    required
                    className="tasks-form-input"
                    placeholder="e.g. Follow up with HDFC Bank for original title deed"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                  />
                </div>

                <div className="tasks-form-group">
                  <label className="tasks-form-label">Task Instructions / Full Information *</label>
                  <textarea
                    rows={3}
                    required
                    className="tasks-form-input"
                    placeholder="Provide complete task details, borrower info, or expected action..."
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                  />
                </div>

                <div className="tasks-form-grid">
                  <div className="tasks-form-group">
                    <label className="tasks-form-label">Allocate To (Action Owner) *</label>
                    <select
                      required
                      className="tasks-form-input"
                      value={formAssigneeId}
                      onChange={(e) => {
                        const nextId = e.target.value
                        setFormAssigneeId(nextId)
                        setFormWatcherIds((prev) => prev.filter((id) => id !== nextId))
                      }}
                    >
                      {employees.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.full_name} ({emp.team_name})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="tasks-form-group">
                    <label className="tasks-form-label">Priority</label>
                    <select
                      className="tasks-form-input"
                      value={formPriority}
                      onChange={(e) => setFormPriority(e.target.value as TaskPriority)}
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="URGENT">Urgent</option>
                    </select>
                  </div>

                  <div className="tasks-form-group">
                    <label className="tasks-form-label">Due Date (Optional)</label>
                    <input
                      type="date"
                      className="tasks-form-input"
                      value={formDueDate}
                      onChange={(e) => setFormDueDate(e.target.value)}
                    />
                  </div>

                  <div className="tasks-form-group">
                    <label className="tasks-form-label">Linked Case Code (Optional)</label>
                    <input
                      type="text"
                      className="tasks-form-input"
                      placeholder="e.g. DEF-261118-0123 or POS-2026-0045"
                      value={formCaseCode}
                      onChange={(e) => setFormCaseCode(e.target.value)}
                    />
                  </div>
                </div>

                <div className="tasks-form-group" style={{ marginTop: '6px' }}>
                  <label className="tasks-form-label">
                    Add Watchers (Read-Only Monitoring — {formWatcherIds.length} selected)
                  </label>
                  <input
                    type="text"
                    className="tasks-form-input"
                    style={{ marginBottom: '6px' }}
                    placeholder="Filter staff by name or team to add as watcher..."
                    value={watcherSearch}
                    onChange={(e) => setWatcherSearch(e.target.value)}
                  />
                  <div className="watchers-picker-box">
                    {filteredWatcherChoices.map((emp) => (
                      <label key={emp.id} className="watcher-option">
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <input
                            type="checkbox"
                            checked={formWatcherIds.includes(emp.id)}
                            onChange={() => toggleWatcher(emp.id)}
                          />
                          <span style={{ fontWeight: 600 }}>{emp.full_name}</span>
                        </span>
                        <span style={{ fontSize: '11.5px', color: '#64748B' }}>{emp.team_name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="tasks-modal-footer">
                <button
                  type="button"
                  className="tasks-btn-secondary"
                  onClick={() => setIsAllocateOpen(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button type="submit" className="tasks-btn-primary" disabled={submitting}>
                  {submitting
                    ? 'Saving...'
                    : editingTaskId
                    ? 'Save Task Changes'
                    : 'Allocate Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Detail & Response Modal */}
      {selectedTask && (
        <div className="tasks-modal-overlay" onClick={() => !responding && setSelectedTask(null)}>
          <div className="tasks-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="tasks-modal-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 800, color: '#2563EB' }}>
                    {selectedTask.task_code}
                  </span>
                  <span className={`task-badge task-priority-${selectedTask.priority}`}>
                    {selectedTask.priority}
                  </span>
                  <span className={`task-badge task-status-${selectedTask.status}`}>
                    {STATUS_LABELS[selectedTask.status]}
                  </span>
                </div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>
                  {selectedTask.title}
                </h3>
              </div>

              <button
                type="button"
                className="tasks-btn-secondary"
                style={{ padding: '6px' }}
                onClick={() => setSelectedTask(null)}
                disabled={responding}
              >
                <X size={16} />
              </button>
            </div>

            <div className="tasks-modal-body" style={{ maxHeight: '72vh' }}>
              <div className="task-detail-box">
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                    gap: '12px',
                    marginBottom: '14px',
                    paddingBottom: '12px',
                    borderBottom: '1px solid #F1F5F9',
                    fontSize: '12.5px',
                  }}
                >
                  <div>
                    <div style={{ color: '#64748B', fontWeight: 700 }}>Allocated By</div>
                    <div style={{ fontWeight: 700, marginTop: '2px' }}>{selectedTask.created_by_name}</div>
                  </div>
                  <div>
                    <div style={{ color: '#64748B', fontWeight: 700 }}>Allocated To</div>
                    <div style={{ fontWeight: 700, color: '#1D4ED8', marginTop: '2px' }}>
                      {selectedTask.assignee_name}{' '}
                      {selectedTask.assignee_team ? `(${selectedTask.assignee_team})` : ''}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: '#64748B', fontWeight: 700 }}>Due Date</div>
                    <div style={{ fontWeight: 700, marginTop: '2px' }}>{selectedTask.due_date || '—'}</div>
                  </div>
                  <div>
                    <div style={{ color: '#64748B', fontWeight: 700 }}>Linked Case Code</div>
                    <div style={{ fontWeight: 700, marginTop: '2px' }}>
                      {selectedTask.linked_case_code || '—'}
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', marginBottom: '4px' }}>
                  Task Instructions &amp; Information
                </div>
                <div style={{ fontSize: '13.5px', color: '#0F172A', whiteSpace: 'pre-wrap', lineHeight: 1.55 }}>
                  {selectedTask.description}
                </div>

                <div style={{ marginTop: '14px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', marginBottom: '6px' }}>
                    Watchers (Read-Only)
                  </div>
                  {selectedTask.watchers && selectedTask.watchers.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {selectedTask.watchers.map((w) => (
                        <span key={w.id} className="task-badge task-role-watcher">
                          <Eye size={11} /> {w.name} {w.team ? `(${w.team})` : ''}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span style={{ fontSize: '12.5px', color: '#94A3B8' }}>No watchers assigned</span>
                  )}
                </div>
              </div>

              {/* Response Timeline */}
              <div style={{ marginBottom: '16px' }}>
                <h4 style={{ margin: '0 0 10px', fontSize: '13.5px', fontWeight: 800, color: '#334155' }}>
                  Activity &amp; Responses ({selectedTask.responses.length})
                </h4>
                {selectedTask.responses.length === 0 ? (
                  <div
                    style={{
                      background: '#FFFFFF',
                      border: '1px dashed #CBD5E1',
                      borderRadius: '8px',
                      padding: '16px',
                      textAlign: 'center',
                      fontSize: '13px',
                      color: '#64748B',
                    }}
                  >
                    No responses submitted yet.
                  </div>
                ) : (
                  selectedTask.responses.map((r) => (
                    <div key={r.id} className="task-timeline-item">
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '6px',
                          flexWrap: 'wrap',
                          gap: '6px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 700, fontSize: '13px', color: '#0F172A' }}>
                            {r.responder_name}
                          </span>
                          {r.status_update && (
                            <span className={`task-badge task-status-${r.status_update}`}>
                              Updated to {STATUS_LABELS[r.status_update]}
                            </span>
                          )}
                        </div>
                        <span style={{ fontSize: '11.5px', color: '#64748B' }}>
                          {new Date(r.created_at).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div style={{ fontSize: '13.5px', color: '#1E293B', whiteSpace: 'pre-wrap' }}>
                        {r.message}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Submit Response (Assignee or Admin only) vs Watcher Read-Only Banner */}
              {canRespondToSelected ? (
                <form
                  onSubmit={handleSubmitResponse}
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '10px',
                    padding: '16px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <CheckCircle2 size={15} style={{ color: '#2563EB' }} />
                      Submit Your Response
                    </span>
                    <select
                      className="tasks-select"
                      value={responseStatus}
                      onChange={(e) => setResponseStatus(e.target.value as TaskStatus)}
                    >
                      <option value="IN_PROGRESS">Mark as In Progress</option>
                      <option value="COMPLETED">Mark as Completed</option>
                      <option value="ON_HOLD">Mark as On Hold</option>
                      <option value="PENDING">Keep Pending</option>
                    </select>
                  </div>

                  <textarea
                    rows={3}
                    required
                    className="tasks-form-input"
                    placeholder="Write your update, completion note, or reason for hold..."
                    value={responseMsg}
                    onChange={(e) => setResponseMsg(e.target.value)}
                  />

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                    <button type="submit" className="tasks-btn-primary" disabled={responding}>
                      <Send size={14} />
                      <span>{responding ? 'Submitting...' : 'Submit Response'}</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="watcher-readonly-banner">
                  <AlertCircle size={18} />
                  <span>
                    Watcher Mode (Read-Only): You can view all task details and submitted responses,
                    but only the allocated person ({selectedTask.assignee_name}) or Admin can submit responses.
                  </span>
                </div>
              )}
            </div>

            <div className="tasks-modal-footer">
              <button
                type="button"
                className="tasks-btn-secondary"
                onClick={() => setSelectedTask(null)}
                disabled={responding}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
