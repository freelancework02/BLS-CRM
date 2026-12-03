'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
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
  CheckSquare,
  Compass,
  ScanLine,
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
      { label: 'Tasks', icon: CheckSquare, href: '/dashboard/tasks' },
      { label: 'My Profile', icon: User, href: '/dashboard/profile' },
    ],
  },
  {
    title: 'Quick Actions',
    items: [
      { label: 'New In Entry', icon: PlusCircle, href: '/dashboard/in-entries/new' },
      { label: 'New Out Entry', icon: Send, href: '/dashboard/out-entries/new' },
    ],
  },
  {
    title: 'Master Data & Entries',
    items: [
      { label: 'In Entry', icon: FolderDown, href: '/dashboard/in-entries' },
      { label: 'Out Entry', icon: FolderUp, href: '/dashboard/out-entries' },
      { label: 'In & Out Master', icon: Layers, href: '/dashboard/combined' },
      { label: 'Daily Cash Diary', icon: Wallet, href: '/dashboard/cash-diary' },
      { label: 'Frontier', icon: Compass, href: '/dashboard/frontier' },
      { label: 'Scanning', icon: ScanLine, href: '/dashboard/scanning' },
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
      { label: 'Bank Wise Reports', icon: FileSpreadsheet, href: '/dashboard/bank-reports' },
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
  const searchParams = useSearchParams()

  const isItemActive = (itemHref: string) => {
    const [itemPath, itemQueryString] = itemHref.split('?')

    if (itemQueryString) {
      if (pathname !== itemPath) return false
      const itemParams = new URLSearchParams(itemQueryString)
      const itemTeam = itemParams.get('team')
      const currentTeam = searchParams?.get('team')
      if (itemTeam && currentTeam) {
        return itemTeam.toLowerCase() === currentTeam.toLowerCase()
      }
      return false
    }

    if (itemHref === '/dashboard') {
      return pathname === '/dashboard'
    }

    if (itemHref === '/dashboard/in-entries') {
      const hasTeam = Boolean(searchParams?.get('team'))
      return pathname === '/dashboard/in-entries' && !hasTeam
    }

    if (itemHref === '/dashboard/out-entries') {
      return pathname === '/dashboard/out-entries'
    }

    if (pathname === itemPath) return true
    if (itemPath !== '/dashboard' && !['/dashboard/in-entries', '/dashboard/out-entries'].includes(itemPath) && pathname.startsWith(itemPath + '/')) {
      return true
    }

    return false
  }
  const [sessionUser, setSessionUser] = useState<{ full_name?: string; primary_role?: string; workspace?: string; allowed_menus?: string[] } | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const stored = localStorage.getItem('bls_session')
        if (stored) {
          setSessionUser(JSON.parse(stored))
        }
      } catch {
        // fallback
      }
    }, 0)
    return () => clearTimeout(timer)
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
            { label: 'Possession Tracker', icon: Shield, href: '/dashboard/possession-tracker', badge: '129', badgeType: 'danger' },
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
            { label: 'Tasks', icon: CheckSquare, href: '/dashboard/tasks' },
            { label: 'My Profile', icon: User, href: '/dashboard/profile' },
          ],
        },
        {
          title: 'Quick Actions',
          items: [
            { label: 'New In Entry', icon: PlusCircle, href: '/dashboard/in-entries/new' },
            { label: 'New Out Entry', icon: Send, href: '/dashboard/out-entries/new' },
          ],
        },
        {
          title: 'Master Data & Entries',
          items: [
            { label: 'In Entry', icon: FolderDown, href: '/dashboard/in-entries' },
            { label: 'Out Entry', icon: FolderUp, href: '/dashboard/out-entries' },
            { label: 'In & Out Master', icon: Layers, href: '/dashboard/combined' },
            { label: 'Daily Cash Diary', icon: Wallet, href: '/dashboard/cash-diary' },
            { label: 'Frontier', icon: Compass, href: '/dashboard/frontier' },
            { label: 'Scanning', icon: ScanLine, href: '/dashboard/scanning' },
          ],
        },
        {
          title: 'Team & Advocates',
          items: [
            {
              label: `${teamName || 'Operational'} Team`,
              icon: (teamName || '').toLowerCase().includes('spartan')
                ? Swords
                : (teamName || '').toLowerCase().includes('attorney')
                ? Scale
                : (teamName || '').toLowerCase().includes('manage')
                ? Building2
                : Shield,
              href: `/dashboard/in-entries?team=${encodeURIComponent(teamName || 'Defenders')}`,
            },
          ],
        },
        {
          title: 'Analytics & Reports',
          items: [
            { label: 'Bank Wise Reports', icon: FileSpreadsheet, href: '/dashboard/bank-reports' },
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
            { label: 'Tasks', icon: CheckSquare, href: '/dashboard/tasks' },
            { label: 'My Profile', icon: User, href: '/dashboard/profile' },
          ],
        },
        {
          title: 'Quick Actions',
          items: [
            { label: 'New In Entry', icon: PlusCircle, href: '/dashboard/in-entries/new' },
            { label: 'New Out Entry', icon: Send, href: '/dashboard/out-entries/new' },
          ],
        },
        {
          title: 'Master Data & Entries',
          items: [
            { label: 'In Entry', icon: FolderDown, href: '/dashboard/in-entries' },
            { label: 'Out Entry', icon: FolderUp, href: '/dashboard/out-entries' },
            { label: 'In & Out Master', icon: Layers, href: '/dashboard/combined' },
            { label: 'Daily Cash Diary', icon: Wallet, href: '/dashboard/cash-diary' },
            { label: 'Frontier', icon: Compass, href: '/dashboard/frontier' },
            { label: 'Scanning', icon: ScanLine, href: '/dashboard/scanning' },
          ],
        },
        {
          title: 'Analytics & Reports',
          items: [
            { label: 'Bank Wise Reports', icon: FileSpreadsheet, href: '/dashboard/bank-reports' },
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
            { label: 'Tasks', icon: CheckSquare, href: '/dashboard/tasks' },
            { label: 'My Profile', icon: User, href: '/dashboard/profile' },
          ],
        },
        {
          title: 'Quick Actions',
          items: [
            { label: 'New In Entry', icon: PlusCircle, href: '/dashboard/in-entries/new' },
            { label: 'New Out Entry', icon: Send, href: '/dashboard/out-entries/new' },
          ],
        },
        {
          title: 'Master Data & Entries',
          items: [
            { label: 'In Entry', icon: FolderDown, href: '/dashboard/in-entries' },
            { label: 'Out Entry', icon: FolderUp, href: '/dashboard/out-entries' },
            { label: 'In & Out Master', icon: Layers, href: '/dashboard/combined' },
            { label: 'Daily Cash Diary', icon: Wallet, href: '/dashboard/cash-diary' },
            { label: 'Frontier', icon: Compass, href: '/dashboard/frontier' },
            { label: 'Scanning', icon: ScanLine, href: '/dashboard/scanning' },
          ],
        },
        {
          title: 'Analytics & Reports',
          items: [
            { label: 'Bank Wise Reports', icon: FileSpreadsheet, href: '/dashboard/bank-reports' },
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
          { label: 'Tasks', icon: CheckSquare, href: '/dashboard/tasks' },
          { label: 'My Profile', icon: User, href: '/dashboard/profile' },
        ],
      },
      {
        title: 'Quick Actions',
        items: [
          { label: 'New In Entry', icon: PlusCircle, href: '/dashboard/in-entries/new' },
          { label: 'New Out Entry', icon: Send, href: '/dashboard/out-entries/new' },
        ],
      },
      {
        title: 'Master Data & Entries',
        items: [
          { label: 'In Entry', icon: FolderDown, href: '/dashboard/in-entries' },
          { label: 'Out Entry', icon: FolderUp, href: '/dashboard/out-entries' },
          { label: 'In & Out Master', icon: Layers, href: '/dashboard/combined' },
          { label: 'Daily Cash Diary', icon: Wallet, href: '/dashboard/cash-diary' },
          { label: 'Frontier', icon: Compass, href: '/dashboard/frontier' },
          { label: 'Scanning', icon: ScanLine, href: '/dashboard/scanning' },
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
          { label: 'Bank Wise Reports', icon: FileSpreadsheet, href: '/dashboard/bank-reports' },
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
  const userAllowedMenus = allowedMenus || sessionUser?.allowed_menus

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
          {activeCompany === 'BLS_ENFORCEMENT' ? (
            <>
              <div
                className="sidebar-logo-mark"
                aria-hidden="true"
                style={{
                  background: '#DC2626',
                }}
              >
                <Shield size={20} className="logo-svg-icon" />
              </div>
              <div className="sidebar-logo-text">
                <span className="sidebar-logo-name">BLS Enforcement</span>
                <span className="sidebar-logo-sub">Enforcement Private Limited</span>
              </div>
            </>
          ) : (
            <div className="sidebar-logo-brand-container">
              <img
                src="/images/bls-law-firm-logo.png"
                alt="BLS Law Firm — Bhokarikar Legal Services LLP"
                className="sidebar-brand-img"
              />
            </div>
          )}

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
                const isActive = isItemActive(item.href)
                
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
