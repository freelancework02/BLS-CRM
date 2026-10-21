'use client'

import React, { useState } from 'react'
import Sidebar from '@/components/Sidebar'
import Topbar from '@/components/Topbar'
import { CompanyEntity } from '@/lib/masterTypes'

interface DashboardLayoutClientProps {
  userEmail: string
  userName: string
  userRole: string
  primaryRole?: string
  workspace?: string
  teamName?: string | null
  teamCode?: string | null
  allowedMenus?: string[]
  allowedCompanies?: CompanyEntity[]
  activeCompany?: CompanyEntity
  children: React.ReactNode
}

export default function DashboardLayoutClient({
  userEmail,
  userName,
  userRole,
  primaryRole = 'SUPERADMIN',
  workspace = 'SUPERADMIN',
  teamName,
  teamCode,
  allowedMenus,
  allowedCompanies = ['BLS_LLP', 'BLS_ENFORCEMENT'],
  activeCompany = 'BLS_LLP',
  children,
}: DashboardLayoutClientProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [currentCompany, setCurrentCompany] = useState<CompanyEntity>(activeCompany)

  React.useEffect(() => {
    setCurrentCompany(activeCompany)
  }, [activeCompany])

  const handleCompanyChange = (newCompany: CompanyEntity) => {
    setCurrentCompany(newCompany)
  }

  return (
    <div className={`app-layout company-${currentCompany.toLowerCase()}`}>
      <React.Suspense fallback={null}>
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          userEmail={userEmail}
          userName={userName}
          userRole={userRole}
          primaryRole={primaryRole}
          workspace={workspace}
          teamName={teamName}
          teamCode={teamCode}
          allowedMenus={allowedMenus}
          activeCompany={currentCompany}
        />
      </React.Suspense>
      <Topbar
        userEmail={userEmail}
        userName={userName}
        userRole={userRole}
        primaryRole={primaryRole}
        workspace={workspace}
        teamName={teamName}
        allowedCompanies={allowedCompanies}
        activeCompany={currentCompany}
        onCompanyChange={handleCompanyChange}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
      />
      <main className="app-main" id="main-content" tabIndex={-1}>
        <div className="app-main-inner">{children}</div>
      </main>
    </div>
  )
}
