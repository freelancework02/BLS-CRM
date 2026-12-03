import fs from 'fs'
import path from 'path'
import { createAdminClient } from './supabase/admin'

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'ON_HOLD'

export interface TaskWatcher {
  id: string
  name: string
  team?: string
}

export interface TaskResponseItem {
  id: string
  responder_id: string
  responder_name: string
  status_update?: TaskStatus
  message: string
  created_at: string
}

export interface TaskRecord {
  id: string
  task_code: string
  title: string
  description: string
  priority: TaskPriority
  status: TaskStatus
  due_date?: string
  linked_case_code?: string
  created_by_id: string
  created_by_name: string
  assignee_id: string
  assignee_name: string
  assignee_team?: string
  watcher_ids: string[]
  watchers: TaskWatcher[]
  responses: TaskResponseItem[]
  created_at: string
  updated_at: string
}

interface TasksStoreFile {
  tasks: TaskRecord[]
}

const STORE_PATH = path.join(process.cwd(), 'data', 'tasks_store.json')

let cachedTasks: TaskRecord[] | null = null
let lastMtime = 0

function loadTasks(): TaskRecord[] {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const stats = fs.statSync(STORE_PATH)
      if (cachedTasks && stats.mtimeMs === lastMtime) {
        return cachedTasks
      }
      const raw = fs.readFileSync(STORE_PATH, 'utf-8')
      const parsed = JSON.parse(raw) as TasksStoreFile
      if (parsed && Array.isArray(parsed.tasks)) {
        cachedTasks = parsed.tasks
        lastMtime = stats.mtimeMs
        return cachedTasks
      }
    }
  } catch (err) {
    console.error('Failed to load tasks store:', err)
  }

  if (cachedTasks) return cachedTasks
  cachedTasks = []
  return cachedTasks
}

function persistTasks(tasks: TaskRecord[]) {
  try {
    const dir = path.dirname(STORE_PATH)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(STORE_PATH, JSON.stringify({ tasks }, null, 2), 'utf-8')
    cachedTasks = tasks
    lastMtime = fs.statSync(STORE_PATH).mtimeMs
  } catch (err) {
    console.error('Failed to persist tasks store:', err)
  }
}

export interface TaskQueryParams {
  viewerId: string
  isAdmin: boolean
  view?: 'all' | 'assigned_to_me' | 'watching'
  status?: string
  priority?: string
  assigneeId?: string
  search?: string
}

export function getTasksForUser(params: TaskQueryParams) {
  const all = loadTasks()

  // 1. Scope visibility: Admin sees all; employees see only tasks assigned to them or where they are a watcher
  const visible = params.isAdmin
    ? all
    : all.filter(
        (t) =>
          t.assignee_id === params.viewerId ||
          (Array.isArray(t.watcher_ids) && t.watcher_ids.includes(params.viewerId))
      )

  // Compute stats across visible tasks
  const stats = {
    total: visible.length,
    pending: visible.filter((t) => t.status === 'PENDING').length,
    inProgress: visible.filter((t) => t.status === 'IN_PROGRESS').length,
    completed: visible.filter((t) => t.status === 'COMPLETED').length,
    onHold: visible.filter((t) => t.status === 'ON_HOLD').length,
    assignedCount: visible.filter((t) => t.assignee_id === params.viewerId).length,
    watchingCount: visible.filter(
      (t) => t.assignee_id !== params.viewerId && t.watcher_ids.includes(params.viewerId)
    ).length,
  }

  // 2. Apply view & filters
  let filtered = visible

  if (params.view === 'assigned_to_me') {
    filtered = filtered.filter((t) => t.assignee_id === params.viewerId)
  } else if (params.view === 'watching') {
    filtered = filtered.filter(
      (t) => t.assignee_id !== params.viewerId && t.watcher_ids.includes(params.viewerId)
    )
  }

  if (params.status && params.status !== 'all') {
    filtered = filtered.filter((t) => t.status === params.status)
  }

  if (params.priority && params.priority !== 'all') {
    filtered = filtered.filter((t) => t.priority === params.priority)
  }

  if (params.assigneeId && params.assigneeId !== 'all') {
    filtered = filtered.filter((t) => t.assignee_id === params.assigneeId)
  }

  if (params.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase()
    filtered = filtered.filter(
      (t) =>
        t.task_code.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.assignee_name.toLowerCase().includes(q) ||
        (t.linked_case_code && t.linked_case_code.toLowerCase().includes(q))
    )
  }

  // Sort newest updated/created first
  const sorted = [...filtered].sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  )

  return { tasks: sorted, stats }
}

export function getTaskById(id: string): TaskRecord | null {
  const all = loadTasks()
  return all.find((t) => t.id === id) || null
}

