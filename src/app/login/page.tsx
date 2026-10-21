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
  AlertCircle,
  ArrowRight,
  Sparkles,
  Layers,
  Gavel,
  Landmark,
  Shield,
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

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (loading) return

    // Read current values directly from form elements in case browser autofilled without triggering React state
    const form = e.currentTarget
    const idVal = ((form.elements.namedItem('identifier') as HTMLInputElement)?.value ?? identifier).trim()
    const passVal = (form.elements.namedItem('password') as HTMLInputElement)?.value ?? password

    if (!idVal || !passVal) {
      setError('Please enter your username, email, or mobile number and password')
      return
    }

    setIdentifier(idVal)
    setPassword(passVal)
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: idVal,
          password: passVal,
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

      window.location.href = '/dashboard'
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
            <div className="login-brand-logo-wrap">
              <img
                src="/images/bls-law-firm-logo.png"
                alt="BLS Law Firm — Bhokarikar Legal Services LLP"
                className="login-brand-img"
              />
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
              Comprehensive legal case management and practice analytics platform for advocates, legal teams, and banking partners.
            </p>

            {/* Value Props 3-Card Grid */}
            <div className="hero-features-grid">
              <div className="hero-feature-card">
                <div className="feature-card-icon blue">
                  <Layers size={17} />
                </div>
                <div className="feature-card-text">
                  <div className="feature-card-title">Complete Case Management</div>
                  <div className="feature-card-desc">End-to-end In Entry to Out Entry lifecycle tracking.</div>
                </div>
              </div>

              <div className="hero-feature-card">
                <div className="feature-card-icon gold">
                  <Trophy size={17} />
                </div>
                <div className="feature-card-text">
                  <div className="feature-card-title">Advocate Workload & Reports</div>
                  <div className="feature-card-desc">Real-time team workload distribution and completed case reports.</div>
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
              <span className="stat-label">Case Completion Rate</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat-box">
              <span className="stat-number">16.4h</span>
              <span className="stat-label">Avg Completion Time</span>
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

          {/* Elevated Pure White Frosted Login Card */}
          <div className="login-card">
            {/* Card Header */}
            <div className="login-card-header">
              <div className="login-card-brand-wrap">
                <img
                  src="/images/bls-law-firm-logo.png"
                  alt="BLS Law Firm — Bhokarikar Legal Services LLP"
                  className="login-card-brand-img"
                />
              </div>
              <h2 className="login-card-title">Sign In to Workspace</h2>
              <p className="login-card-desc">
                Enter your credentials to access your enterprise workspace.
              </p>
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

              {/* Submit Button */}
              <button
                id="login-submit-btn"
                type="submit"
                className="btn-login"
                disabled={loading}
                suppressHydrationWarning
              >
                {loading ? (
                  <>
                    <div className="btn-spinner" aria-hidden="true" />
                    <span>Signing in to Workspace...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Workspace</span>
                    <ArrowRight size={17} className="btn-login-arrow" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
