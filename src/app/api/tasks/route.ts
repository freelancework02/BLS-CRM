import { NextRequest, NextResponse } from 'next/server'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'
import { getEmployeeById } from '@/lib/employeeStore'
import {
  createTaskAsync,
  getTasksForUserAsync,
  TaskPriority,
  TaskWatcher,
} from '@/lib/taskStore'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const employee = await getCurrentEmployee()
    if (!employee) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const view = (searchParams.get('view') || 'all') as 'all' | 'assigned_to_me' | 'watching'
    const status = searchParams.get('status') || 'all'
    const priority = searchParams.get('priority') || 'all'
    const assigneeId = searchParams.get('assigneeId') || 'all'
    const search = searchParams.get('q') || ''

    const admin = isSuperAdmin(employee)
    const result = await getTasksForUserAsync({
      viewerId: employee.employee_id,
      isAdmin: admin,
      view,
      status,
      priority,
      assigneeId: admin ? assigneeId : 'all',
      search,
    })

    return NextResponse.json({
      success: true,
      ...result,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch tasks'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const employee = await getCurrentEmployee()
    if (!isSuperAdmin(employee)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Admin can allocate tasks' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const {
      title,
      description,
      priority = 'MEDIUM',
      due_date = '',
      linked_case_code = '',
      assignee_id,
      watcher_ids = [],
    } = body

    if (!title?.trim() || !description?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Task Title and Description are required.' },
        { status: 400 }
      )
    }

    if (!assignee_id) {
      return NextResponse.json(
        { success: false, error: 'Please select an employee to allocate this task to.' },
        { status: 400 }
      )
    }

    const assignee = getEmployeeById(String(assignee_id))
    if (!assignee) {
      return NextResponse.json(
        { success: false, error: 'Selected assignee employee not found.' },
        { status: 404 }
      )
    }

    const watchers: TaskWatcher[] = []
    if (Array.isArray(watcher_ids)) {
      for (const wId of watcher_ids) {
        const emp = getEmployeeById(String(wId))
        if (emp && emp.id !== assignee.id) {
          watchers.push({
            id: emp.id,
            name: emp.full_name,
            team: emp.team_name,
          })
        }
      }
    }

    const validPriorities: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']
    const safePriority: TaskPriority = validPriorities.includes(priority) ? priority : 'MEDIUM'

    const newTask = await createTaskAsync({
      title,
      description,
      priority: safePriority,
      due_date,
      linked_case_code,
      created_by_id: employee!.employee_id,
      created_by_name: employee!.full_name || 'BLS Admin',
      assignee_id: assignee.id,
      assignee_name: assignee.full_name,
      assignee_team: assignee.team_name,
      watchers,
    })

    return NextResponse.json({
      success: true,
      task: newTask,
      message: `Task ${newTask.task_code} allocated to ${assignee.full_name}.`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to create task'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
