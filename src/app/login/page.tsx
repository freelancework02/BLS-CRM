'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  Scale,
  Briefcase,
  FileText,
  Users,
  Calendar,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Layers,
  Gavel,
  Landmark,
  Shield,
  Activity,
  Zap,
  Building2,
  Award,
  Trophy,
  Clock
} from 'lucide-react'
import './login.css'

export default function LoginPage() {
  const router = useRouter()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword]     = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Quick preset helper
  const handlePresetLogin = (presetId: string, presetPass: string) => {
    setIdentifier(presetId)
    setPassword(presetPass)
    setError(null)
  }

  // Interactive subtle particle legal constellation canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth)
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight)

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return
      width = canvas.width = canvas.parentElement.clientWidth
      height = canvas.height = canvas.parentElement.clientHeight
    }
    window.addEventListener('resize', handleResize)

    // Particle nodes
    const particleCount = 45
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 2 + 1.5,
      color: Math.random() > 0.5 ? 'rgba(217, 119, 6, 0.4)' : 'rgba(37, 99, 235, 0.35)',
    }))

    const render = () => {
      ctx.clearRect(0, 0, width, height)

      // Connect near particles with delicate gold/blue lines
      for (let i = 0; i < particleCount; i++) {
        for (let j = i + 1; j < particleCount; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 130) {
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.strokeStyle = `rgba(203, 213, 225, ${0.45 * (1 - dist / 130)})`
            ctx.lineWidth = 0.8
            ctx.stroke()
          }
        }
      }

      // Draw particle points
      particles.forEach((p) => {
        p.x += p.vx
        p.y += p.vy

        if (p.x < 0 || p.x > width) p.vx *= -1
        if (p.y < 0 || p.y > height) p.vy *= -1

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.fill()
      })

      animationFrameId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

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
        setError(data.error || 'Invalid credentials. Please verify your details.')
        setLoading(false)
        return
      }

      try {
        if (data.employee) {
          localStorage.setItem('bls_session', JSON.stringify(data.employee))
        }
      } catch {
        // fallback
      }

      router.push('/dashboard')
      router.refresh()
    } catch {
      setError('Unable to reach the authentication service. Please check your connection.')
      setLoading(false)
    }
  }

  return (
    <div className="login-root">
      {/* Background Ambient Canvas */}
      <canvas ref={canvasRef} className="login-matrix-canvas" aria-hidden="true" />

      {/* Ambient background glow orbs */}
      <div className="login-bg-glow glow-1" aria-hidden="true" />
      <div className="login-bg-glow glow-2" aria-hidden="true" />
      <div className="login-bg-glow glow-3" aria-hidden="true" />

      <div className="login-container-wrapper">
        {/* ============================================================
            LEFT HERO SHOWCASE PANEL
            ============================================================ */}
        <div className="login-hero">
          {/* Header Brand */}
          <div className="login-brand-header">
            <div className="login-brand-emblem">
              <Scale size={22} className="logo-svg-icon" />
            </div>
            <div className="login-brand-titles">
              <span className="login-brand-name">BLS LEGAL</span>
              <span className="login-brand-sub">Enterprise Practice Suite</span>
            </div>
            <div className="hero-status-pill">
              <span className="live-dot" />
              <span>Operational v2.4</span>
            </div>
          </div>

          {/* Core Hero Message */}
          <div className="hero-main-content">
            <div className="hero-tagline-chip">
              <Sparkles size={13} />
              <span>India&apos;s Premier Legal Case Ecosystem</span>
            </div>
            <h1 className="hero-title">
              Precision Law.
              <br />
              <span className="hero-title-highlight">Automated Order.</span>
            </h1>
            <p className="hero-subtitle">
              Comprehensive case intelligence platform engineered for legal firms, financial institutions, and advocates. Manage 5,000+ case lifecycles with zero latency.
            </p>

            {/* Value Props 3-Card Grid */}
            <div className="hero-features-grid">
              <div className="hero-feature-card">
                <div className="feature-card-icon blue">
                  <Layers size={17} />
                </div>
                <div className="feature-card-text">
                  <div className="feature-card-title">360° Case Lifecycles</div>
                  <div className="feature-card-desc">End-to-end inward intake to final outward dispatch tracking.</div>
                </div>
              </div>

              <div className="hero-feature-card">
                <div className="feature-card-icon gold">
                  <Trophy size={17} />
                </div>
                <div className="feature-card-text">
                  <div className="feature-card-title">Advocate Workload & TAT</div>
                  <div className="feature-card-desc">Real-time team workload distribution & turnaround analytics.</div>
                </div>
              </div>

              <div className="hero-feature-card">
                <div className="feature-card-icon green">
                  <Landmark size={17} />
                </div>
                <div className="feature-card-text">
                  <div className="feature-card-title">66+ Partner Banks</div>
                  <div className="feature-card-desc">AU Finance, Truhome, IKF, and nationalized institution integrations.</div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Live Metrics */}
          <div className="hero-stats-footer">
            <div className="hero-stat-box">
              <span className="stat-number">5,680+</span>
              <span className="stat-label">Logged Master Cases</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat-box">
              <span className="stat-number">91.2%</span>
              <span className="stat-label">TAT Completion Rate</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat-box">
              <span className="stat-number">16.4h</span>
              <span className="stat-label">Avg Turnaround Time</span>
            </div>
          </div>
        </div>

        {/* ============================================================
            RIGHT AUTHENTICATION PANEL WITH DECORATIVE WATERMARKS
            ============================================================ */}
        <div className="login-form-panel">
          {/* Subtle Decorative Background Legal Watermark Graphic */}
          <div className="watermark-legal-emblem" aria-hidden="true">
            <Scale size={320} className="watermark-svg" />
          </div>

          {/* Floating Decorative Badges */}
          <div className="floating-deco-badge top-right">
            <ShieldCheck size={14} className="deco-badge-icon green" />
            <span>ISO 27001 & SOC2 Verified</span>
          </div>

          <div className="floating-deco-badge bottom-left">
            <Activity size={14} className="deco-badge-icon blue" />
            <span>Live Supabase Cloud Gateway</span>
          </div>

          {/* Elevated Pure White Frosted Login Card */}
          <div className="login-card">
            {/* Card Header */}
            <div className="login-card-header">
              <div className="login-card-logo">
                <div className="logo-mark" aria-hidden="true">
                  <Scale size={20} />
                </div>
                <div className="logo-text">
                  <span className="logo-name">BLS Legal</span>
                  <span className="logo-sub">Enterprise Portal</span>
                </div>
              </div>
              <h2 className="login-card-title">Sign In to Workspace</h2>
              <p className="login-card-desc">
                Enter your credentials or choose a quick role preset below.
              </p>
            </div>

            {/* Quick Demo Role Selector Chips */}
            <div className="role-preset-toolbar" suppressHydrationWarning>
              <span className="preset-label">Quick Logins:</span>
              <div className="preset-chips" suppressHydrationWarning>
                <button
                  type="button"
                  className="preset-chip"
                  onClick={() => handlePresetLogin('admin', 'BLS@Admin#2026')}
                  title="Admin Login"
                  suppressHydrationWarning
                >
                  <Shield size={11} />
                  <span>Admin</span>
                </button>
                <button
                  type="button"
                  className="preset-chip"
                  onClick={() => handlePresetLogin('rahul.sharma', 'BLS@Manager#2026')}
                  title="Team Leader Login"
                  suppressHydrationWarning
                >
                  <Briefcase size={11} />
                  <span>Team Leader</span>
                </button>
                <button
                  type="button"
                  className="preset-chip"
                  onClick={() => handlePresetLogin('priya.mehta', 'BLS@Advocate#2026')}
                  title="Advocate Login"
                  suppressHydrationWarning
                >
                  <Scale size={11} />
                  <span>Advocate</span>
                </button>
                <button
                  type="button"
                  className="preset-chip"
                  onClick={() => handlePresetLogin('amit.kumar', 'BLS@Entry#2026')}
                  title="Entry Operator Login"
                  suppressHydrationWarning
                >
                  <FileText size={11} />
                  <span>Operator</span>
                </button>
              </div>
            </div>

            {/* Login Form */}
            <form className="login-form" onSubmit={handleSubmit} noValidate suppressHydrationWarning>
              {/* Error Alert */}
              {error && (
                <div className="form-error" role="alert" aria-live="polite">
                  <AlertCircle size={17} className="form-error-icon" />
                  <span>{error}</span>
                </div>
              )}

              {/* Identifier Input */}
              <div className="form-group" suppressHydrationWarning>
                <label htmlFor="identifier" className="form-label">
                  Username / Email / Mobile Number
                </label>
                <div className="form-input-wrapper" suppressHydrationWarning>
                  <input
                    id="identifier"
                    type="text"
                    name="identifier"
                    className="form-input"
                    placeholder="e.g. admin, rahul.sharma, or 9000000001"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    autoComplete="username"
                    required
                    disabled={loading}
                    suppressHydrationWarning
                  />
                  <span className="form-input-icon" aria-hidden="true">
                    <Mail size={17} />
                  </span>
                </div>
              </div>

              {/* Password Input */}
              <div className="form-group" suppressHydrationWarning>
                <label htmlFor="password" className="form-label">
                  Security Password
                </label>
                <div className="form-input-wrapper" suppressHydrationWarning>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    className="form-input"
                    placeholder="Enter account password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    disabled={loading}
                    suppressHydrationWarning
                  />
                  <span className="form-input-icon" aria-hidden="true">
                    <Lock size={17} />
                  </span>
                  <button
                    type="button"
                    className="form-input-icon-right"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    id="toggle-password"
                    tabIndex={0}
                    suppressHydrationWarning
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {/* Security Meta */}
              <div className="form-row-meta">
                <span className="form-secure-note">
                  <ShieldCheck size={13} />
                  <span>256-Bit Encrypted Channel</span>
                </span>
                <span className="form-help-text">Credentials saved in password.txt</span>
              </div>

              {/* Submit Button */}
              <button
                id="login-submit-btn"
                type="submit"
                className="btn-login"
                disabled={loading || !identifier || !password}
                suppressHydrationWarning
              >
                {loading ? (
                  <div className="btn-spinner" aria-hidden="true" />
                ) : (
                  <>
                    <span>Sign In to Workspace</span>
                    <ArrowRight size={17} className="btn-login-arrow" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            {/* Footer Trust Section */}
            <div className="login-card-footer">
              <div className="trust-badges">
                <div className="trust-badge">
                  <Lock size={13} className="trust-badge-icon" />
                  <span>SSL Encrypted</span>
                </div>
                <div className="trust-badge">
                  <ShieldCheck size={13} className="trust-badge-icon" />
                  <span>RBAC Access</span>
                </div>
                <div className="trust-badge">
                  <CheckCircle2 size={13} className="trust-badge-icon" />
                  <span>Audit Logged</span>
                </div>
              </div>

              <p className="footer-note">
                BLS Legal CRM &bull; Legal Practice Management System &copy; {new Date().getFullYear()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
