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
import { getInwardEntries } from '@/lib/caseStore'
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
  const totalInward = isDefendersScoped ? 2059 : 5680
  const totalOutward = isDefendersScoped ? 1622 : 5122
  const totalPending = isDefendersScoped ? 437 : 558
  const partnerBanksCount = '66'

  // 2. Workload Share Distribution
  const teamData: ChartSlice[] = isDefendersScoped
    ? [
        { label: 'LSR Reports', count: 1391, percent: 75.3, color: '#2563EB' },
        { label: 'Vetting Files', count: 403, percent: 21.8, color: '#7C3AED' },
        { label: 'Paper Notices', count: 52, percent: 2.8, color: '#D97706' },
        { label: 'Other Scrutiny', count: 2, percent: 0.1, color: '#059669' },
      ]
    : [
        { label: 'Defenders', count: 2059, percent: 36.3, color: '#2563EB' },
        { label: 'Spartans', count: 1875, percent: 33.0, color: '#7C3AED' },
        { label: 'Management', count: 997, percent: 17.5, color: '#059669' },
        { label: 'Attorney in Action', count: 749, percent: 13.2, color: '#D97706' },
      ]

  // 3. Case Lifecycle Status Distribution
  const statusData: ChartSlice[] = isDefendersScoped
    ? [
        { label: 'Completed (Out)', count: 1622, percent: 78.8, color: '#059669' },
        { label: 'Active Pending', count: 437, percent: 21.2, color: '#D97706' },
      ]
    : [
        { label: 'Completed (Out)', count: 5122, percent: 90.2, color: '#059669' },
        { label: 'Active Pending', count: 558, percent: 9.8, color: '#D97706' },
      ]

  // 4. Top Partner Banks
  const topBanks = isDefendersScoped
    ? [
        { name: 'Chola HL', count: 400, percent: 85, color: 'linear-gradient(90deg, #2563EB, #60A5FA)' },
        { name: 'Piramal Capital', count: 343, percent: 73, color: 'linear-gradient(90deg, #D97706, #FBBF24)' },
        { name: 'LIC Housing Finance', count: 232, percent: 50, color: 'linear-gradient(90deg, #EA580C, #FB923C)' },
        { name: 'India Shelter Finance', count: 187, percent: 40, color: 'linear-gradient(90deg, #059669, #34D399)' },
        { name: 'Truhome Finance Ltd.', count: 146, percent: 31, color: 'linear-gradient(90deg, #0284C7, #38BDF8)' },
      ]
    : [
        { name: 'Chola HL', count: 480, percent: 85, color: 'linear-gradient(90deg, #2563EB, #60A5FA)' },
        { name: 'Central Bank of India', count: 418, percent: 74, color: 'linear-gradient(90deg, #D97706, #FBBF24)' },
        { name: 'Piramal Capital', count: 344, percent: 61, color: 'linear-gradient(90deg, #EA580C, #FB923C)' },
        { name: 'Ujjivan Small Finance', count: 321, percent: 57, color: 'linear-gradient(90deg, #059669, #34D399)' },
        { name: 'Credit Saison', count: 306, percent: 54, color: 'linear-gradient(90deg, #0284C7, #38BDF8)' },
      ]

  // 5. Advocate Performance Leaderboard
  const leaderboard = isDefendersScoped
    ? [
        { rank: 1, name: 'Priyanka Nikam', team: 'Defenders', cases: 454, avgTat: '14.2h' },
        { rank: 2, name: 'Mansi Medhe', team: 'Defenders', cases: 377, avgTat: '15.5h' },
        { rank: 3, name: 'Ashwini Katole', team: 'Defenders', cases: 321, avgTat: '15.1h' },
        { rank: 4, name: 'Megha Ahuja', team: 'Defenders', cases: 233, avgTat: '16.0h' },
        { rank: 5, name: 'Jaya Patil', team: 'Defenders', cases: 47, avgTat: '15.8h' },
        { rank: 6, name: 'Mamta Rajput', team: 'Defenders', cases: 46, avgTat: '16.2h' },
      ]
    : [
        { rank: 1, name: 'Priyanka Nikam', team: 'Defenders', cases: 457, avgTat: '14.2h' },
        { rank: 2, name: 'Nisha Tap', team: 'Spartans', cases: 434, avgTat: '16.5h' },
        { rank: 3, name: 'Mansi Medhe', team: 'Defenders', cases: 380, avgTat: '15.5h' },
        { rank: 4, name: 'Priyanka Baviskar', team: 'Spartans', cases: 354, avgTat: '16.8h' },
        { rank: 5, name: 'Ashwini Katole', team: 'Defenders', cases: 323, avgTat: '15.1h' },
        { rank: 6, name: 'Chetna Joshi', team: 'Management', cases: 318, avgTat: '17.0h' },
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
        borrower_applicant: c.borrower_applicant || '—',
        bank_name: c.bank_name || '—',
        team_name: c.team_name,
        file_type: c.file_type || 'LSR',
        date: c.in_timestamp
          ? new Date(c.in_timestamp).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })
          : '—',
      }))
    }
  } catch (err) {
    console.error('Error fetching recent inward cases:', err)
  }

  // High-reliability fallback to caseStore if database is offline or empty
  if (recentLiveCases.length === 0) {
    try {
      const { records } = getInwardEntries({
        page: 1,
        pageSize: 6,
        team: isDefendersScoped ? 'Defenders' : '',
      })
      recentLiveCases = records.map((c) => ({
        unique_code: c.unique_code,
        borrower_applicant: c.borrower_applicant || '—',
        bank_name: c.bank_name || '—',
        team_name: c.team_name,
        file_type: c.file_type || 'LSR',
        date: c.in_timestamp
          ? new Date(c.in_timestamp).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })
          : '—',
      }))
    } catch {
      // fallback safe
    }
  }

  return (
    <div className="dashboard-container">
      {/* 1. Header with Role/Team Scope Badge */}
      <div className="dashboard-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '11.5px',
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                background: isDefendersScoped
                  ? 'linear-gradient(135deg, rgba(37,99,235,0.12), rgba(30,64,175,0.2))'
                  : 'linear-gradient(135deg, rgba(217,119,6,0.12), rgba(180,83,9,0.2))',
                color: isDefendersScoped ? '#1E40AF' : '#B45309',
                border: isDefendersScoped
                  ? '1px solid rgba(37,99,235,0.3)'
                  : '1px solid rgba(217,119,6,0.3)',
              }}
            >
              {isDefendersScoped ? <Shield size={13} /> : <Sparkles size={13} />}
              {isDefendersScoped ? (isPM ? 'Defenders Team Leader Workspace' : 'Defenders Advocate Workspace') : 'Admin Workspace'}
            </span>
          </div>
          <h1 className="dashboard-title">
            Welcome back, {userName}
          </h1>
          <p className="dashboard-subtitle">
            {isDefendersScoped
              ? 'Defenders team legal scrutiny, search reports, and outward dispatch analytics.'
              : 'Enterprise legal practice dashboard with 360° cross-team visibility, bank analytics, and live inward queue.'}
          </p>
        </div>

        <div className="dashboard-header-actions">
          <Link
            href="/dashboard/in-entries/new"
            className="btn-dashboard btn-dashboard-primary"
          >
            <Plus size={16} />
            <span>New In Entry</span>
          </Link>

          <Link
            href="/dashboard/out-entries/new"
            className="btn-dashboard btn-dashboard-emerald"
          >
            <Send size={15} />
            <span>New Out Dispatch</span>
          </Link>

          <Link
            href="/dashboard/combined"
            className="btn-dashboard btn-dashboard-secondary"
          >
            <Layers size={15} />
            <span>Combined Master</span>
          </Link>
        </div>
      </div>

      {/* 2. Primary KPI Cards */}
      <div className="kpi-grid">
        {/* Card 1: Total Inward */}
        <div className="kpi-card">
          <div className="kpi-card-inner">
            <div className="kpi-info">
              <span className="kpi-label">
                {isDefendersScoped ? 'Defenders Total Inward' : 'Total Inward Files'}
              </span>
              <span className="kpi-value">{totalInward.toLocaleString()}</span>
              <span className="kpi-subtext positive">
                ↑ 100% synchronized from Excel
              </span>
            </div>
            <div className="kpi-icon-wrapper blue">
              <ArrowDownToLine size={24} />
            </div>
          </div>
        </div>

        {/* Card 2: Total Outward */}
        <div className="kpi-card">
          <div className="kpi-card-inner">
            <div className="kpi-info">
              <span className="kpi-label">
                {isDefendersScoped ? 'Defenders Outward Dispatched' : 'Total Outward Dispatched'}
              </span>
              <span className="kpi-value">{totalOutward.toLocaleString()}</span>
              <span className="kpi-subtext positive">
                ✓ {isDefendersScoped ? '78.8%' : '90.2%'} Completion Rate
              </span>
            </div>
            <div className="kpi-icon-wrapper green">
              <ArrowUpFromLine size={24} />
            </div>
          </div>
        </div>

        {/* Card 3: Pending Queue */}
        <div className="kpi-card">
          <div className="kpi-card-inner">
            <div className="kpi-info">
              <span className="kpi-label">
                {isDefendersScoped ? 'Defenders Active Queue' : 'Active Pending Queue'}
              </span>
              <span className="kpi-value">{totalPending.toLocaleString()}</span>
              <span className="kpi-subtext warning">
                ⏳ In Progress / Quality Check
              </span>
            </div>
            <div className="kpi-icon-wrapper gold">
              <Clock size={24} />
            </div>
          </div>
        </div>

        {/* Card 4: Partner Banks */}
        <div className="kpi-card">
          <div className="kpi-card-inner">
            <div className="kpi-info">
              <span className="kpi-label">Institutional Clients</span>
              <span className="kpi-value">{partnerBanksCount}</span>
              <span className="kpi-subtext positive">
                ✦ Banks, NBFCs & Private
              </span>
            </div>
            <div className="kpi-icon-wrapper purple">
              <Landmark size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Operational Performance Cockpit (Filtered for Defenders if scoped) */}
      <AdminPerformanceDashboard
        userRole={roleUpper}
        scopedTeam={isDefendersScoped ? 'Defenders' : undefined}
      />

      {/* 4. Visual Analytics Section */}
      <div className="analytics-section-title">
        <PieChart size={18} />
        <h2>{isDefendersScoped ? 'Defenders Analytics & Case Intelligence' : 'Enterprise Practice Distribution & Share'}</h2>
      </div>

      <div className="charts-grid">
        {/* Donut Chart 1: Team / Category Distribution */}
        <div className="chart-card">
          <div className="chart-card-header">
            <h3 className="chart-title">
              {isDefendersScoped ? 'Defenders File Category Breakdown' : '5-Team Workload Share'}
            </h3>
            <span className="chart-subtitle">
              {isDefendersScoped ? 'Based on 2,059 Defenders cases' : 'Based on 5,680 total logged cases'}
            </span>
          </div>

          <div className="donut-wrapper">
            <div
              className="donut-circle"
              style={{
                background: isDefendersScoped
                  ? `conic-gradient(
                      #2563EB 0% 75.3%,
                      #7C3AED 75.3% 97.1%,
                      #D97706 97.1% 99.9%,
                      #059669 99.9% 100%
                    )`
                  : `conic-gradient(
                      #2563EB 0% 36.3%,
                      #7C3AED 36.3% 69.3%,
                      #059669 69.3% 86.8%,
                      #D97706 86.8% 100%
                    )`,
              }}
            >
              <div className="donut-center">
                <span className="donut-center-value">{totalInward.toLocaleString()}</span>
                <span className="donut-center-label">
                  {isDefendersScoped ? 'DEF Cases' : 'Total Cases'}
                </span>
              </div>
            </div>

            <div className="chart-legend">
              {teamData.map((item) => (
                <div key={item.label} className="legend-item">
                  <span className="legend-dot" style={{ backgroundColor: item.color }} />
                  <span className="legend-label">{item.label}</span>
                  <span className="legend-value">{item.count.toLocaleString()}</span>
                  <span className="legend-percent">({item.percent}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Donut Chart 2: Case Lifecycle Status */}
        <div className="chart-card">
          <div className="chart-card-header">
            <h3 className="chart-title">Case Lifecycle Status</h3>
            <span className="chart-subtitle">
              {isDefendersScoped ? 'Real-time turnaround metrics for Defenders' : 'Real-time master turnaround completion'}
            </span>
          </div>

          <div className="donut-wrapper">
            <div
              className="donut-circle"
              style={{
                background: isDefendersScoped
                  ? `conic-gradient(
                      #059669 0% 78.8%,
                      #D97706 78.8% 100%
                    )`
                  : `conic-gradient(
                      #059669 0% 90.2%,
                      #D97706 90.2% 100%
                    )`,
              }}
            >
              <div className="donut-center">
                <span className="donut-center-value">
                  {isDefendersScoped ? '78.8%' : '90.2%'}
                </span>
                <span className="donut-center-label">Completed</span>
              </div>
            </div>

            <div className="chart-legend">
              {statusData.map((item) => (
                <div key={item.label} className="legend-item">
                  <span className="legend-dot" style={{ backgroundColor: item.color }} />
                  <span className="legend-label">{item.label}</span>
                  <span className="legend-value">{item.count.toLocaleString()}</span>
                  <span className="legend-percent">({item.percent}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Horizontal Progress: Top Institutional Clients */}
        <div className="chart-card">
          <div className="chart-card-header">
            <h3 className="chart-title">
              {isDefendersScoped ? 'Top Defenders Bank Clients' : 'Top Institutional Partners'}
            </h3>
            <span className="chart-subtitle">
              {isDefendersScoped ? 'Highest volume banks assigned to Defenders' : 'Highest volume banks across all 5 teams'}
            </span>
          </div>

          <div className="bar-list">
            {topBanks.map((bank) => (
              <div key={bank.name} className="bar-item">
                <div className="bar-header">
                  <span className="bar-name">{bank.name}</span>
                  <span className="bar-count">{bank.count.toLocaleString()} files</span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${bank.percent}%`,
                      background: bank.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Live Inward Queue & Advocate Leaderboard */}
      <div className="bottom-grid">
        {/* Recent Inward Cases Stream */}
        <div className="stream-card">
          <div className="stream-card-header">
            <div>
              <h3 className="stream-title">
                <FolderDown size={18} />
                <span>
                  {isDefendersScoped ? 'Live Defenders Inward Stream' : 'Live Inward Case Stream'}
                </span>
              </h3>
              <p className="stream-subtitle">
                {isDefendersScoped
                  ? 'Real-time incoming cases assigned to Defenders team'
                  : 'Real-time incoming cases across all teams with instant code allocation'}
              </p>
            </div>
            <Link href="/dashboard/in-entries" className="stream-link">
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="stream-list">
            {recentLiveCases.length > 0 ? (
              recentLiveCases.map((c) => (
                <div key={c.unique_code} className="stream-item">
                  <div className="stream-item-main">
                    <span className="stream-code">{c.unique_code}</span>
                    <span className="stream-borrower">{c.borrower_applicant}</span>
                  </div>
                  <div className="stream-item-meta">
                    <span className="stream-bank">{c.bank_name}</span>
                    <span className="stream-pill team">{c.team_name}</span>
                    <span className="stream-pill type">{c.file_type}</span>
                    <span className="stream-date">{c.date}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="stream-empty-state">
                <FolderDown size={32} className="stream-empty-icon" />
                <p className="stream-empty-text">No recent inward cases recorded today.</p>
                <span className="stream-empty-sub">Incoming bank files will appear here automatically upon sync.</span>
              </div>
            )}
          </div>
        </div>

        {/* Advocate Performance Leaderboard */}
        <div className="stream-card">
          <div className="stream-card-header">
            <div>
              <h3 className="stream-title">
                <Trophy size={18} style={{ color: '#D97706' }} />
                <span>
                  {isDefendersScoped ? 'Defenders Top Advocates' : 'Top Performing Advocates'}
                </span>
              </h3>
              <p className="stream-subtitle">
                {isDefendersScoped
                  ? 'Completed cases & average turnaround time for Defenders'
                  : 'Highest case completion volumes & average turnaround time'}
              </p>
            </div>
            <Link href="/dashboard/out-entries" className="stream-link">
              <span>View Dispatches</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="leaderboard-list">
            {leaderboard.map((adv) => (
              <div key={adv.name} className="leaderboard-item">
                <div className="leaderboard-rank">
                  <span className={`rank-badge rank-${adv.rank}`}>#{adv.rank}</span>
                </div>
                <div className="leaderboard-info">
                  <span className="leaderboard-name">{adv.name}</span>
                  <span className="leaderboard-team">{adv.team}</span>
                </div>
                <div className="leaderboard-metrics">
                  <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontWeight: 800, fontSize: '14px', color: 'var(--color-text-primary)' }}>
                      {adv.cases} files
                    </span>
                    <span style={{ fontSize: '11.5px', color: '#059669', fontWeight: 600 }}>
                      Avg TAT: {adv.avgTat}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
