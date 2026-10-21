'use client'

import React, { useState } from 'react'
import {
  ShieldCheck,
  KeyRound,
  Eye,
  EyeOff,
  User,
  Mail,
  Phone,
  Building2,
  CheckCircle2,
  AlertCircle,
  Lock,
  Layers,
  Sparkles,
  Save,
  Check,
  Info,
  Clock,
  ShieldAlert,
  ArrowRight,
  Calendar,
  Briefcase,
  CreditCard,
  MapPin,
  AtSign
} from 'lucide-react'
import './Profile.css'

interface UserProfileData {
  id: string
  emp_code: string
  full_name: string
  username: string
  email: string
  mobile: string
  designation?: string
  date_of_joining?: string
  date_of_birth?: string
  address?: string
  pan_number?: string
  personal_email?: string
  primary_role: string
  workspace: string
  team_name?: string
  role_in_team?: string
  allowed_menus?: string[]
  status: string
  created_at?: string
}

interface ProfileClientProps {
  initialProfile: UserProfileData
}

const MENU_LABELS: Record<string, string> = {
  dashboard: 'Executive Dashboard',
  in_entry_new: 'New In Entry Form',
  out_entry_new: 'New Out Entry Form',
  in_entries: 'In Entry Records',
  out_entries: 'Out Entry Records',
  combined_master: 'In & Out Master Records',
  cash_diary: 'Daily Cash Diary',
  team_defenders: 'Defenders Team Queue',
  team_spartans: 'Spartans Team Queue',
  team_aia: 'Attorney in Action Team Queue',
  team_management: 'Management Team Queue',
  bank_reports: 'Bank Wise Reports',
  bank_analytics: 'Bank Analytics',
  department_master: 'Department Master (Admin)',
  bank_master: 'Bank Master (Admin)',
  employee_master: 'Employee & User Master (Admin)',
}

