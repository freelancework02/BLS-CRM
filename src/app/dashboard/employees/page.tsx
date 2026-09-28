import { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'
import { getEmployees, getEmployeeStats } from '@/lib/employeeStore'
import { getDepartments } from '@/lib/masterStore'
import EmployeeManagementClient from './EmployeeManagementClient'

export const metadata: Metadata = {
  title: 'Employee & User Master — BLS Legal CRM',
  description: 'Manage employee logins, assign passwords, configure RBAC roles, and set sidebar menu permissions.',
}

export default async function EmployeesPage() {
  const employee = await getCurrentEmployee()

  if (!employee) {
    redirect('/login')
  }

  // RBAC: Only SuperAdmin / Admin has access to Employee Master
  if (!isSuperAdmin(employee)) {
    redirect('/dashboard')
  }

  const initialEmployees = getEmployees()
  const initialStats = getEmployeeStats()
  const departments = getDepartments()
  const departmentsList = departments.map((d) => d.name)

  return (
    <EmployeeManagementClient
      initialEmployees={initialEmployees}
      initialStats={initialStats}
      departmentsList={departmentsList.length > 0 ? departmentsList : ['Defenders', 'Spartans', 'Attorney in Action', 'Management', 'Courts', 'Office & Admin']}
    />
  )
}
