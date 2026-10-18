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
  Shield,
  Swords,
  Scale,
  Building2,
  Landmark,
  FileSpreadsheet,
  Wallet,
  X,
  Sparkles,
  CheckCircle2,
  Users,
  LogOut,
  User,
} from 'lucide-react'
import { CompanyEntity } from '@/lib/masterTypes'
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
      { label: 'My Profile', icon: User, href: '/dashboard/profile' },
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

const HREF_TO_MENU_KEY: Record<string, string> = {
  '/dashboard': 'dashboard',
  '/dashboard/in-entries/new': 'in_entry_new',
  '/dashboard/out-entries/new': 'out_entry_new',
  '/dashboard/in-entries': 'in_entries',
  '/dashboard/out-entries': 'out_entries',
  '/dashboard/combined': 'combined_master',
  '/dashboard/cash-diary': 'cash_diary',
  '/dashboard/in-entries?team=Defenders': 'team_defenders',
  '/dashboard/in-entries?team=Spartans': 'team_spartans',
  '/dashboard/in-entries?team=Attorney+in+Action': 'team_aia',
  '/dashboard/in-entries?team=Management': 'team_management',
  '/dashboard/bank-reports': 'bank_reports',
  '/dashboard/bank-analytics': 'bank_analytics',
  '/dashboard/departments': 'department_master',
  '/dashboard/banks': 'bank_master',
  '/dashboard/employees': 'employee_master',
  '/dashboard/possession-tracker': 'possession_tracker',
  '/dashboard/profile': 'profile',
}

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
  allowedMenus?: string[]
  activeCompany?: CompanyEntity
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
  allowedMenus,
  activeCompany = 'BLS_LLP',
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