export function createTask(input: {
  title: string
  description: string
  priority: TaskPriority
  due_date?: string
  linked_case_code?: string
  created_by_id: string
  created_by_name: string
  assignee_id: string
  assignee_name: string
  assignee_team?: string
  watchers: TaskWatcher[]
}): TaskRecord {
  const all = [...loadTasks()]
  const now = new Date().toISOString()
  const year = new Date().getFullYear()
  const nextSeq = all.length + 1
  const task_code = `TSK-${year}-${String(nextSeq).padStart(4, '0')}`
  const id = `tsk-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`

  // Deduplicate watchers and exclude assignee from watcher list
  const cleanWatchers = input.watchers.filter(
    (w, idx, arr) => w.id !== input.assignee_id && arr.findIndex((x) => x.id === w.id) === idx
  )

  const newTask: TaskRecord = {
    id,
    task_code,
    title: input.title.trim(),
    description: input.description.trim(),
    priority: input.priority || 'MEDIUM',
    status: 'PENDING',
    due_date: input.due_date?.trim() || '',
    linked_case_code: input.linked_case_code?.trim() || '',
    created_by_id: input.created_by_id,
    created_by_name: input.created_by_name,
    assignee_id: input.assignee_id,
    assignee_name: input.assignee_name,
    assignee_team: input.assignee_team || '',
    watcher_ids: cleanWatchers.map((w) => w.id),
    watchers: cleanWatchers,
    responses: [],
    created_at: now,
    updated_at: now,
  }

  all.unshift(newTask)
  persistTasks(all)
  return newTask
}

export function updateTask(
  id: string,
  updates: Partial<{
    title: string
    description: string
    priority: TaskPriority
    status: TaskStatus
    due_date: string
    linked_case_code: string
    assignee_id: string
    assignee_name: string
    assignee_team: string
    watchers: TaskWatcher[]
  }>
): TaskRecord | null {
  const all = [...loadTasks()]
  const idx = all.findIndex((t) => t.id === id)
  if (idx === -1) return null

  const existing = all[idx]
  const nextAssigneeId = updates.assignee_id ?? existing.assignee_id
  const nextWatchers = updates.watchers
    ? updates.watchers.filter(
        (w, i, arr) => w.id !== nextAssigneeId && arr.findIndex((x) => x.id === w.id) === i
      )
    : existing.watchers

  const updated: TaskRecord = {
    ...existing,
    ...updates,
    assignee_id: nextAssigneeId,
    watchers: nextWatchers,
    watcher_ids: nextWatchers.map((w) => w.id),
    updated_at: new Date().toISOString(),
  }

  all[idx] = updated
  persistTasks(all)
  return updated
}

