import { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentEmployee } from '@/lib/auth'
import { getEmployeeById, getEmployeeByIdentifier } from '@/lib/employeeStore'
import ProfileClient from './ProfileClient'

export const metadata: Metadata = {
  title: 'My Profile & Security — BLS Legal CRM',
  description: 'Manage your account password, security credentials, and profile information.',
}

export default async function ProfilePage() {
  const current = await getCurrentEmployee()

  if (!current) {
    redirect('/login')
  }

  // Look up full employee record from persistent store
  let empRecord = getEmployeeById(current.employee_id)
  if (!empRecord) {
    empRecord = getEmployeeByIdentifier(current.username)
  }

  const profileData = empRecord
    ? {
        id: empRecord.id,
        emp_code: empRecord.emp_code,
        full_name: empRecord.full_name,
        username: empRecord.username,
        email: empRecord.email,
        mobile: empRecord.mobile,
        primary_role: empRecord.primary_role,
        workspace: empRecord.workspace,
        team_name: empRecord.team_name,
        role_in_team: empRecord.role_in_team,
        allowed_menus: empRecord.allowed_menus,
        status: empRecord.status,
        created_at: empRecord.created_at,
      }
    : {
        id: current.employee_id,
        emp_code: current.emp_code || 'BLS-000',
        full_name: current.full_name,
        username: current.username,
        email: current.email,
        mobile: '',
        primary_role: current.primary_role,
        workspace: current.workspace,
        team_name: current.teams?.[0]?.name || 'Management',
        role_in_team: current.teams?.[0]?.role_in_team || 'MEMBER',
        allowed_menus: current.allowed_menus || ['*'],
        status: 'ACTIVE',
      }

  return <ProfileClient initialProfile={profileData} />
}
