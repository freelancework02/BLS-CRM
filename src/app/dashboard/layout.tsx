import { redirect } from 'next/navigation'
import { getCurrentEmployee } from '@/lib/auth'
import Sidebar from '@/components/Sidebar'
import Topbar from '@/components/Topbar'
import './layout.css'

const ROLE_LABELS: Record<string, string> = {
  SUPERADMIN:      'Super Admin',
  PROJECT_MANAGER: 'Project Manager',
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

  return (
    <div className="app-layout">
      <Sidebar />
      <Topbar
        userEmail={employee.email}
        userName={displayName}
        userRole={displayRole}
      />
      <main className="app-main" id="main-content" tabIndex={-1}>
        <div className="app-main-inner">{children}</div>
      </main>
    </div>
  )
}