export function addTaskResponse(
  id: string,
  input: {
    responder_id: string
    responder_name: string
    message: string
    status_update?: TaskStatus
  }
): TaskRecord | null {
  const all = [...loadTasks()]
  const idx = all.findIndex((t) => t.id === id)
  if (idx === -1) return null

  const existing = all[idx]
  const now = new Date().toISOString()

  const responseItem: TaskResponseItem = {
    id: `resp-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
    responder_id: input.responder_id,
    responder_name: input.responder_name,
    status_update: input.status_update,
    message: input.message.trim(),
    created_at: now,
  }

  const updated: TaskRecord = {
    ...existing,
    status: input.status_update || existing.status,
    responses: [...existing.responses, responseItem],
    updated_at: now,
  }

  all[idx] = updated
  persistTasks(all)
  return updated
}

export function deleteTask(id: string): boolean {
  const all = [...loadTasks()]
  const idx = all.findIndex((t) => t.id === id)
  if (idx === -1) return false

  all.splice(idx, 1)
  persistTasks(all)
  return true
}

// ============================================================================
// Async Supabase-backed operations (for Vercel / Multi-instance persistence)
// ============================================================================

function filterAndFormatTasks(all: TaskRecord[], params: TaskQueryParams) {
  const visible = params.isAdmin
    ? all
    : all.filter(
        (t) =>
          t.assignee_id === params.viewerId ||
          (Array.isArray(t.watcher_ids) && t.watcher_ids.includes(params.viewerId))
      )

  const stats = {
    total: visible.length,
    pending: visible.filter((t) => t.status === 'PENDING').length,
    inProgress: visible.filter((t) => t.status === 'IN_PROGRESS').length,
    completed: visible.filter((t) => t.status === 'COMPLETED').length,
    onHold: visible.filter((t) => t.status === 'ON_HOLD').length,
    assignedCount: visible.filter((t) => t.assignee_id === params.viewerId).length,
    watchingCount: visible.filter(
      (t) => t.assignee_id !== params.viewerId && t.watcher_ids.includes(params.viewerId)
    ).length,
  }

  let filtered = visible

  if (params.view === 'assigned_to_me') {
    filtered = filtered.filter((t) => t.assignee_id === params.viewerId)
  } else if (params.view === 'watching') {
    filtered = filtered.filter(
      (t) => t.assignee_id !== params.viewerId && t.watcher_ids.includes(params.viewerId)
    )
  }

  if (params.status && params.status !== 'all') {
    filtered = filtered.filter((t) => t.status === params.status)
  }

  if (params.priority && params.priority !== 'all') {
    filtered = filtered.filter((t) => t.priority === params.priority)
  }

  if (params.assigneeId && params.assigneeId !== 'all') {
    filtered = filtered.filter((t) => t.assignee_id === params.assigneeId)
  }

  if (params.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase()
    filtered = filtered.filter(
      (t) =>
        t.task_code.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.assignee_name.toLowerCase().includes(q) ||
        (t.linked_case_code && t.linked_case_code.toLowerCase().includes(q))
    )
  }

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  )

  return { tasks: sorted, stats }
}

export async function getTasksForUserAsync(params: TaskQueryParams) {
  try {
    const admin = createAdminClient()
    if (admin) {
      const { data, error } = await admin
        .from('crm_tasks')
        .select('*')
        .order('updated_at', { ascending: false })
      if (!error && Array.isArray(data)) {
        return filterAndFormatTasks(data as TaskRecord[], params)
      }
    }
  } catch {
    // fallback to local store
  }
  return getTasksForUser(params)
}

export async function getTaskByIdAsync(id: string): Promise<TaskRecord | null> {
  try {
    const admin = createAdminClient()
    if (admin) {
      const { data, error } = await admin
        .from('crm_tasks')
        .select('*')
        .eq('id', id)
        .maybeSingle()
      if (!error) {
        return (data as TaskRecord) || null
      }
    }
  } catch {
    // fallback
  }
  return getTaskById(id)
}

export async function createTaskAsync(input: Parameters<typeof createTask>[0]): Promise<TaskRecord> {
  const cleanWatchers = input.watchers.filter(
    (w, idx, arr) => w.id !== input.assignee_id && arr.findIndex((x) => x.id === w.id) === idx
  )

  try {
    const admin = createAdminClient()
    if (admin) {
      const { count } = await admin
        .from('crm_tasks')
        .select('id', { count: 'exact', head: true })
      const now = new Date().toISOString()
      const year = new Date().getFullYear()
      const nextSeq = (count || 0) + 1
      const task_code = `TSK-${year}-${String(nextSeq).padStart(4, '0')}`
      const id = `tsk-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`

      const newTask: TaskRecord = {
        id,
        task_code,
        title: input.title.trim(),
        description: input.description.trim(),
        priority: input.priority || 'MEDIUM',
        status: 'PENDING',
        due_date: input.due_date?.trim() || '',
        linked_case_code: input.linked_case_code?.trim() || '',
        created_by_id: input.created_by_id,
        created_by_name: input.created_by_name,
        assignee_id: input.assignee_id,
        assignee_name: input.assignee_name,
        assignee_team: input.assignee_team || '',
        watcher_ids: cleanWatchers.map((w) => w.id),
        watchers: cleanWatchers,
        responses: [],
        created_at: now,
        updated_at: now,
      }

      const { data, error } = await admin.from('crm_tasks').insert(newTask).select('*').single()
      if (!error && data) {
        return data as TaskRecord
      }
    }
  } catch {
    // fallback
  }
  return createTask(input)
}

export async function updateTaskAsync(
  id: string,
  updates: Parameters<typeof updateTask>[1]
): Promise<TaskRecord | null> {
  try {
    const admin = createAdminClient()
    if (admin) {
      const existing = await getTaskByIdAsync(id)
      if (!existing) return null

      const nextAssigneeId = updates.assignee_id ?? existing.assignee_id
      const nextWatchers = updates.watchers
        ? updates.watchers.filter(
            (w, i, arr) => w.id !== nextAssigneeId && arr.findIndex((x) => x.id === w.id) === i
          )
        : existing.watchers

      const payload = {
        ...updates,
        assignee_id: nextAssigneeId,
        watchers: nextWatchers,
        watcher_ids: nextWatchers.map((w) => w.id),
        updated_at: new Date().toISOString(),
      }

      const { data, error } = await admin
        .from('crm_tasks')
        .update(payload)
        .eq('id', id)
        .select('*')
        .single()
      if (!error && data) {
        return data as TaskRecord
      }
    }
  } catch {
    // fallback
  }
  return updateTask(id, updates)
}

export async function addTaskResponseAsync(
  id: string,
  input: Parameters<typeof addTaskResponse>[1]
): Promise<TaskRecord | null> {
  try {
    const admin = createAdminClient()
    if (admin) {
      const existing = await getTaskByIdAsync(id)
      if (!existing) return null

      const now = new Date().toISOString()
      const responseItem: TaskResponseItem = {
        id: `resp-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
        responder_id: input.responder_id,
        responder_name: input.responder_name,
        status_update: input.status_update,
        message: input.message.trim(),
        created_at: now,
      }

      const payload = {
        status: input.status_update || existing.status,
        responses: [...(existing.responses || []), responseItem],
        updated_at: now,
      }

      const { data, error } = await admin
        .from('crm_tasks')
        .update(payload)
        .eq('id', id)
        .select('*')
        .single()
      if (!error && data) {
        return data as TaskRecord
      }
    }
  } catch {
    // fallback
  }
  return addTaskResponse(id, input)
}

export async function deleteTaskAsync(id: string): Promise<boolean> {
  try {
    const admin = createAdminClient()
    if (admin) {
      const { error } = await admin.from('crm_tasks').delete().eq('id', id)
      if (!error) return true
    }
  } catch {
    // fallback
  }
  return deleteTask(id)
}
