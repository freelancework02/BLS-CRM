import { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'
import { getDepartments, getDepartmentStats } from '@/lib/masterStore'
import DepartmentManagementClient from './DepartmentManagementClient'

export const metadata: Metadata = {
  title: 'Department Management — BLS Legal CRM',
  description: 'Manage legal practice departments, operational teams, and member assignments.',
}

export default async function DepartmentsPage() {
  const employee = await getCurrentEmployee()

  if (!employee) {
    redirect('/login')
  }

  // RBAC: Only SuperAdmin / Admin has access to Master Management
  if (!isSuperAdmin(employee)) {
    redirect('/dashboard')
  }

  const initialDepartments = getDepartments()
  const initialStats = getDepartmentStats()

  return (
    <DepartmentManagementClient
      initialDepartments={initialDepartments}
      initialStats={initialStats}
    />
  )
}
