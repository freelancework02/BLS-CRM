import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'
import { getEmployees } from '@/lib/employeeStore'
import { getTasksForUserAsync } from '@/lib/taskStore'
import TasksClient from './TasksClient'
import './tasks.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Task Management & Allocation — BLS Legal CRM',
  description: 'Allocate tasks to team members, assign read-only watchers, and track live responses.',
}

export default async function TasksPage() {
  const employee = await getCurrentEmployee()
  if (!employee) {
    redirect('/login')
  }

  const admin = isSuperAdmin(employee)
  const initialData = await getTasksForUserAsync({
    viewerId: employee.employee_id,
    isAdmin: admin,
    view: 'all',
  })

  // Sanitized active employees list for allocation & watcher selection
  const activeEmployees = getEmployees({ status: 'ACTIVE' })
    .filter((e) => e.primary_role !== 'SUPERADMIN')
    .map((e) => ({
      id: e.id,
      full_name: e.full_name,
      team_name: e.team_name || 'General',
      primary_role: e.primary_role,
    }))
    .sort((a, b) => a.full_name.localeCompare(b.full_name))

  return (
    <TasksClient
      initialTasks={initialData.tasks}
      initialStats={initialData.stats}
      employees={activeEmployees}
      currentUser={{
        id: employee.employee_id,
        full_name: employee.full_name,
        isAdmin: admin,
      }}
    />
  )
}
