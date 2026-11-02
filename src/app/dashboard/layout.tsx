import { redirect } from 'next/navigation'
import { getCurrentEmployee } from '@/lib/auth'
import DashboardLayoutClient from '@/components/DashboardLayoutClient'
import './layout.css'

const ROLE_LABELS: Record<string, string> = {
  SUPERADMIN:      'Admin',
  PROJECT_MANAGER: 'Team Leader',
  ADVOCATE:        'Advocate',
  ENTRY_OPERATOR:  'Entry Operator',
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const employee = await getCurrentEmployee()

  if (!employee) {
    redirect('/login')
  }

  const displayName = employee.full_name || employee.username || 'Staff'
  const displayRole = ROLE_LABELS[employee.primary_role] || employee.primary_role || 'Staff'
  const teamName = employee.team_name || employee.teams?.[0]?.name || (employee.primary_role === 'PROJECT_MANAGER' || employee.primary_role === 'ADVOCATE' ? 'Defenders' : null)
  const teamCode = employee.team_code || employee.teams?.[0]?.code || (teamName === 'Spartans' ? 'SPT' : teamName === 'Attorney in Action' ? 'AIA' : teamName === 'Management' ? 'MGT' : teamName === 'Defenders' ? 'DEF' : null)

  return (
    <DashboardLayoutClient
      userEmail={employee.email || 'user@bls.com'}
      userName={displayName}
      userRole={displayRole}
      primaryRole={employee.primary_role}
      workspace={employee.workspace}
      teamName={teamName}
      teamCode={teamCode}
      allowedMenus={employee.allowed_menus}
      allowedCompanies={employee.allowed_companies || ['BLS_LLP', 'BLS_ENFORCEMENT']}
      activeCompany={employee.active_company || 'BLS_LLP'}
    >
      {children}
    </DashboardLayoutClient>
  )
}
