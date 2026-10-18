'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  Menu,
  Search,
  Clock,
  Bell,
  Calendar,
  ChevronDown,
  User,
  Settings,
  HelpCircle,
  LogOut,
  ShieldCheck,
  Scale,
  Shield
} from 'lucide-react'
import { CompanyEntity, COMPANIES } from '@/lib/masterTypes'
import './Topbar.css'

interface TopbarProps {
  userEmail?: string
  userName?: string
  userRole?: string
  primaryRole?: string
  workspace?: string
  teamName?: string | null
  allowedCompanies?: CompanyEntity[]
  activeCompany?: CompanyEntity
  onCompanyChange?: (company: CompanyEntity) => void
  onToggleSidebar?: () => void
}

const ROLE_LABELS: Record<string, string> = {
  SUPERADMIN: 'Admin',
  PROJECT_MANAGER: 'Team Leader',
  ADVOCATE: 'Advocate',
  ENTRY_OPERATOR: 'Entry Operator',
}

export default function Topbar({
  userEmail = 'admin@bls.com',
  userName = 'BLS Admin',
  userRole = 'Admin',
  primaryRole = 'SUPERADMIN',
  workspace = 'SUPERADMIN',
  teamName,
  allowedCompanies = ['BLS_LLP', 'BLS_ENFORCEMENT'],
  activeCompany = 'BLS_LLP',
  onCompanyChange,
  onToggleSidebar,
}: TopbarProps) {
  const router = useRouter()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [companyDropdownOpen, setCompanyDropdownOpen] = useState(false)
  const [switchingCompany, setSwitchingCompany] = useState(false)
  const [currentTime, setCurrentTime] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)
  const companyDropdownRef = useRef<HTMLDivElement>(null)

  const activeCompanyDetails = COMPANIES[activeCompany] || COMPANIES.BLS_LLP

  const roleUpper = (primaryRole || workspace || 'SUPERADMIN').toUpperCase()
  const displayRole = userRole && userRole !== 'SUPERADMIN' && userRole !== 'PROJECT_MANAGER' ? userRole : (ROLE_LABELS[roleUpper] || 'Admin')

  // Live clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setCurrentTime(
        now.toLocaleDateString('en-IN', {
          weekday: 'short', day: 'numeric', month: 'short'
        }) + ' • ' +
        now.toLocaleTimeString('en-IN', {
          hour: '2-digit', minute: '2-digit', hour12: true
        })
      )
    }
    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  // Close dropdown on outside click
  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
      if (companyDropdownRef.current && !companyDropdownRef.current.contains(e.target as Node)) {
        setCompanyDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const handleSwitchCompany = async (targetCompany: CompanyEntity) => {
    if (targetCompany === activeCompany || switchingCompany) return
    setSwitchingCompany(true)
    try {
      const res = await fetch('/api/auth/company-switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company: targetCompany }),
      })
      const data = await res.json()
      if (data.success) {
        onCompanyChange?.(targetCompany)
        setCompanyDropdownOpen(false)
        if (data.redirect_to) {
          window.location.href = data.redirect_to
        }
      }
    } catch (err) {
      console.error('Failed to switch company entity:', err)
    } finally {
      setSwitchingCompany(false)
    }
  }

  async function handleSignOut() {
    try {
      localStorage.removeItem('bls_session')
    } catch {
      // ignore
    }
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.href = '/login'
  }

  const initials = userName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <header className="topbar" role="banner">
      {/* Mobile Hamburger Trigger */}
      <button
        type="button"
        className="topbar-hamburger-btn"
        onClick={onToggleSidebar}
        aria-label="Open mobile navigation menu"
        id="mobile-nav-toggle"
      >
        <Menu size={20} />
      </button>

      {/* Global Search */}
      <div className="topbar-search">
        <div className="topbar-search-wrapper">
          <Search size={16} className="topbar-search-icon" />
          <input
            id="topbar-search"
            type="search"
            className="topbar-search-input"
            placeholder="Search cases, borrowers..."
            aria-label="Search cases and documents"
          />
          <span className="topbar-search-shortcut" aria-hidden="true">⌘K</span>
        </div>
      </div>

      <div className="topbar-spacer" aria-hidden="true" />

      {/* Corporate Entity Switcher */}
      <div className="company-switcher-wrapper" ref={companyDropdownRef}>
        <button
          type="button"
          id="topbar-company-switcher-btn"
          className={`company-switcher-btn ${activeCompany === 'BLS_ENFORCEMENT' ? 'enforcement' : 'llp'} ${allowedCompanies.length <= 1 ? 'locked' : ''}`}
          onClick={() => allowedCompanies.length > 1 && setCompanyDropdownOpen((prev) => !prev)}
          title={allowedCompanies.length > 1 ? 'Switch Corporate Entity' : activeCompanyDetails.fullName}
          aria-haspopup="true"
          aria-expanded={companyDropdownOpen}
        >
          <div className="company-icon-circle">
            {activeCompany === 'BLS_ENFORCEMENT' ? <Shield size={15} /> : <Scale size={15} />}
          </div>
          <div className="company-switcher-info">
            <span className="company-switcher-name">
              <span className="name-desktop">{activeCompanyDetails.shortName}</span>
              <span className="name-mobile">{activeCompanyDetails.compactName || activeCompanyDetails.shortName}</span>
            </span>
            <span className="company-switcher-badge">{activeCompanyDetails.badge}</span>
          </div>
          {allowedCompanies.length > 1 && (
            <ChevronDown size={14} className={`company-chevron ${companyDropdownOpen ? 'rotated' : ''}`} />
          )}
        </button>

        {companyDropdownOpen && allowedCompanies.length > 1 && (
          <>
            <div
              className="company-switcher-backdrop"
              onClick={() => setCompanyDropdownOpen(false)}
              aria-hidden="true"
            />
            <div className="company-switcher-dropdown">
              <div className="company-dropdown-header">
                <span className="company-dropdown-title">Select Corporate Entity</span>
                <span className="company-dropdown-desc">Toggle workspace access</span>
              </div>
              <div className="company-dropdown-list">
                {allowedCompanies.map((cKey) => {
                  const comp = COMPANIES[cKey]
                  if (!comp) return null
                  const isCurrent = cKey === activeCompany
                  return (
                    <button
                      key={cKey}
                      type="button"
                      className={`company-option-btn ${isCurrent ? 'active' : ''}`}
                      onClick={() => handleSwitchCompany(cKey)}
                      disabled={switchingCompany}
                    >
                      <div className={`company-option-icon ${cKey === 'BLS_ENFORCEMENT' ? 'enforcement' : 'llp'}`}>
                        {cKey === 'BLS_ENFORCEMENT' ? <Shield size={18} /> : <Scale size={18} />}
                      </div>
                      <div className="company-option-content">
                        <div className="company-option-title">{comp.name}</div>
                        <div className="company-option-desc">{comp.tagline}</div>
                        <span className={`company-option-tag ${cKey === 'BLS_ENFORCEMENT' ? 'enforcement' : 'llp'}`}>
                          {comp.badge}
                        </span>
                      </div>
                      {isCurrent && <ShieldCheck size={18} className="company-option-check" />}
                    </button>
                  )
                })}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Right Actions */}
      <div className="topbar-actions">
        {/* Live Date & Time Chip */}
        <div className="topbar-datetime" aria-label="Current date and time">
          <Clock size={14} className="topbar-datetime-icon" />
          <span className="topbar-datetime-text">{currentTime}</span>
        </div>

        <div className="topbar-divider" aria-hidden="true" />

        {/* Notifications Button */}
        <button
          id="notification-btn"
          className="topbar-icon-btn"
          aria-label="View notifications"
          title="Notifications"
        >
          <Bell size={18} />
          <span className="topbar-badge" aria-hidden="true" />
        </button>

        {/* Calendar Quick Action */}
        <button
          id="topbar-calendar-btn"
          className="topbar-icon-btn"
          aria-label="Open calendar"
          title="Legal Calendar"
        >
          <Calendar size={18} />
        </button>

        <div className="topbar-divider" aria-hidden="true" />

        {/* User Profile Dropdown */}
        <div className="topbar-user-menu-wrapper" ref={dropdownRef}>
          <button
            id="topbar-user-menu-btn"
            className="topbar-user-btn"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            aria-haspopup="menu"
            aria-expanded={dropdownOpen}
            aria-label="User account options"
          >
            <div className="topbar-user-avatar" aria-hidden="true">{initials}</div>
            <div className="topbar-user-info">
              <span className="topbar-user-name">{userName}</span>
              <span className="topbar-user-role">{displayRole}</span>
            </div>
            <ChevronDown size={15} className={`topbar-chevron ${dropdownOpen ? 'rotated' : ''}`} />
          </button>

          {dropdownOpen && (
            <div className="topbar-user-dropdown" role="menu" aria-label="User options">
              <div className="dropdown-header">
                <div className="dropdown-user-name">{userName}</div>
                <div className="dropdown-user-email">{userEmail}</div>
                <div className="dropdown-role-tag">
                  <ShieldCheck size={12} />
                  <span>{displayRole}</span>
                </div>
              </div>

              <div className="dropdown-menu-items">
                <button
                  id="dropdown-profile"
                  className="dropdown-item"
                  role="menuitem"
                  onClick={() => {
                    setDropdownOpen(false)
                    router.push('/dashboard/profile')
                  }}
                >
                  <User size={16} className="dropdown-item-icon" />
                  <span>My Profile &amp; Password</span>
                </button>
                <button
                  id="dropdown-settings"
                  className="dropdown-item"
                  role="menuitem"
                  onClick={() => {
                    setDropdownOpen(false)
                    router.push('/dashboard/profile')
                  }}
                >
                  <Settings size={16} className="dropdown-item-icon" />
                  <span>Account Settings</span>
                </button>
                <button
                  id="dropdown-help"
                  className="dropdown-item"
                  role="menuitem"
                  onClick={() => setDropdownOpen(false)}
                >
                  <HelpCircle size={16} className="dropdown-item-icon" />
                  <span>Help &amp; Documentation</span>
                </button>
              </div>

              <div className="dropdown-divider" role="separator" />

              <button
                id="dropdown-signout"
                className="dropdown-item danger"
                role="menuitem"
                onClick={handleSignOut}
              >
                <LogOut size={16} className="dropdown-item-icon" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
