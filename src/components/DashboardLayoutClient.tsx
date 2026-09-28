'use client'

import React, { useState } from 'react'
import Sidebar from '@/components/Sidebar'
import Topbar from '@/components/Topbar'

interface DashboardLayoutClientProps {
  userEmail: string
  userName: string
  userRole: string
  primaryRole?: string
  workspace?: string
  teamName?: string | null
  teamCode?: string | null
  allowedMenus?: string[]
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
  children,
}: DashboardLayoutClientProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="app-layout">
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
      />
      <Topbar
        userEmail={userEmail}
        userName={userName}
        userRole={userRole}
        primaryRole={primaryRole}
        workspace={workspace}
        teamName={teamName}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
      />
      <main className="app-main" id="main-content" tabIndex={-1}>
        <div className="app-main-inner">{children}</div>
      </main>
    </div>
  )
}
