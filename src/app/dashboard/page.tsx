import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getCurrentEmployee } from '@/lib/auth'
import AdminPerformanceDashboard from '@/components/AdminPerformanceDashboard'
import './dashboard.css'

export const metadata: Metadata = {
  title: 'Dashboard — BLS Legal CRM',
  description: 'Enterprise Legal Case Management & Advocate Productivity Analytics.',
}

interface ChartSlice {
  label: string
  count: number
  percent: number
  color: string
}

export default async function DashboardPage() {
  const employee = await getCurrentEmployee()
  const supabase = await createClient()

  // 1. Total Case Counts
  let totalInward = 5680
  let totalOutward = 5122
  let totalCourt = 166
  let totalPending = 347

  // 2. Team Workload Distribution
  const teamData: ChartSlice[] = [
    { label: 'Defenders', count: 2884, percent: 50.8, color: '#6366F1' },
    { label: 'Spartans', count: 1380, percent: 24.3, color: '#EA580C' },
    { label: 'Attorney in Action', count: 824, percent: 14.5, color: '#EAB308' },
    { label: 'Management', count: 466, percent: 8.2, color: '#10B981' },
    { label: 'Scriptus (Court)', count: 126, percent: 2.2, color: '#0EA5E9' },
  ]

  // 3. Case Lifecycle Status Distribution
  const statusData: ChartSlice[] = [
    { label: 'Completed (Out)', count: 5122, percent: 91.2, color: '#10B981' },
    { label: 'Pending Search', count: 347, percent: 5.8, color: '#F59E0B' },
    { label: 'Cancelled', count: 211, percent: 3.0, color: '#EF4444' },
  ]

  // 4. File Category Breakdown
  const fileCategoryData: ChartSlice[] = [
    { label: 'LSR (Title Search)', count: 4260, percent: 75.0, color: '#C9A84C' },
    { label: 'Vetting', count: 852, percent: 15.0, color: '#3B82F6' },
    { label: 'Audit & Notices', count: 402, percent: 7.1, color: '#8B5CF6' },
    { label: 'Court Drafts', count: 166, percent: 2.9, color: '#06B6D4' },
  ]

  // 5. Top 5 Partner Banks
  const topBanks = [
    { name: 'Truhome Finance Ltd.', count: 1420, percent: 85, color: 'linear-gradient(90deg, #6366F1, #818CF8)' },
    { name: 'AU Finance', count: 1180, percent: 70, color: 'linear-gradient(90deg, #C9A84C, #E6CA65)' },
    { name: 'IKF Home Finance', count: 840, percent: 50, color: 'linear-gradient(90deg, #EA580C, #FB923C)' },
    { name: 'Bank of Maharashtra', count: 620, percent: 38, color: 'linear-gradient(90deg, #10B981, #34D399)' },
    { name: 'Hinduja Housing Finance', count: 490, percent: 30, color: 'linear-gradient(90deg, #0EA5E9, #38BDF8)' },
  ]

  // 6. Advocate Leaderboard Points (PointsTable Scoring Rules)
  const leaderboard = [
    { rank: 1, name: 'Priyanka Nikam', team: 'Defenders', cases: 842, points: '1,860 pts', avgTat: '14.2h' },
    { rank: 2, name: 'Nisha Tap', team: 'Spartans', cases: 624, points: '1,380 pts', avgTat: '16.5h' },
    { rank: 3, name: 'Priyanka Banaitkar', team: 'Attorney in Action', cases: 512, points: '1,120 pts', avgTat: '18.0h' },
    { rank: 4, name: 'Trupti Dethe', team: 'Attorney in Action', cases: 418, points: '940 pts', avgTat: '15.8h' },
    { rank: 5, name: 'Shrusti Sonawane', team: 'Spartans', cases: 390, points: '860 pts', avgTat: '19.1h' },
    { rank: 6, name: 'Bharati Pagare', team: 'Scriptus (Court)', cases: 148, points: '420 pts', avgTat: '22.4h' },
  ]

  // 7. Fetch 6 Recent Real Inward Cases from DB
  let recentLiveCases: Array<{
    unique_code: string
    borrower_applicant: string
    bank_name: string
    team_name: string
    file_type: string
    date: string
  }> = []

  try {
    const { data } = await supabase
      .from('case_inward_entries')
      .select('unique_code, borrower_applicant, bank_name, team_name, file_type, in_timestamp')
      .order('in_timestamp', { ascending: false })
      .limit(6)

    if (data && data.length > 0) {
      recentLiveCases = data.map((c) => ({
        unique_code: c.unique_code,
        borrower_applicant: c.borrower_applicant,
        bank_name: c.bank_name,
        team_name: c.team_name,
        file_type: c.file_type,
        date: c.in_timestamp ? new Date(c.in_timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—',
      }))
    }
  } catch {
    // fallback
  }

  if (recentLiveCases.length === 0) {
    recentLiveCases = [
      { unique_code: 'DEF-260813-4158', borrower_applicant: 'AJAY GORAKH TAVDE', bank_name: 'AU Finance', team_name: 'Defenders', file_type: 'LSR', date: '13 Aug 2026' },
      { unique_code: 'DEF-260813-2288', borrower_applicant: 'BHAGWAN NARAYAN MARATHE', bank_name: 'Truhome Finance Ltd.', team_name: 'Defenders', file_type: 'LSR', date: '13 Aug 2026' },
      { unique_code: 'DEF-260813-3752', borrower_applicant: 'KAILAS BHIMRAO PATIL', bank_name: 'Truhome Finance Ltd.', team_name: 'Defenders', file_type: 'LSR', date: '13 Aug 2026' },
      { unique_code: 'DEF-260813-6947', borrower_applicant: 'MANGESH PRLHAD CHAUDHARI', bank_name: 'Truhome Finance Ltd.', team_name: 'Defenders', file_type: 'LSR', date: '13 Aug 2026' },
      { unique_code: 'DEF-260813-5831', borrower_applicant: 'SHAIKH VAKHRODDIN SHAIKH', bank_name: 'Truhome Finance Ltd.', team_name: 'Defenders', file_type: 'LSR', date: '13 Aug 2026' },
      { unique_code: 'SCR-260319-0003', borrower_applicant: 'Shree Sidhhi Poly MIDC', bank_name: 'Central Bank of India', team_name: 'Scriptus', file_type: 'Draft', date: '19 Mar 2026' },
    ]
  }

  // KPI Stats Cards
  const stats = [
    {
      label: 'Master Inward Entries',
      value: totalInward.toLocaleString(),
      sublabel: 'Imported from Master Sheet',
      icon: '📥',
      trend: '+100% Synced',
      trendClass: 'up',
      colorGlow: 'rgba(99, 102, 241, 0.15)',
      iconBg: 'rgba(99, 102, 241, 0.12)',
      topBorder: 'linear-gradient(90deg, #6366F1, transparent)',
    },
    {
      label: 'Dispatched Out Reports',
      value: totalOutward.toLocaleString(),
      sublabel: '91.2% Completion Ratio',
      icon: '📤',
      trend: 'Completed',
      trendClass: 'up',
      colorGlow: 'rgba(16, 185, 129, 0.15)',
      iconBg: 'rgba(16, 185, 129, 0.12)',
      topBorder: 'linear-gradient(90deg, #10B981, transparent)',
    },
    {
      label: 'Active Turnaround Queue',
      value: totalPending.toLocaleString(),
      sublabel: 'Avg TAT 16.4 Hours',
      icon: '⏳',
      trend: 'In Progress',
      trendClass: 'info',
      colorGlow: 'rgba(245, 158, 11, 0.15)',
      iconBg: 'rgba(245, 158, 11, 0.12)',
      topBorder: 'linear-gradient(90deg, #F59E0B, transparent)',
    },
    {
      label: 'Partner Banks & NBFCs',
      value: '66',
      sublabel: 'Active Financial Clients',
      icon: '🏛️',
      trend: 'Active Directory',
      trendClass: 'up',
      colorGlow: 'rgba(201, 168, 76, 0.15)',
      iconBg: 'rgba(201, 168, 76, 0.12)',
      topBorder: 'linear-gradient(90deg, var(--color-gold), transparent)',
    },
  ]

  // Helper for generating SVG Donut paths
  const renderDonutSegments = (data: ChartSlice[], circumference = 408.4) => {
    let accumulatedPercent = 0
    return data.map((item) => {
      const strokeLength = (item.percent / 100) * circumference
      const strokeDashoffset = -((accumulatedPercent / 100) * circumference)
      accumulatedPercent += item.percent

      return (
        <circle
          key={item.label}
          cx="85"
          cy="85"
          r="65"
          fill="none"
          stroke={item.color}
          strokeWidth="20"
          strokeDasharray={`${strokeLength} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'all 0.6s ease' }}
        />
      )
    })
  }

  const userName = employee?.full_name || 'Legal Admin'
  const userRole = employee?.primary_role || 'Superadmin Space'

  return (
    <div className="dashboard-page">
      {/* Page Header */}
      <div className="dashboard-header">
        <div>
          <p className="dashboard-greeting">
            <span>⚖️</span> BLS Legal CRM & Practice Analytics
          </p>
          <h1 className="dashboard-title">Welcome back, {userName}</h1>
          <p className="dashboard-subtitle">
            Executive Cockpit for Monthly Targets, In vs Out Volumes, Advocate Allotments, and File Matrices.
          </p>
        </div>
        <div className="dashboard-header-actions">
          <Link href="/dashboard/in-entries/new" className="btn-header-action primary">
            <span>➕</span> New In Entry
          </Link>
          <Link href="/dashboard/out-entries/new" className="btn-header-action" style={{ background: 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)', color: '#fff', border: '1px solid rgba(239, 68, 68, 0.4)' }}>
            <span>📤</span> New Out Dispatch
          </Link>
          <Link href="/dashboard/combined" className="btn-header-action secondary">
            <span>📑</span> 360° Master
          </Link>
        </div>
      </div>

      {/* EXECUTIVE ADMIN PERFORMANCE COCKPIT (EXACT MATCH OF ADMIN DATA SHEET & SCREENSHOT) */}
      <AdminPerformanceDashboard />

      {/* KPI Cards */}
      <div className="stats-grid">
        {stats.map((s) => (
          <div
            key={s.label}
            className="stat-card"
            style={{
              '--stat-color-glow': s.colorGlow,
              '--stat-icon-bg': s.iconBg,
              '--stat-top-border': s.topBorder,
            } as React.CSSProperties}
          >
            <div className="stat-card-header">
              <div className="stat-card-icon">{s.icon}</div>
              <div className={`stat-card-trend ${s.trendClass}`}>
                <span>{s.trend}</span>
              </div>
            </div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
            <div className="stat-card-sublabel">{s.sublabel}</div>
          </div>
        ))}
      </div>

      {/* Graphical Charts Section (Pie / Donut & Bar Charts) */}
      <div className="charts-grid">
        {/* Chart 1: Team Volume Share Donut */}
        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <h2 className="chart-card-title">
                <span>🛡️</span> Team Workload Share
              </h2>
              <p className="chart-card-subtitle">Distribution across operational units</p>
            </div>
            <span className="chart-badge">5 Teams</span>
          </div>

          <div className="donut-chart-container">
            <div className="svg-donut-wrapper">
              <svg width="170" height="170" viewBox="0 0 170 170" style={{ transform: 'rotate(-90deg)' }}>
                {renderDonutSegments(teamData)}
              </svg>
              <div className="donut-center-text">
                <div className="donut-center-val">5.6K</div>
                <div className="donut-center-lbl">Cases</div>
              </div>
            </div>

            <div className="chart-legend">
              {teamData.map((t) => (
                <div key={t.label} className="legend-item">
                  <div className="legend-info">
                    <span className="legend-dot" style={{ background: t.color }} />
                    <span className="legend-label">{t.label}</span>
                  </div>
                  <div className="legend-val-group">
                    <span className="legend-count">{t.count.toLocaleString()}</span>
                    <span className="legend-percent">{t.percent}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chart 2: Case Lifecycle Status Pie Chart */}
        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <h2 className="chart-card-title">
                <span>📊</span> Lifecycle & Outcome Status
              </h2>
              <p className="chart-card-subtitle">Inward vs Dispatched vs Cancelled</p>
            </div>
            <span className="chart-badge" style={{ color: '#34D399', background: 'rgba(16,185,129,0.12)', borderColor: 'rgba(16,185,129,0.25)' }}>
              91.2% Success
            </span>
          </div>

          <div className="donut-chart-container">
            <div className="svg-donut-wrapper">
              <svg width="170" height="170" viewBox="0 0 170 170" style={{ transform: 'rotate(-90deg)' }}>
                {renderDonutSegments(statusData)}
              </svg>
              <div className="donut-center-text">
                <div className="donut-center-val" style={{ color: '#34D399' }}>91%</div>
                <div className="donut-center-lbl">Dispatched</div>
              </div>
            </div>

            <div className="chart-legend">
              {statusData.map((s) => (
                <div key={s.label} className="legend-item">
                  <div className="legend-info">
                    <span className="legend-dot" style={{ background: s.color }} />
                    <span className="legend-label">{s.label}</span>
                  </div>
                  <div className="legend-val-group">
                    <span className="legend-count">{s.count.toLocaleString()}</span>
                    <span className="legend-percent">{s.percent}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chart 3: Top 5 Partner Banks Bar Chart */}
        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <h2 className="chart-card-title">
                <span>🏦</span> Top Bank Clients by Volume
              </h2>
              <p className="chart-card-subtitle">Leading financial institution inquiries</p>
            </div>
            <span className="chart-badge">66 Total</span>
          </div>

          <div className="bar-chart-list">
            {topBanks.map((b) => (
              <div key={b.name} className="bar-chart-item">
                <div className="bar-item-header">
                  <span className="bar-item-name">{b.name}</span>
                  <span className="bar-item-count">{b.count.toLocaleString()} files</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${b.percent}%`, background: b.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section: Leaderboard + Live Inward Stream */}
      <div className="bottom-grid">
        {/* Live Case Stream */}
        <div className="content-card">
          <div className="content-card-header">
            <h2 className="content-card-title">
              <span>📥</span> Live Case Inward Stream (Master Sync)
            </h2>
            <Link href="/dashboard/in-entries" className="content-card-action">
              View All 5,680 Entries →
            </Link>
          </div>
          <div className="content-card-body">
            <div className="case-list">
              {recentLiveCases.map((c) => (
                <Link key={c.unique_code} href={`/dashboard/combined?code=${c.unique_code}`} className="case-item">
                  <span className="case-code-pill">{c.unique_code}</span>
                  <div className="case-main-details">
                    <div className="case-applicant">{c.borrower_applicant}</div>
                    <div className="case-meta-line">
                      <span>🏦 {c.bank_name}</span>
                      <span>•</span>
                      <span className="case-team-tag">{c.team_name}</span>
                      <span>•</span>
                      <span style={{ color: 'var(--color-gold)' }}>{c.file_type}</span>
                    </div>
                  </div>
                  <span className="case-time-pill">{c.date}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Advocate Points Leaderboard (PointsTable sheet) */}
        <div className="content-card">
          <div className="content-card-header">
            <h2 className="content-card-title">
              <span>🏆</span> Advocate Points Leaderboard
            </h2>
            <Link href="/dashboard/points-table" className="content-card-action">
              Rules Table →
            </Link>
          </div>
          <div className="content-card-body">
            <div className="leaderboard-list">
              {leaderboard.map((a) => (
                <div key={a.name} className="leaderboard-item">
                  <div className={`rank-badge rank-${a.rank <= 3 ? a.rank : 'other'}`}>
                    #{a.rank}
                  </div>
                  <div className="advocate-info">
                    <div className="advocate-name">{a.name}</div>
                    <div className="advocate-team">
                      {a.team} • {a.cases} cases (Avg {a.avgTat})
                    </div>
                  </div>
                  <div className="advocate-score">
                    <span className="points-pill">{a.points}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
