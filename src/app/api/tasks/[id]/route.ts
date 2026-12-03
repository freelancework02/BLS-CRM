import { NextRequest, NextResponse } from 'next/server'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'
import { getEmployeeById } from '@/lib/employeeStore'
import {
  deleteTaskAsync,
  getTaskByIdAsync,
  TaskPriority,
  TaskStatus,
  TaskWatcher,
  updateTaskAsync,
} from '@/lib/taskStore'

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const employee = await getCurrentEmployee()
    if (!employee) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await context.params
    const task = await getTaskByIdAsync(id)
    if (!task) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 })
    }

    const admin = isSuperAdmin(employee)
    const isAssignee = task.assignee_id === employee.employee_id
    const isWatcher = task.watcher_ids.includes(employee.employee_id)

    if (!admin && !isAssignee && !isWatcher) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json({ success: true, task })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to load task'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const employee = await getCurrentEmployee()
    if (!isSuperAdmin(employee)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Admin can edit task details' },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const body = await request.json()

    const updates: Parameters<typeof updateTaskAsync>[1] = {}
    if (typeof body.title === 'string' && body.title.trim()) updates.title = body.title.trim()
    if (typeof body.description === 'string' && body.description.trim()) updates.description = body.description.trim()
    if (typeof body.due_date === 'string') updates.due_date = body.due_date.trim()
    if (typeof body.linked_case_code === 'string') updates.linked_case_code = body.linked_case_code.trim()

    if (['LOW', 'MEDIUM', 'HIGH', 'URGENT'].includes(body.priority)) {
      updates.priority = body.priority as TaskPriority
    }
    if (['PENDING', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD'].includes(body.status)) {
      updates.status = body.status as TaskStatus
    }

    if (body.assignee_id) {
      const assignee = getEmployeeById(String(body.assignee_id))
      if (!assignee) {
        return NextResponse.json({ success: false, error: 'Assignee not found' }, { status: 404 })
      }
      updates.assignee_id = assignee.id
      updates.assignee_name = assignee.full_name
      updates.assignee_team = assignee.team_name
    }

    if (Array.isArray(body.watcher_ids)) {
      const watchers: TaskWatcher[] = []
      for (const wId of body.watcher_ids) {
        const emp = getEmployeeById(String(wId))
        if (emp) {
          watchers.push({ id: emp.id, name: emp.full_name, team: emp.team_name })
        }
      }
      updates.watchers = watchers
    }

    const updated = await updateTaskAsync(id, updates)
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      task: updated,
      message: `Task ${updated.task_code} updated successfully.`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to update task'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const employee = await getCurrentEmployee()
    if (!isSuperAdmin(employee)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Admin can delete tasks' },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const deleted = await deleteTaskAsync(id)
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, message: 'Task deleted successfully.' })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete task'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
