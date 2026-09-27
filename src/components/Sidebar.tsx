'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  PlusCircle,
  Send,
  FolderDown,
  FolderUp,
  Layers,
  Gavel,
  Shield,
  Swords,
  Scale,
  Building2,
  Landmark,
  FileSpreadsheet,
  Wallet,
  X,
  Sparkles,
  CheckCircle2
} from 'lucide-react'
import './Sidebar.css'

interface NavItem {
  label: string
  icon: React.ComponentType<{ className?: string; size?: number }>
  href: string
  badge?: number | string
  badgeType?: 'default' | 'danger' | 'success' | 'warning'
}

interface NavSection {
  title: string
  items: NavItem[]
}

const navSections: NavSection[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
    ],
  },
  {
    title: 'Quick Actions',
    items: [
      { label: 'New In Entry', icon: PlusCircle, href: '/dashboard/in-entries/new', badge: 'Form', badgeType: 'warning' },
      { label: 'New Out Entry', icon: Send, href: '/dashboard/out-entries/new', badge: 'Form', badgeType: 'danger' },
    ],
  },
  {
    title: 'Master Data & Entries',
    items: [
      { label: 'In Entry', icon: FolderDown, href: '/dashboard/in-entries', badge: '5.6K' },
      { label: 'Out Entry', icon: FolderUp, href: '/dashboard/out-entries', badge: '5.1K' },
      { label: 'In & Out Master', icon: Layers, href: '/dashboard/combined', badge: '360°', badgeType: 'success' },
      { label: 'Daily Cash Diary', icon: Wallet, href: '/dashboard/cash-diary', badge: 'Cash', badgeType: 'warning' },
      { label: 'Court Drafts', icon: Gavel, href: '/dashboard/court-drafts' },
    ],
  },
  {
    title: 'Operational Teams',
    items: [
      { label: 'Defenders', icon: Shield, href: '/dashboard/in-entries?team=Defenders' },
      { label: 'Spartans', icon: Swords, href: '/dashboard/in-entries?team=Spartans' },
      { label: 'Attorney in Action', icon: Scale, href: '/dashboard/in-entries?team=Attorney+in+Action' },
      { label: 'Management', icon: Building2, href: '/dashboard/in-entries?team=Management' },
    ],
  },
  {
    title: 'Analytics & Reports',
    items: [
      { label: 'Bank Wise Reports', icon: FileSpreadsheet, href: '/dashboard/bank-reports', badge: 'Export', badgeType: 'success' },
      { label: 'Bank Analytics', icon: Landmark, href: '/dashboard/bank-analytics' },
    ],
  },
]

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
  userEmail?: string
  userName?: string
  userRole?: string
  primaryRole?: string
  workspace?: string
  teamName?: string | null
  teamCode?: string | null
}

