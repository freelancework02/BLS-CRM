'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import './Topbar.css'

interface TopbarProps {
  userEmail?: string
  userName?:  string
  userRole?:  string    // resolved from employee_roles + roles tables
}

export default function Topbar({ userEmail = 'admin@blslegal.com', userName = 'Legal Admin', userRole = 'Administrator' }: TopbarProps) {
  const router = useRouter()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [currentTime, setCurrentTime] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Live clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setCurrentTime(
        now.toLocaleDateString('en-IN', {
          weekday: 'short', day: 'numeric', month: 'short'
        }) + '  ' +
        now.toLocaleTimeString('en-IN', {
          hour: '2-digit', minute: '2-digit', hour12: true
        })
      )
    }
    updateTime()
    const interval = setInterval(updateTime, 60000)
    return () => clearInterval(interval)
  }, [])

  // Close dropdown on outside click
  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  async function handleSignOut() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  const initials = userName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <header className="topbar" role="banner">
      {/* Search */}
      <div className="topbar-search">
        <div className="topbar-search-wrapper">
          <span className="topbar-search-icon" aria-hidden="true">🔍</span>
          <input
            id="topbar-search"
            type="search"
            className="topbar-search-input"
            placeholder="Search cases, clients, documents..."
            aria-label="Search"
          />
          <span className="topbar-search-shortcut" aria-hidden="true">⌘K</span>
        </div>
      </div>

      <div className="topbar-spacer" aria-hidden="true" />

      {/* Right actions */}
      <div className="topbar-actions">
        {/* Date/Time */}
        <div className="topbar-datetime" aria-label="Current date and time">
          <span className="topbar-datetime-icon" aria-hidden="true">🕐</span>
          <span>{currentTime}</span>
        </div>

        <div className="topbar-divider" aria-hidden="true" />

        {/* Notifications */}
        <button
          id="notification-btn"
          className="topbar-icon-btn"
          aria-label="Notifications (3 unread)"
          title="Notifications"
        >
          🔔
          <span className="topbar-badge" aria-hidden="true" />
        </button>

        {/* Calendar quick */}
        <button
          id="topbar-calendar-btn"
          className="topbar-icon-btn"
          aria-label="Open calendar"
          title="Calendar"
        >
          📅
        </button>

        <div className="topbar-divider" aria-hidden="true" />

        {/* User menu */}
        <div className="topbar-user" ref={dropdownRef}>
          <button
            id="topbar-user-menu-btn"
            className="topbar-user"
            style={{ background: 'none', border: 'none', padding: 0, display: 'contents' }}
            onClick={() => setDropdownOpen(!dropdownOpen)}
            aria-haspopup="menu"
            aria-expanded={dropdownOpen}
            aria-label="User menu"
          >
            <div className="topbar-user-avatar" aria-hidden="true">{initials}</div>
            <div className="topbar-user-info">
              <span className="topbar-user-name">{userName}</span>
              <span className="topbar-user-role">{userRole}</span>
            </div>
            <span className="topbar-user-chevron" aria-hidden="true">▾</span>
          </button>

          {dropdownOpen && (
            <div className="topbar-user-dropdown" role="menu" aria-label="User options">
              <div className="dropdown-header">
                <div className="dropdown-user-name">{userName}</div>
                <div className="dropdown-user-email">{userEmail}</div>
              </div>

              <button
                id="dropdown-profile"
                className="dropdown-item"
                role="menuitem"
                onClick={() => setDropdownOpen(false)}
              >
                <span className="dropdown-item-icon" aria-hidden="true">👤</span>
                My Profile
              </button>
              <button
                id="dropdown-settings"
                className="dropdown-item"
                role="menuitem"
                onClick={() => setDropdownOpen(false)}
              >
                <span className="dropdown-item-icon" aria-hidden="true">⚙️</span>
                Settings
              </button>
              <button
                id="dropdown-help"
                className="dropdown-item"
                role="menuitem"
                onClick={() => setDropdownOpen(false)}
              >
                <span className="dropdown-item-icon" aria-hidden="true">❓</span>
                Help & Support
              </button>

              <div className="dropdown-divider" role="separator" />

              <button
                id="dropdown-signout"
                className="dropdown-item danger"
                role="menuitem"
                onClick={handleSignOut}
              >
                <span className="dropdown-item-icon" aria-hidden="true">🚪</span>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
