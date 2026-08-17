'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import './Sidebar.css'

interface NavItem {
  label: string
  icon: string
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
      { label: 'Dashboard', icon: '📊', href: '/dashboard' },
    ],
  },
  {
    title: 'Quick Actions',
    items: [
      { label: 'New In Entry', icon: '➕', href: '/dashboard/in-entries/new', badge: 'Form', badgeType: 'warning' },
      { label: 'New Out Dispatch', icon: '📤', href: '/dashboard/out-entries/new', badge: 'Form', badgeType: 'danger' },
    ],
  },
  {
    title: 'Master Data & Entries',
    items: [
      { label: 'In Entries', icon: '📥', href: '/dashboard/in-entries', badge: '5.6K' },
      { label: 'Out Entries', icon: '📤', href: '/dashboard/out-entries', badge: '5.1K' },
      { label: 'Combined Master', icon: '📑', href: '/dashboard/combined', badge: '360°', badgeType: 'success' },
      { label: 'Court Drafts', icon: '🏛️', href: '/dashboard/court-drafts' },
    ],
  },
  {
    title: 'Operational Teams',
    items: [
      { label: 'Defenders', icon: '🛡️', href: '/dashboard/in-entries?team=Defenders' },
      { label: 'Spartans', icon: '⚔️', href: '/dashboard/in-entries?team=Spartans' },
      { label: 'Attorney in Action', icon: '⚖️', href: '/dashboard/in-entries?team=Attorney+in+Action' },
      { label: 'Management', icon: '🏢', href: '/dashboard/in-entries?team=Management' },
    ],
  },
  {
    title: 'Analytics & Scoring',
    items: [
      { label: 'Points Scoreboard', icon: '🏆', href: '/dashboard/points-table', badge: 'Points', badgeType: 'warning' },
      { label: 'Bank Analytics', icon: '🏦', href: '/dashboard/bank-analytics' },
    ],
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [sessionUser, setSessionUser] = useState<{ full_name?: string; primary_role?: string; workspace?: string } | null>(null)

  useEffect(() => {
    setIsOpen(false)
    try {
      const stored = localStorage.getItem('bls_session')
      if (stored) {
        setSessionUser(JSON.parse(stored))
      }
    } catch {
      // localStorage fallback
    }
  }, [pathname])

  const userName = sessionUser?.full_name || 'Legal Admin'
  const userRole = sessionUser?.primary_role || 'Super Admin'
  const initials = userName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <aside className={`sidebar${isOpen ? ' open' : ''}`} role="navigation" aria-label="Main navigation">
      {/* Brand Header */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark" aria-hidden="true">⚖️</div>
        <div className="sidebar-logo-text">
          <span className="sidebar-logo-name">BLS Legal</span>
          <span className="sidebar-logo-sub">CRM & Analytics</span>
        </div>
      </div>

      {/* Navigation Sections */}
      <div className="sidebar-body">
        {navSections.map((section) => (
          <div key={section.title} className="sidebar-section">
            <p className="sidebar-section-title">{section.title}</p>
            {section.items.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href.split('?')[0]))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`sidebar-nav-item${isActive ? ' active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  id={`nav-${item.label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                >
                  <span className="nav-item-icon" aria-hidden="true">{item.icon}</span>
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
            <div className="user-role">{userRole}</div>
          </div>
        </div>
      </div>
    </aside>
  )
}