export default function ProfileClient({ initialProfile }: ProfileClientProps) {
  const [profile, setProfile] = useState<UserProfileData>(initialProfile)
  const [activeTab, setActiveTab] = useState<'details' | 'password' | 'permissions'>('details')

  // Password Update Form State
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showCurrentPass, setShowCurrentPass] = useState(false)
  const [showNewPass, setShowNewPass] = useState(false)
  const [showConfirmPass, setShowConfirmPass] = useState(false)

  const [passwordSubmitting, setPasswordSubmitting] = useState(false)
  const [detailsSubmitting, setDetailsSubmitting] = useState(false)

  // Details Form State (All 9 Profile Fields)
  const [fullName, setFullName] = useState(profile.full_name || '')
  const [designation, setDesignation] = useState(profile.designation || '')
  const [dateOfJoining, setDateOfJoining] = useState(profile.date_of_joining || '')
  const [dateOfBirth, setDateOfBirth] = useState(profile.date_of_birth || '')
  const [address, setAddress] = useState(profile.address || '')
  const [panNumber, setPanNumber] = useState(profile.pan_number || '')
  const [mobile, setMobile] = useState(profile.mobile || '')
  const [email, setEmail] = useState(profile.email || '')
  const [personalEmail, setPersonalEmail] = useState(profile.personal_email || '')

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }

  // Calculate Password Strength
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, text: 'Empty', color: '#CBD5E1', width: '0%' }
    if (pass.length < 6) return { score: 1, text: 'Too Short', color: '#EF4444', width: '25%' }

    let score = 1
    if (pass.length >= 8) score++
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score++
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score++

    if (score === 2) return { score: 2, text: 'Fair', color: '#F59E0B', width: '50%' }
    if (score === 3) return { score: 3, text: 'Good', color: '#3B82F6', width: '75%' }
    return { score: 4, text: 'Strong', color: '#10B981', width: '100%' }
  }

  const strength = getPasswordStrength(newPassword)
  const passwordsMatch = newPassword.length > 0 && confirmPassword.length > 0 && newPassword === confirmPassword

  // Handle Password Update Submit
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!currentPassword) {
      showToast('Please enter your current password.', 'error')
      return
    }

    if (!newPassword || newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'error')
      return
    }

    if (newPassword !== confirmPassword) {
      showToast('New password and confirmation password do not match.', 'error')
      return
    }

    if (currentPassword === newPassword) {
      showToast('New password must be different from current password.', 'error')
      return
    }

    setPasswordSubmitting(true)

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'change_password',
          current_password: currentPassword,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        showToast(data.error || 'Failed to update password.', 'error')
        return
      }

      showToast(data.message || 'Password updated successfully!', 'success')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error updating password.'
      showToast(msg, 'error')
    } finally {
      setPasswordSubmitting(false)
    }
  }

  // Handle Profile Details Update
  const handleDetailsSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!fullName.trim()) {
      showToast('Full name is required.', 'error')
      return
    }

    const cleanPan = panNumber.trim().toUpperCase()
    if (cleanPan && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(cleanPan)) {
      showToast('Invalid PAN Number format. Must be 10 characters (e.g. ABCDE1234F).', 'error')
      return
    }

    setDetailsSubmitting(true)

    try {
      const payload = {
        action: 'update_profile',
        full_name: fullName.trim(),
        designation: designation.trim(),
        date_of_joining: dateOfJoining,
        date_of_birth: dateOfBirth,
        address: address.trim(),
        pan_number: cleanPan,
        mobile: mobile.trim(),
        email: email.trim(),
        personal_email: personalEmail.trim(),
      }

      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        showToast(data.error || 'Failed to update profile details.', 'error')
        return
      }

      showToast('Profile information updated successfully!', 'success')
      setProfile((prev) => ({
        ...prev,
        full_name: fullName.trim(),
        designation: designation.trim(),
        date_of_joining: dateOfJoining,
        date_of_birth: dateOfBirth,
        address: address.trim(),
        pan_number: cleanPan,
        mobile: mobile.trim(),
        email: email.trim(),
        personal_email: personalEmail.trim(),
      }))

      // Update localStorage session for topbar sync
      try {
        const stored = localStorage.getItem('bls_session')
        if (stored) {
          const parsed = JSON.parse(stored)
          parsed.full_name = fullName.trim()
          parsed.email = email.trim()
          localStorage.setItem('bls_session', JSON.stringify(parsed))
        }
      } catch {
        // ignore
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error updating details.'
      showToast(msg, 'error')
    } finally {
      setDetailsSubmitting(false)
    }
  }

  const initials = profile.full_name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const allowedMenus = profile.allowed_menus || ['*']
  const isSuper = allowedMenus.includes('*') || profile.primary_role === 'SUPERADMIN'

  return (
    <div className="profile-page-container">
      {/* Toast Notification */}
      {toast && (
        <div className={`profile-toast ${toast.type}`}>
          {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* 1. Header Hero Card */}
      <div className="profile-hero-card">
        <div className="profile-hero-left">
          <div className="profile-avatar-wrap">
            <div className="profile-avatar-big">{initials}</div>
            <span className="profile-status-dot" title="Account Active" />
          </div>

          <div className="profile-hero-info">
            <h1>
              <span>{profile.full_name}</span>
            </h1>
            <div className="profile-username-tag">
              <span>@{profile.username}</span>
              <span>•</span>
              <Mail size={13} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
              <span>{profile.email || 'No email registered'}</span>
              {profile.mobile && (
                <>
                  <span>•</span>
                  <Phone size={13} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
                  <span>{profile.mobile}</span>
                </>
              )}
            </div>

            <div className="profile-badges-row">
              <span className="p-badge p-badge-role">
                <ShieldCheck size={13} />
                <span>{profile.primary_role}</span>
              </span>

              {profile.designation && (
                <span className="p-badge p-badge-designation">
                  <Briefcase size={13} />
                  <span>{profile.designation}</span>
                </span>
              )}

              {profile.team_name && (
                <span className="p-badge p-badge-team">
                  <Building2 size={13} />
                  <span>{profile.team_name} Team</span>
                </span>
              )}

              <span className="p-badge p-badge-code">
                <span>{profile.emp_code}</span>
              </span>

              {profile.pan_number && (
                <span className="p-badge p-badge-pan" title="Permanent Account Number">
                  <CreditCard size={13} />
                  <span>PAN: {profile.pan_number}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="profile-hero-stats">
          <div className="hero-stat-box">
            <div className="hero-stat-label">Account Status</div>
            <div className="hero-stat-val" style={{ color: '#059669' }}>ACTIVE</div>
          </div>
          <div className="hero-stat-box">
            <div className="hero-stat-label">Joining Date</div>
            <div className="hero-stat-val" style={{ color: '#2563EB', fontSize: '13px' }}>
              {profile.date_of_joining || 'N/A'}
            </div>
          </div>
          <div className="hero-stat-box">
            <div className="hero-stat-label">Birthday</div>
            <div className="hero-stat-val" style={{ color: '#7C3AED', fontSize: '13px' }}>
              {profile.date_of_birth || 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Navigation Tabs */}
      <div className="profile-tabs">
        <button
          className={`profile-tab-btn ${activeTab === 'details' ? 'active' : ''}`}
          onClick={() => setActiveTab('details')}
        >
          <User size={16} />
          <span>Personal Information</span>
        </button>

        <button
          className={`profile-tab-btn ${activeTab === 'password' ? 'active' : ''}`}
          onClick={() => setActiveTab('password')}
        >
          <KeyRound size={16} />
          <span>Security &amp; Change Password</span>
        </button>

        <button
          className={`profile-tab-btn ${activeTab === 'permissions' ? 'active' : ''}`}
          onClick={() => setActiveTab('permissions')}
        >
          <Layers size={16} />
          <span>My Permissions &amp; Access</span>
        </button>
      </div>

      {/* 3. TAB 1: Password Update (Hero Section) */}
      {activeTab === 'password' && (
        <div className="profile-card">
          <div className="profile-card-header">
            <h2>
              <ShieldCheck size={20} style={{ color: '#D97706' }} />
              <span>Update Your Account Password</span>
            </h2>
            <p>
              Change your password to ensure your account and client case records remain strictly protected.
            </p>
          </div>

          {/* Password Guidelines Banner */}
          <div className="password-guidelines-box">
            <Info size={19} className="guidelines-icon" />
            <div className="guidelines-content">
              <h4>Password Security Best Practices</h4>
              <ul>
                <li>Must contain at least <strong>6 characters</strong> (recommended 8+ characters).</li>
                <li>Combine uppercase, lowercase letters, numbers, and symbols for stronger defense.</li>
                <li>Your new password will take effect immediately for all subsequent logins.</li>
              </ul>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit}>
            <div className="profile-form-grid">
              {/* Current Password Field */}
              <div className="form-field-group full-width">
                <label className="form-label" htmlFor="current-password">
                  <span>Current Password *</span>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>
                    Required to verify your identity
                  </span>
                </label>
                <div className="form-input-wrapper">
                  <input
                    id="current-password"
                    type={showCurrentPass ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Enter your existing password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="input-icon-btn"
                    onClick={() => setShowCurrentPass(!showCurrentPass)}
                    tabIndex={-1}
                    aria-label="Toggle current password visibility"
                  >
                    {showCurrentPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* New Password Field */}
              <div className="form-field-group">
                <label className="form-label" htmlFor="new-password">
                  <span>New Password *</span>
                </label>
                <div className="form-input-wrapper">
                  <input
                    id="new-password"
                    type={showNewPass ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Enter new password (min. 6 chars)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="input-icon-btn"
                    onClick={() => setShowNewPass(!showNewPass)}
                    tabIndex={-1}
                    aria-label="Toggle new password visibility"
                  >
                    {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {/* Password Strength Indicator */}
                {newPassword.length > 0 && (
                  <div className="strength-meter-wrap">
                    <div className="strength-bar-track">
                      <div
                        className="strength-bar-fill"
                        style={{
                          width: strength.width,
                          backgroundColor: strength.color,
                        }}
                      />
                    </div>
                    <span className="strength-label" style={{ color: strength.color }}>
                      {strength.text}
                    </span>
                  </div>
                )}
              </div>

              {/* Confirm Password Field */}
              <div className="form-field-group">
                <label className="form-label" htmlFor="confirm-password">
                  <span>Confirm New Password *</span>
                  {passwordsMatch && (
                    <span style={{ color: '#059669', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <Check size={12} /> Passwords match
                    </span>
                  )}
                </label>
                <div className="form-input-wrapper">
                  <input
                    id="confirm-password"
                    type={showConfirmPass ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Re-type new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="input-icon-btn"
                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                    tabIndex={-1}
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <div className="profile-form-actions">
              <button
                type="button"
                className="btn-profile-cancel"
                onClick={() => {
                  setCurrentPassword('')
                  setNewPassword('')
                  setConfirmPassword('')
                }}
                disabled={passwordSubmitting}
              >
                Clear Fields
              </button>

              <button
                type="submit"
                className="btn-profile-submit"
                disabled={passwordSubmitting || !currentPassword || !newPassword || !confirmPassword || newPassword !== confirmPassword}
              >
                <Save size={16} />
                <span>{passwordSubmitting ? 'Updating Password...' : 'Update Password'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. TAB: Personal Information (All 9 Requested Profile Fields) */}
      {activeTab === 'details' && (
        <div className="profile-card">
          <div className="profile-card-header">
            <h2>
              <User size={20} style={{ color: '#2563EB' }} />
              <span>Personal Details &amp; Profile Information</span>
            </h2>
            <p>Update your personal identity, official designation, joining date, date of birth, contact details, PAN number, and address.</p>
          </div>

          <form onSubmit={handleDetailsSubmit}>
            {/* Section 1: Official Identity & Designation */}
            <div className="profile-section-title">
              <User size={16} />
              <span>Identity &amp; Designation</span>
            </div>

            <div className="profile-form-grid">
              {/* Full Name */}
              <div className="form-field-group">
                <label className="form-label" htmlFor="full-name">
                  <span>Name *</span>
                </label>
                <input
                  id="full-name"
                  type="text"
                  className="form-input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Adv. Rohit Deshmukh"
                  required
                />
              </div>

              {/* Designation */}
              <div className="form-field-group">
                <label className="form-label" htmlFor="designation">
                  <span>Designation</span>
                </label>
                <input
                  id="designation"
                  type="text"
                  className="form-input"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  placeholder="e.g. Senior Advocate, Legal Associate, Managing Partner"
                />
              </div>

              {/* Username (Readonly) */}
              <div className="form-field-group">
                <label className="form-label">
                  <span>Username</span>
                  <span style={{ fontSize: '11px', color: '#64748B' }}>Assigned by Admin</span>
                </label>
                <input
                  type="text"
                  className="form-input readonly"
                  value={profile.username}
                  disabled
                />
              </div>

              {/* Employee Code (Readonly) */}
              <div className="form-field-group">
                <label className="form-label">
                  <span>Employee Code</span>
                  <span style={{ fontSize: '11px', color: '#64748B' }}>System UID</span>
                </label>
                <input
                  type="text"
                  className="form-input readonly"
                  value={profile.emp_code}
                  disabled
                />
              </div>
            </div>

            {/* Section 2: Important Dates */}
            <div className="profile-section-title">
              <Calendar size={16} />
              <span>Employment &amp; Birthday Dates</span>
            </div>

            <div className="profile-form-grid">
              {/* Date of Joining */}
              <div className="form-field-group">
                <label className="form-label" htmlFor="date-of-joining">
                  <span>Date of Joining</span>
                </label>
                <input
                  id="date-of-joining"
                  type="date"
                  className="form-input"
                  value={dateOfJoining}
                  onChange={(e) => setDateOfJoining(e.target.value)}
                />
              </div>

              {/* Date of Birthday */}
              <div className="form-field-group">
                <label className="form-label" htmlFor="date-of-birth">
                  <span>Date of Birthday</span>
                </label>
                <input
                  id="date-of-birth"
                  type="date"
                  className="form-input"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                />
              </div>
            </div>

            {/* Section 3: Contact & Communication */}
            <div className="profile-section-title">
              <Phone size={16} />
              <span>Contact &amp; Communication Details</span>
            </div>

            <div className="profile-form-grid">
              {/* Official / Work Email */}
              <div className="form-field-group">
                <label className="form-label" htmlFor="email-address">
                  <span>Official / Work Email</span>
                </label>
                <input
                  id="email-address"
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. name@bls.com"
                />
              </div>

              {/* Personal Email */}
              <div className="form-field-group">
                <label className="form-label" htmlFor="personal-email">
                  <span>Personal Email</span>
                </label>
                <input
                  id="personal-email"
                  type="email"
                  className="form-input"
                  value={personalEmail}
                  onChange={(e) => setPersonalEmail(e.target.value)}
                  placeholder="e.g. name.personal@gmail.com"
                />
              </div>

              {/* Mobile Number */}
              <div className="form-field-group">
                <label className="form-label" htmlFor="mobile-phone">
                  <span>Mobile Number</span>
                </label>
                <input
                  id="mobile-phone"
                  type="tel"
                  className="form-input"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="e.g. 9876543210"
                />
              </div>

              {/* Assigned Team / Department (Readonly) */}
              <div className="form-field-group">
                <label className="form-label">
                  <span>Assigned Team / Department</span>
                </label>
                <input
                  type="text"
                  className="form-input readonly"
                  value={profile.team_name || 'Management'}
                  disabled
                />
              </div>
            </div>

            {/* Section 4: Statutory Identification & Address */}
            <div className="profile-section-title">
              <CreditCard size={16} />
              <span>Statutory Identification &amp; Address</span>
            </div>

            <div className="profile-form-grid">
              {/* PAN Number */}
              <div className="form-field-group">
                <label className="form-label" htmlFor="pan-number">
                  <span>PAN Number</span>
                  <span style={{ fontSize: '11px', color: '#64748B' }}>10 Alphanumeric (e.g. ABCDE1234F)</span>
                </label>
                <input
                  id="pan-number"
                  type="text"
                  maxLength={10}
                  className="form-input"
                  style={{ textTransform: 'uppercase', fontFamily: 'var(--font-mono, monospace)', fontWeight: 600, letterSpacing: '0.05em' }}
                  value={panNumber}
                  onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                  placeholder="ABCDE1234F"
                />
              </div>

              {/* Empty placeholder column to balance grid */}
              <div className="form-field-group" style={{ opacity: 0, pointerEvents: 'none' }} aria-hidden="true">
                <span className="form-label">Placeholder</span>
                <div className="form-input" />
              </div>

              {/* Address (Full Width) */}
              <div className="form-field-group full-width">
                <label className="form-label" htmlFor="address">
                  <span>Residential / Correspondence Address</span>
                </label>
                <textarea
                  id="address"
                  rows={3}
                  className="form-textarea"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter complete residential or office address, flat/plot, landmark, city, state and PIN code..."
                />
              </div>
            </div>

            <div className="profile-form-actions">
              <button
                type="submit"
                className="btn-profile-submit"
                disabled={detailsSubmitting}
                style={{ background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)' }}
              >
                <Save size={16} />
                <span>{detailsSubmitting ? 'Saving Profile Details...' : 'Save Profile Details'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 5. TAB 3: Permissions & Access */}
      {activeTab === 'permissions' && (
        <div className="profile-card">
          <div className="profile-card-header">
            <h2>
              <Layers size={20} style={{ color: '#8B5CF6' }} />
              <span>Assigned System Modules &amp; Permissions</span>
            </h2>
            <p>
              Your role is <strong>{profile.primary_role}</strong>. Below are the functional CRM modules and tools authorized for your account.
            </p>
          </div>

          {isSuper ? (
            <div style={{ background: 'rgba(37,99,235,0.06)', border: '1px solid rgba(37,99,235,0.2)', borderRadius: '12px', padding: '16px 20px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#1D4ED8', fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>
                <ShieldCheck size={18} />
                <span>Super Administrator Privileges</span>
              </div>
              <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
                You have global cross-team access across all legal scrutiny modules, registers, cash diaries, and administrative masters.
              </p>
            </div>
          ) : null}

          <div className="permissions-grid">
            {Object.entries(MENU_LABELS).map(([key, label]) => {
              const isAllowed = isSuper || (allowedMenus && allowedMenus.includes(key))
              if (!isAllowed && !isSuper) return null

              return (
                <div key={key} className="permission-pill-card">
                  <CheckCircle2 size={16} className="permission-pill-icon" />
                  <span>{label}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
