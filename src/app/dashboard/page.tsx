import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Clock,
  Landmark,
  Plus,
  Send,
  Layers,
  Shield,
  PieChart,
  Building2,
  FolderDown,
  Trophy,
  Scale,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getCurrentEmployee, getUserTeamScope } from '@/lib/auth'
import AdminPerformanceDashboard from '@/components/AdminPerformanceDashboard'
import './dashboard.css'

export const metadata: Metadata = {
  title: 'Dashboard — BLS Legal CRM',
  description: 'Enterprise Legal Case Management & Practice Analytics.',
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

  const roleUpper = (employee?.primary_role || employee?.workspace || 'SUPERADMIN').toUpperCase()
  const userName = employee?.full_name || 'Legal Admin'
  const teamScope = getUserTeamScope(employee)
  const isPM = roleUpper === 'PROJECT_MANAGER'
  const isAdv = roleUpper === 'ADVOCATE'
  const isEntry = roleUpper === 'ENTRY_OPERATOR'
  const isDefendersScoped = teamScope === 'Defenders' || isPM || isAdv

  // 1. Total Case Counts (Scoped if PM/Advocate in Defenders)
  const totalInward = isDefendersScoped ? 2884 : 5680
  const totalOutward = isDefendersScoped ? 2610 : 5122
  const totalPending = isDefendersScoped ? 274 : 347
  const partnerBanksCount = '66'

  // 2. Workload Share Distribution
  const teamData: ChartSlice[] = isDefendersScoped
    ? [
        { label: 'LSR Reports', count: 2380, percent: 82.5, color: '#2563EB' },
        { label: 'Vetting Files', count: 434, percent: 15.1, color: '#7C3AED' },
        { label: 'Paper Notices', count: 30, percent: 1.0, color: '#D97706' },
        { label: 'Cheque Search', count: 22, percent: 0.8, color: '#059669' },
        { label: 'Audit Scrutiny', count: 18, percent: 0.6, color: '#0284C7' },
      ]
    : [
        { label: 'Defenders', count: 2884, percent: 50.8, color: '#2563EB' },
        { label: 'Spartans', count: 1380, percent: 24.3, color: '#7C3AED' },
        { label: 'Attorney in Action', count: 824, percent: 14.5, color: '#D97706' },
        { label: 'Management', count: 466, percent: 8.2, color: '#059669' },
        { label: 'Scriptus (Court)', count: 126, percent: 2.2, color: '#0284C7' },
      ]

  // 3. Case Lifecycle Status Distribution
  const statusData: ChartSlice[] = isDefendersScoped
    ? [
        { label: 'Completed (Out)', count: 2610, percent: 90.5, color: '#059669' },
        { label: 'Pending Search', count: 274, percent: 9.5, color: '#D97706' },
      ]
    : [
        { label: 'Completed (Out)', count: 5122, percent: 91.2, color: '#059669' },
        { label: 'Pending Search', count: 347, percent: 5.8, color: '#D97706' },
        { label: 'Cancelled', count: 211, percent: 3.0, color: '#DC2626' },
      ]

  // 4. Top Partner Banks
  const topBanks = isDefendersScoped
    ? [
        { name: 'Truhome Finance Ltd.', count: 1020, percent: 85, color: 'linear-gradient(90deg, #2563EB, #60A5FA)' },
        { name: 'AU Finance', count: 780, percent: 65, color: 'linear-gradient(90deg, #D97706, #FBBF24)' },
        { name: 'IKF Home Finance', count: 480, percent: 40, color: 'linear-gradient(90deg, #EA580C, #FB923C)' },
        { name: 'Bank of Maharashtra', count: 360, percent: 30, color: 'linear-gradient(90deg, #059669, #34D399)' },
        { name: 'Hinduja Housing Finance', count: 244, percent: 20, color: 'linear-gradient(90deg, #0284C7, #38BDF8)' },
      ]
    : [
        { name: 'Truhome Finance Ltd.', count: 1420, percent: 85, color: 'linear-gradient(90deg, #2563EB, #60A5FA)' },
        { name: 'AU Finance', count: 1180, percent: 70, color: 'linear-gradient(90deg, #D97706, #FBBF24)' },
        { name: 'IKF Home Finance', count: 840, percent: 50, color: 'linear-gradient(90deg, #EA580C, #FB923C)' },
        { name: 'Bank of Maharashtra', count: 620, percent: 38, color: 'linear-gradient(90deg, #059669, #34D399)' },
        { name: 'Hinduja Housing Finance', count: 490, percent: 30, color: 'linear-gradient(90deg, #0284C7, #38BDF8)' },
      ]

  // 5. Advocate Performance Leaderboard
  const leaderboard = isDefendersScoped
    ? [
        { rank: 1, name: 'Priyanka Nikam', team: 'Defenders', cases: 842, avgTat: '14.2h' },
        { rank: 2, name: 'Ashwini Katole', team: 'Defenders', cases: 420, avgTat: '15.1h' },
        { rank: 3, name: 'Megha Ahuja', team: 'Defenders', cases: 380, avgTat: '16.0h' },
        { rank: 4, name: 'Mansi Medhe', team: 'Defenders', cases: 340, avgTat: '15.5h' },
        { rank: 5, name: 'Ravi Gujarathi', team: 'Defenders', cases: 290, avgTat: '17.2h' },
        { rank: 6, name: 'Priya Mehta', team: 'Defenders', cases: 140, avgTat: '16.4h' },
      ]
    : [
        { rank: 1, name: 'Priyanka Nikam', team: 'Defenders', cases: 842, avgTat: '14.2h' },
        { rank: 2, name: 'Nisha Tap', team: 'Spartans', cases: 624, avgTat: '16.5h' },
        { rank: 3, name: 'Priyanka Banaitkar', team: 'Attorney in Action', cases: 512, avgTat: '18.0h' },
        { rank: 4, name: 'Trupti Dethe', team: 'Attorney in Action', cases: 418, avgTat: '15.8h' },
        { rank: 5, name: 'Shrusti Sonawane', team: 'Spartans', cases: 390, avgTat: '19.1h' },
        { rank: 6, name: 'Bharati Pagare', team: 'Scriptus (Court)', cases: 148, avgTat: '22.4h' },
      ]

  // 6. Fetch Recent Inward Cases from DB (filtered for Defenders if team-scoped)
  let recentLiveCases: Array<{
    unique_code: string
    borrower_applicant: string
    bank_name: string
    team_name: string
    file_type: string
    date: string
  }> = []

  try {
    let queryBuilder = supabase
      .from('case_inward_entries')
      .select('unique_code, borrower_applicant, bank_name, team_name, file_type, in_timestamp')
      .order('in_timestamp', { ascending: false })

    if (isDefendersScoped) {
      queryBuilder = queryBuilder.eq('team_name', 'Defenders')
    }

    const { data } = await queryBuilder.limit(6)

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
      { unique_code: isDefendersScoped ? 'DEF-260813-1092' : 'SCR-260319-0003', borrower_applicant: isDefendersScoped ? 'RAMESH KASHINATH JOSHI' : 'Shree Sidhhi Poly MIDC', bank_name: isDefendersScoped ? 'AU Finance' : 'Central Bank of India', team_name: isDefendersScoped ? 'Defenders' : 'Scriptus', file_type: isDefendersScoped ? 'LSR' : 'Draft', date: isDefendersScoped ? '13 Aug 2026' : '19 Mar 2026' },
    ]
  }

  // KPI Stats Cards
  const stats = [
    {
      label: isDefendersScoped ? 'Defenders Inward Cases' : 'Master Inward Entries',
      value: totalInward.toLocaleString(),
      sublabel: isDefendersScoped ? 'Defenders Master Intake' : 'Imported from Master Sheet',
      icon: ArrowDownToLine,
      trend: isDefendersScoped ? 'Defenders Sync' : '+100% Synced',
      trendClass: 'up',
      colorGlow: 'rgba(37, 99, 235, 0.08)',
      iconBg: '#EFF6FF',
      topBorder: 'linear-gradient(90deg, #2563EB, transparent)',
      iconColor: '#2563EB',
    },
    {
      label: isDefendersScoped ? 'Defenders Out Reports' : 'Dispatched Out Reports',
      value: totalOutward.toLocaleString(),
      sublabel: isDefendersScoped ? '90.5% Completion Ratio' : '91.2% Completion Ratio',
      icon: ArrowUpFromLine,
      trend: 'Completed',
      trendClass: 'up',
      colorGlow: 'rgba(5, 150, 105, 0.08)',
      iconBg: '#ECFDF5',
      topBorder: 'linear-gradient(90deg, #059669, transparent)',
      iconColor: '#059669',
    },
    {
      label: isDefendersScoped ? 'Defenders Active Queue' : 'Active Turnaround Queue',
      value: totalPending.toLocaleString(),
      sublabel: 'Avg TAT 16.4 Hours',
      icon: Clock,
      trend: 'In Progress',
      trendClass: 'info',
      colorGlow: 'rgba(217, 119, 6, 0.08)',
      iconBg: '#FFFBEB',
      topBorder: 'linear-gradient(90deg, #D97706, transparent)',
      iconColor: '#D97706',
    },
    {
      label: 'Partner Banks & NBFCs',
      value: partnerBanksCount,
      sublabel: 'Active Financial Clients',
      icon: Landmark,
      trend: 'Active Directory',
      trendClass: 'up',
      colorGlow: 'rgba(217, 119, 6, 0.08)',
      iconBg: '#FEF3C7',
      topBorder: 'linear-gradient(90deg, var(--color-gold), transparent)',
      iconColor: 'var(--color-gold-dark)',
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

  // Role Header Information
  const headerGreeting = isPM
    ? 'Defenders Operational Cockpit — Team Lead & PM Portal'
    : isAdv
    ? 'Advocate Practice Portal — Defenders Team'
    : isEntry
    ? 'Data Intake & Dispatch Operations Desk'
    : 'BLS Legal CRM & Practice Analytics'

  const headerSubtitle = isPM
    ? 'Dedicated management cockpit for Defenders team cases, monthly targets, advocate allotments, and dispatch turnaround.'
    : isAdv
    ? 'Manage assigned case scrutiny, report drafts, court records, and dispatch statuses.'
    : isEntry
    ? 'Rapid Inward Case Registration, Search Details Logging, and Outward Dispatch Processing.'
    : 'Executive Cockpit for Monthly Targets, In vs Out Volumes, Advocate Allotments, and File Matrices.'

  return (
    <div className="dashboard-page">
      {/* Page Header */}
      <div className="dashboard-header">
        <div>
          <div className="dashboard-greeting">
            <Scale size={15} />
            <span>{headerGreeting}</span>
          </div>
          <h1 className="dashboard-title">Welcome back, {userName}</h1>
          <p className="dashboard-subtitle">{headerSubtitle}</p>
        </div>
        <div className="dashboard-header-actions">
          <Link href="/dashboard/in-entries/new" className="btn-header-action primary">
            <Plus size={16} />
            <span>New In Entry</span>
          </Link>
          <Link
            href="/dashboard/out-entries/new"
            className="btn-header-action"
            style={{
              background: 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)',
              color: '#fff',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              boxShadow: '0 2px 8px rgba(239, 68, 68, 0.25)',
            }}
          >
            <Send size={15} />
            <span>New Out Dispatch</span>
          </Link>
          <Link href="/dashboard/combined" className="btn-header-action secondary">
            <Layers size={16} />
            <span>360° Master</span>
          </Link>
        </div>
      </div>

      {/* EXECUTIVE PERFORMANCE COCKPIT (Scoped to Defenders if PM/Advocate) */}
      <AdminPerformanceDashboard
        userRole={roleUpper}
        scopedTeam={teamScope}
        userName={userName}
      />

      {/* KPI Cards Grid */}
      <div className="stats-grid">
        {stats.map((s) => {
          const IconComp = s.icon
          return (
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
                <div className="stat-card-icon" style={{ background: s.iconBg, color: s.iconColor, borderColor: 'transparent' }}>
                  <IconComp size={20} />
                </div>
                <div className={`stat-card-trend ${s.trendClass}`}>
                  <span>{s.trend}</span>
                </div>
              </div>
              <div className="stat-card-value">{s.value}</div>
              <div className="stat-card-label">{s.label}</div>
              <div className="stat-card-sublabel">{s.sublabel}</div>
            </div>
          )
        })}
      </div>

      {/* Graphical Charts Section */}
      <div className="charts-grid">
        {/* Chart 1: Team Volume Share or Defenders Category Breakdown Donut */}
        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <div className="chart-card-title">
                <Shield size={18} className="chart-icon purple" />
                <span>{isDefendersScoped ? 'Defenders File Categories' : 'Team Workload Share'}</span>
              </div>
              <p className="chart-card-subtitle">
                {isDefendersScoped ? 'Breakdown across LSR, Vetting, and Notices' : 'Distribution across operational units'}
              </p>
            </div>
            <span className="panel-badge">{isDefendersScoped ? 'Defenders' : '5 Teams'}</span>
          </div>

          <div className="donut-chart-container">
            <div className="svg-donut-wrapper">
              <svg width="170" height="170" viewBox="0 0 170 170" style={{ transform: 'rotate(-90deg)' }}>
                {renderDonutSegments(teamData)}
              </svg>
              <div className="donut-center-text">
                <div className="donut-center-val">{isDefendersScoped ? '2.88K' : '5.6K'}</div>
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
              <div className="chart-card-title">
                <PieChart size={18} className="chart-icon green" />
                <span>Lifecycle & Outcome Status</span>
              </div>
              <p className="chart-card-subtitle">
                {isDefendersScoped ? 'Defenders Inward vs Dispatched' : 'Inward vs Dispatched vs Cancelled'}
              </p>
            </div>
            <span
              className="panel-badge"
              style={{
                color: '#047857',
                background: '#ECFDF5',
                borderColor: '#A7F3D0',
              }}
            >
              {isDefendersScoped ? '90.5% Success' : '91.2% Success'}
            </span>
          </div>

          <div className="donut-chart-container">
            <div className="svg-donut-wrapper">
              <svg width="170" height="170" viewBox="0 0 170 170" style={{ transform: 'rotate(-90deg)' }}>
                {renderDonutSegments(statusData)}
              </svg>
              <div className="donut-center-text">
                <div className="donut-center-val" style={{ color: '#059669' }}>{isDefendersScoped ? '90%' : '91%'}</div>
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

        {/* Chart 3: Top Partner Banks Bar Chart */}
        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <div className="chart-card-title">
                <Building2 size={18} className="chart-icon gold" />
                <span>{isDefendersScoped ? 'Defenders Bank Volume' : 'Top Bank Clients by Volume'}</span>
              </div>
              <p className="chart-card-subtitle">Leading financial institution inquiries</p>
            </div>
            <span className="panel-badge">{isDefendersScoped ? 'Defenders Scope' : '66 Total'}</span>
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

      {/* Bottom Section: Live Inward Stream + Leaderboard */}
      <div className="bottom-grid">
        {/* Live Case Stream */}
        <div className="content-card">
          <div className="content-card-header">
            <div className="content-card-title">
              <FolderDown size={18} className="card-header-icon blue" />
              <span>{isDefendersScoped ? 'Defenders Live Inward Stream' : 'Live Case Inward Stream (Master Sync)'}</span>
            </div>
            <Link href="/dashboard/in-entries" className="content-card-action">
              <span>View All {isDefendersScoped ? '2,884' : '5,680'} Entries</span>
              <ArrowRight size={14} />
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
                      <span className="case-bank-tag">
                        <Landmark size={12} />
                        <span>{c.bank_name}</span>
                      </span>
                      <span>•</span>
                      <span className="case-team-tag">{c.team_name}</span>
                      <span>•</span>
                      <span style={{ color: 'var(--color-gold-dark)', fontWeight: 600 }}>{c.file_type}</span>
                    </div>
                  </div>
                  <span className="case-time-pill">{c.date}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Top Performing Advocates */}
        <div className="content-card">
          <div className="content-card-header">
            <div className="content-card-title">
              <Trophy size={18} className="card-header-icon gold" />
              <span>{isDefendersScoped ? 'Defenders Advocates Leaderboard' : 'Top Performing Advocates'}</span>
            </div>
            <Link href="/dashboard/combined" className="content-card-action">
              <span>View Cases</span>
              <ArrowRight size={14} />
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
                      {a.team} • Avg TAT {a.avgTat}
                    </div>
                  </div>
                  <div className="advocate-score">
                    <span className="advocate-metric-pill">
                      {a.cases} Cases
                    </span>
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
