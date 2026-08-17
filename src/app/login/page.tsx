'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import './login.css'

export default function LoginPage() {
  const router = useRouter()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword]     = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.error || 'Invalid credentials. Please try again.')
        setLoading(false)
        return
      }

      // Successful DB authentication
      router.push('/dashboard')
      router.refresh()
    } catch {
      setError('Unable to connect to authentication service. Check your connection.')
      setLoading(false)
    }
  }

  return (
    <div className="login-root">
      {/* ---- Left Hero Panel ---- */}
      <div className="login-hero">
        <div className="hero-mesh" aria-hidden="true" />

        {/* Glow orbs */}
        <div className="hero-orb hero-orb-1" aria-hidden="true" />
        <div className="hero-orb hero-orb-2" aria-hidden="true" />
        <div className="hero-orb hero-orb-3" aria-hidden="true" />

        {/* Floating particles */}
        <div className="particles-container" aria-hidden="true">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="particle" />
          ))}
        </div>

        {/* Floating feature badges */}
        <div className="hero-badges" aria-hidden="true">
          <div className="hero-badge badge-1">
            <span className="hero-badge-icon">⚖️</span>
            Case Management
          </div>
          <div className="hero-badge badge-2">
            <span className="hero-badge-icon">📋</span>
            Legal Documents
          </div>
          <div className="hero-badge badge-3">
            <span className="hero-badge-icon">👥</span>
            Client Portal
          </div>
          <div className="hero-badge badge-4">
            <span className="hero-badge-icon">📅</span>
            Court Calendar
          </div>
        </div>

        {/* Main hero content */}
        <div className="hero-emblem" aria-hidden="true">
          <div className="emblem-ring-outer" />
          <div className="emblem-ring-middle" />
          <div className="emblem-core">
            <span className="emblem-icon">⚖️</span>
          </div>
        </div>

        <div className="hero-content">
          <p className="hero-tagline">Legal Excellence Platform</p>
          <h1 className="hero-title">
            Justice Begins
            <br />
            with Order
          </h1>
          <p className="hero-subtitle">
            The complete case management ecosystem for modern legal firms.
            Track cases, manage clients, and streamline your entire practice.
          </p>

          <div className="hero-stats">
            <div className="hero-stat">
              <span className="hero-stat-number">500+</span>
              <span className="hero-stat-label">Cases</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-number">99%</span>
              <span className="hero-stat-label">Uptime</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-number">24/7</span>
              <span className="hero-stat-label">Support</span>
            </div>
          </div>
        </div>
      </div>

      {/* Vertical divider */}
      <div className="hero-divider" aria-hidden="true" />

      {/* ---- Right Form Panel ---- */}
      <div className="login-form-panel">
        <div className="form-panel-bg" aria-hidden="true" />

        <div className="login-card">
          {/* Card Header */}
          <div className="login-card-header">
            <div className="login-card-logo">
              <div className="logo-mark" aria-hidden="true">⚖️</div>
              <div className="logo-text">
                <span className="logo-name">BLS Legal</span>
                <span className="logo-sub">CRM Platform</span>
              </div>
            </div>
            <h2 className="login-card-title">Welcome back</h2>
            <p className="login-card-desc">
              Sign in with Email, Username, or Mobile Number.
            </p>
          </div>

          {/* Login Form */}
          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {/* Error message */}
            {error && (
              <div className="form-error" role="alert" aria-live="polite">
                <span aria-hidden="true">⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Identifier field — accepts email, username, or mobile */}
            <div className="form-group">
              <label htmlFor="identifier" className="form-label">
                Email / Username / Mobile
              </label>
              <div className="form-input-wrapper">
                <input
                  id="identifier"
                  type="text"
                  name="identifier"
                  className="form-input"
                  placeholder="admin, 9000000001, or name@bls.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  autoComplete="username"
                  required
                  disabled={loading}
                  aria-describedby={error ? 'login-error' : undefined}
                />
                <span className="form-input-icon" aria-hidden="true">✉️</span>
              </div>
            </div>

            {/* Password field */}
            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <div className="form-input-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  className="form-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  disabled={loading}
                />
                <span className="form-input-icon" aria-hidden="true">🔒</span>
                <button
                  type="button"
                  className="form-input-icon-right"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  id="toggle-password"
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {/* Forgot password */}
            <div className="form-row-meta">
              <button
                type="button"
                className="form-forgot-link"
                id="forgot-password-btn"
                aria-label="Forgot your password?"
              >
                Forgot password?
              </button>
            </div>

            {/* Submit */}
            <button
              id="login-submit-btn"
              type="submit"
              className="btn-login"
              disabled={loading || !identifier || !password}
            >
              {loading ? (
                <div className="btn-spinner" aria-hidden="true" />
              ) : (
                <>
                  <span>Sign In to Workspace</span>
                  <span className="btn-login-arrow" aria-hidden="true">→</span>
                </>
              )}
            </button>
          </form>

          {/* Card Footer */}
          <div className="login-card-footer">
            <div className="form-divider" aria-hidden="true">
              <div className="form-divider-line" />
              <span className="form-divider-text">Secured by BLS</span>
              <div className="form-divider-line" />
            </div>

            <div className="trust-badges">
              <div className="trust-badge">
                <span className="trust-badge-icon" aria-hidden="true">🔐</span>
                <span>256-bit SSL</span>
              </div>
              <div className="trust-badge">
                <span className="trust-badge-icon" aria-hidden="true">🛡️</span>
                <span>GDPR Compliant</span>
              </div>
              <div className="trust-badge">
                <span className="trust-badge-icon" aria-hidden="true">✅</span>
                <span>Verified</span>
              </div>
            </div>

            <p className="footer-note">
              Having trouble?{' '}
              <a href="mailto:support@blslegal.com" id="contact-support-link">
                Contact support
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