const ROLE_LABELS: Record<string, string> = {
  SUPERADMIN: 'Admin',
  PROJECT_MANAGER: 'Team Leader',
  ADVOCATE: 'Advocate',
  ENTRY_OPERATOR: 'Entry Operator',
}

  const roleUpper = (primaryRole || sessionUser?.workspace || sessionUser?.primary_role || 'SUPERADMIN').toUpperCase()
  const userName = propUserName || sessionUser?.full_name || 'Legal Admin'
  const userRole = propUserRole || ROLE_LABELS[roleUpper] || sessionUser?.primary_role || 'Admin'

  const initials = userName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  // Dynamic Navigation Sections based on Role (RBAC) & Active Corporate Entity
  const getNavSections = (): NavSection[] => {
    if (activeCompany === 'BLS_ENFORCEMENT') {
      return [
        {
          title: 'SARFAESI Operations',
          items: [
            { label: 'Possession Tracker', icon: Shield, href: '/dashboard/possession-tracker', badge: '127', badgeType: 'danger' },
            { label: 'My Profile', icon: User, href: '/dashboard/profile' },
          ],
        },
      ]
    }

    if (roleUpper === 'PROJECT_MANAGER') {
      return [
        {
          title: 'Overview',
          items: [
            { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
            { label: 'My Profile', icon: User, href: '/dashboard/profile' },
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
            { label: 'In Entry', icon: FolderDown, href: '/dashboard/in-entries', badge: '2.0K', badgeType: 'default' },
            { label: 'Out Entry', icon: FolderUp, href: '/dashboard/out-entries', badge: '1.6K', badgeType: 'default' },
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
          title: 'Overview',
          items: [
            { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
            { label: 'My Profile', icon: User, href: '/dashboard/profile' },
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
            { label: 'In Entry', icon: FolderDown, href: '/dashboard/in-entries', badge: 'DEF', badgeType: 'default' },
            { label: 'Out Entry', icon: FolderUp, href: '/dashboard/out-entries', badge: 'DEF', badgeType: 'default' },
            { label: 'In & Out Master', icon: Layers, href: '/dashboard/combined', badge: '360°', badgeType: 'success' },
            { label: 'Daily Cash Diary', icon: Wallet, href: '/dashboard/cash-diary', badge: 'Cash', badgeType: 'warning' },
          ],
        },
        {
          title: 'Analytics & Reports',
          items: [
            { label: 'Bank Wise Reports', icon: FileSpreadsheet, href: '/dashboard/bank-reports', badge: 'Export', badgeType: 'success' },
          ],
        },
      ]
    }

    if (roleUpper === 'ENTRY_OPERATOR') {
      return [
        {
          title: 'Overview',
          items: [
            { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
            { label: 'My Profile', icon: User, href: '/dashboard/profile' },
          ],
        },
        {
          title: 'Quick Actions',
          items: [
            { label: 'New In Entry', icon: PlusCircle, href: '/dashboard/in-entries/new', badge: 'In', badgeType: 'warning' },
            { label: 'New Out Entry', icon: Send, href: '/dashboard/out-entries/new', badge: 'Out', badgeType: 'danger' },
          ],
        },
        {
          title: 'Master Data & Entries',
          items: [
            { label: 'In Entry', icon: FolderDown, href: '/dashboard/in-entries', badge: '5.6K' },
            { label: 'Out Entry', icon: FolderUp, href: '/dashboard/out-entries', badge: '5.1K' },
            { label: 'In & Out Master', icon: Layers, href: '/dashboard/combined', badge: '360°', badgeType: 'success' },
            { label: 'Daily Cash Diary', icon: Wallet, href: '/dashboard/cash-diary', badge: 'Cash', badgeType: 'warning' },
          ],
        },
        {
          title: 'Analytics & Reports',
          items: [
            { label: 'Bank Wise Reports', icon: FileSpreadsheet, href: '/dashboard/bank-reports', badge: 'Export', badgeType: 'success' },
          ],
        },
      ]
    }

    // Default Admin Navigation (Full Cross-Team Access)
    return [
      {
        title: 'Overview',
        items: [
          { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
          { label: 'My Profile', icon: User, href: '/dashboard/profile' },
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
      {
        title: 'Administration & Masters',
        items: [
          { label: 'Department Master', icon: Building2, href: '/dashboard/departments', badge: 'CRUD', badgeType: 'default' },
          { label: 'Bank Master', icon: Landmark, href: '/dashboard/banks', badge: 'CRUD', badgeType: 'default' },
          { label: 'Employee Master', icon: Users, href: '/dashboard/employees', badge: 'CRUD', badgeType: 'default' },
        ],
      },
    ]
  }

  const rawNavSections = getNavSections()
  const userAllowedMenus = allowedMenus || (sessionUser as any)?.allowed_menus

  // If user has specific menu assignments, filter items dynamically (unless in BLS_ENFORCEMENT dedicated mode)
  const navSections = (activeCompany !== 'BLS_ENFORCEMENT' && userAllowedMenus && Array.isArray(userAllowedMenus) && userAllowedMenus.length > 0 && !userAllowedMenus.includes('*'))
    ? rawNavSections
        .map((sec) => ({
          ...sec,
          items: sec.items.filter((item) => {
            const key = HREF_TO_MENU_KEY[item.href]
            return !key || userAllowedMenus.includes(key)
          }),
        }))
        .filter((sec) => sec.items.length > 0)
    : rawNavSections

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
          <div
            className="sidebar-logo-mark"
            aria-hidden="true"
            style={{
              background: activeCompany === 'BLS_ENFORCEMENT' ? '#DC2626' : undefined,
            }}
          >
            {activeCompany === 'BLS_ENFORCEMENT' ? (
              <Shield size={20} className="logo-svg-icon" />
            ) : (
              <Scale size={20} className="logo-svg-icon" />
            )}
          </div>
          <div className="sidebar-logo-text">
            <span className="sidebar-logo-name">
              {activeCompany === 'BLS_ENFORCEMENT' ? 'BLS Enforcement' : 'BLS Legal'}
            </span>
            <span className="sidebar-logo-sub">
              {activeCompany === 'BLS_ENFORCEMENT' ? 'BLS Enforcement Private Limited' : 'Bhokarikar Legal Services LLP'}
            </span>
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
          <Link
            href="/dashboard/profile"
            className="sidebar-footer-user"
            title="Open My Profile & Change Password"
            style={{ textDecoration: 'none', cursor: 'pointer' }}
          >
            <div className="user-avatar" aria-hidden="true">{initials}</div>
            <div className="user-info">
              <div className="user-name">{userName}</div>
              <div className="user-role-badge">
                <span className="online-dot" />
                <span>{userRole}</span>
              </div>
            </div>
            <button
              type="button"
              className="sidebar-logout-btn"
              title="Sign Out"
              aria-label="Sign Out"
              onClick={async (e) => {
                e.preventDefault()
                e.stopPropagation()
                try {
                  localStorage.removeItem('bls_session')
                } catch {
                  // ignore
                }
                await fetch('/api/auth/logout', { method: 'POST' })
                window.location.href = '/login'
              }}
              style={{
                marginLeft: 'auto',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                borderRadius: '8px',
                padding: '6px',
                color: '#ef4444',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.22)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'
              }}
            >
              <LogOut size={15} />
            </button>
          </Link>
        </div>
      </aside>
    </>
  )
}
