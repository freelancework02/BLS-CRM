import { NextRequest, NextResponse } from 'next/server'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'
import { addTaskResponseAsync, getTaskByIdAsync, TaskStatus } from '@/lib/taskStore'

export async function POST(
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

    // Watchers are strictly read-only and CANNOT submit responses
    if (!admin && !isAssignee) {
      return NextResponse.json(
        {
          success: false,
          error: 'Forbidden: Watchers have read-only access and cannot submit responses.',
        },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { message, status_update } = body

    if (!message?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Response message is required.' },
        { status: 400 }
      )
    }

    const validStatuses: TaskStatus[] = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD']
    const safeStatus = validStatuses.includes(status_update) ? (status_update as TaskStatus) : undefined

    const updated = await addTaskResponseAsync(id, {
      responder_id: employee.employee_id,
      responder_name: employee.full_name || employee.username,
      message,
      status_update: safeStatus,
    })

    return NextResponse.json({
      success: true,
      task: updated,
      message: 'Response submitted successfully.',
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to submit response'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