export default function Sidebar({
  isOpen = false,
  onClose,
  userEmail,
  userName: propUserName,
  userRole: propUserRole,
  primaryRole = 'SUPERADMIN',
  workspace = 'SUPERADMIN',
  teamName = 'Defenders',
  teamCode = 'DEF',
}: SidebarProps) {
  const pathname = usePathname()
  const [sessionUser, setSessionUser] = useState<{ full_name?: string; primary_role?: string; workspace?: string } | null>(null)

  useEffect(() => {
    try {
      const stored = localStorage.getItem('bls_session')
      if (stored) {
        setSessionUser(JSON.parse(stored))
      }
    } catch {
      // fallback
    }
  }, [pathname])

  const userName = propUserName || sessionUser?.full_name || 'Legal Admin'
  const userRole = propUserRole || sessionUser?.primary_role || 'Admin'
  const roleUpper = (primaryRole || sessionUser?.workspace || sessionUser?.primary_role || 'SUPERADMIN').toUpperCase()

  const initials = userName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  // Dynamic Navigation Sections based on Role
  const getNavSections = (): NavSection[] => {
    if (roleUpper === 'PROJECT_MANAGER') {
      return [
        {
          title: 'Defenders Team Leader',
          items: [
            { label: 'Defenders Dashboard', icon: LayoutDashboard, href: '/dashboard' },
          ],
        },
        {
          title: 'Quick Operations',
          items: [
            { label: 'New In Entry', icon: PlusCircle, href: '/dashboard/in-entries/new', badge: 'Form', badgeType: 'warning' },
            { label: 'New Out Entry', icon: Send, href: '/dashboard/out-entries/new', badge: 'Form', badgeType: 'danger' },
          ],
        },
        {
          title: 'Defenders Master Data',
          items: [
            { label: 'In Entry (DEF)', icon: FolderDown, href: '/dashboard/in-entries', badge: '2.0K', badgeType: 'default' },
            { label: 'Out Entry (DEF)', icon: FolderUp, href: '/dashboard/out-entries', badge: '1.6K', badgeType: 'default' },
            { label: 'In & Out Master', icon: Layers, href: '/dashboard/combined', badge: '360°', badgeType: 'success' },
            { label: 'Daily Cash Diary', icon: Wallet, href: '/dashboard/cash-diary', badge: 'Cash', badgeType: 'warning' },
          ],
        },
        {
          title: 'Team & Advocates',
          items: [
            { label: 'Defenders Team', icon: Shield, href: '/dashboard/in-entries?team=Defenders', badge: '9 Adv', badgeType: 'warning' },
          ],
        },
        {
          title: 'Analytics & Reports',
          items: [
            { label: 'Bank Wise Reports', icon: FileSpreadsheet, href: '/dashboard/bank-reports', badge: 'Export', badgeType: 'success' },
            { label: 'Bank Analytics', icon: Landmark, href: '/dashboard/bank-analytics' },
          ],
        },
      ]
    }

    if (roleUpper === 'ADVOCATE') {
      return [
        {
          title: 'Advocate Workspace',
          items: [
            { label: 'Advocate Dashboard', icon: LayoutDashboard, href: '/dashboard' },
          ],
        },
        {
          title: 'Quick Actions',
          items: [
            { label: 'New In Entry', icon: PlusCircle, href: '/dashboard/in-entries/new', badge: 'Form', badgeType: 'warning' },
            { label: 'New Out Entry', icon: Send, href: '/dashboard/out-entries/new', badge: 'Form', badgeType: 'danger' },
          ],
        },
        {
          title: 'Legal Master Records',
          items: [
            { label: 'In Entry (Defenders)', icon: FolderDown, href: '/dashboard/in-entries', badge: 'DEF', badgeType: 'default' },
            { label: 'Out Entry (Defenders)', icon: FolderUp, href: '/dashboard/out-entries', badge: 'DEF', badgeType: 'default' },
            { label: 'In & Out Master', icon: Layers, href: '/dashboard/combined', badge: '360°', badgeType: 'success' },
            { label: 'Daily Cash Diary', icon: Wallet, href: '/dashboard/cash-diary', badge: 'Cash', badgeType: 'warning' },
            { label: 'Court Drafts', icon: Gavel, href: '/dashboard/court-drafts' },
          ],
        },
        {
          title: 'Reports & Audits',
          items: [
            { label: 'Bank Wise Reports', icon: FileSpreadsheet, href: '/dashboard/bank-reports', badge: 'Export', badgeType: 'success' },
          ],
        },
      ]
    }

    if (roleUpper === 'ENTRY_OPERATOR') {
      return [
        {
          title: 'Data Operations',
          items: [
            { label: 'Operations Dashboard', icon: LayoutDashboard, href: '/dashboard' },
          ],
        },
        {
          title: 'Data Entry Forms',
          items: [
            { label: 'New In Entry', icon: PlusCircle, href: '/dashboard/in-entries/new', badge: 'In', badgeType: 'warning' },
            { label: 'New Out Entry', icon: Send, href: '/dashboard/out-entries/new', badge: 'Out', badgeType: 'danger' },
          ],
        },
        {
          title: 'In & Out Entry Logs',
          items: [
            { label: 'In Entry Log', icon: FolderDown, href: '/dashboard/in-entries', badge: '5.6K' },
            { label: 'Out Entry Log', icon: FolderUp, href: '/dashboard/out-entries', badge: '5.1K' },
            { label: 'In & Out Master', icon: Layers, href: '/dashboard/combined', badge: '360°', badgeType: 'success' },
            { label: 'Daily Cash Diary', icon: Wallet, href: '/dashboard/cash-diary', badge: 'Cash', badgeType: 'warning' },
          ],
        },
        {
          title: 'Reconciliation & Reports',
          items: [
            { label: 'Bank Wise Reports', icon: FileSpreadsheet, href: '/dashboard/bank-reports', badge: 'Export', badgeType: 'success' },
          ],
        },
      ]
    }

    // Default Admin Navigation (Full Cross-Team Access)
    return [
      {
        title: 'Admin Overview',
        items: [
          { label: 'Executive Dashboard', icon: LayoutDashboard, href: '/dashboard' },
        ],
      },
      {
        title: 'Quick Actions',
        items: [
          { label: 'New In Entry', icon: PlusCircle, href: '/dashboard/in-entries/new', badge: 'Form', badgeType: 'warning' },
          { label: 'New Out Entry', icon: Send, href: '/dashboard/out-entries/new', badge: 'Form', badgeType: 'danger' },
        ],
      },
      {
        title: 'Master Data & Entries',
        items: [
          { label: 'In Entry', icon: FolderDown, href: '/dashboard/in-entries', badge: '5.6K' },
          { label: 'Out Entry', icon: FolderUp, href: '/dashboard/out-entries', badge: '5.1K' },
          { label: 'In & Out Master', icon: Layers, href: '/dashboard/combined', badge: '360°', badgeType: 'success' },
          { label: 'Daily Cash Diary', icon: Wallet, href: '/dashboard/cash-diary', badge: 'Cash', badgeType: 'warning' },
          { label: 'Court Drafts', icon: Gavel, href: '/dashboard/court-drafts' },
        ],
      },
      {
        title: 'Operational Teams',
        items: [
          { label: 'Defenders', icon: Shield, href: '/dashboard/in-entries?team=Defenders' },
          { label: 'Spartans', icon: Swords, href: '/dashboard/in-entries?team=Spartans' },
          { label: 'Attorney in Action', icon: Scale, href: '/dashboard/in-entries?team=Attorney+in+Action' },
          { label: 'Management', icon: Building2, href: '/dashboard/in-entries?team=Management' },
        ],
      },
      {
        title: 'Analytics & Reports',
        items: [
          { label: 'Bank Wise Reports', icon: FileSpreadsheet, href: '/dashboard/bank-reports', badge: 'Export', badgeType: 'success' },
          { label: 'Bank Analytics', icon: Landmark, href: '/dashboard/bank-analytics' },
        ],
      },
    ]
  }

  const navSections = getNavSections()
  const workspaceSubtitle =
    roleUpper === 'PROJECT_MANAGER'
      ? 'Defenders Team Leader Portal'
      : roleUpper === 'ADVOCATE'
      ? 'Advocate Portal (Defenders)'
      : roleUpper === 'ENTRY_OPERATOR'
      ? 'Entry Operator Portal'
      : 'Admin Portal'

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${isOpen ? 'open' : ''}`}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Brand Header */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-mark" aria-hidden="true">
            <Scale size={20} className="logo-svg-icon" />
          </div>
          <div className="sidebar-logo-text">
            <span className="sidebar-logo-name">BLS Legal</span>
            <span className="sidebar-logo-sub">{workspaceSubtitle}</span>
          </div>

          {/* Close button on mobile */}
          {onClose && (
            <button
              className="sidebar-close-btn"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Navigation Sections */}
        <div className="sidebar-body">
          {navSections.map((section) => (
            <div key={section.title} className="sidebar-section">
              <p className="sidebar-section-title">{section.title}</p>
              {section.items.map((item) => {
                const ItemIcon = item.icon
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href.split('?')[0]))
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    id={`nav-${item.label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  >
                    <span className="nav-item-icon">
                      <ItemIcon size={18} />
                    </span>
                    <span className="nav-item-label">{item.label}</span>
                    {item.badge && (
                      <span className={`nav-item-badge ${item.badgeType || 'default'}`}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          ))}
        </div>

        {/* User Footer Card */}
        <div className="sidebar-footer">
          <div className="sidebar-footer-user" role="button" tabIndex={0} aria-label="User profile">
            <div className="user-avatar" aria-hidden="true">{initials}</div>
            <div className="user-info">
              <div className="user-name">{userName}</div>
              <div className="user-role-badge">
                <span className="online-dot" />
                <span>{userRole}</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
