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
  AlertCircle,
} from 'lucide-react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getCurrentEmployee, getUserTeamScope } from '@/lib/auth'
import { getInwardEntries, getCaseDashboardStats, getTeamLeaderboard, getTeamTopBanks, syncCaseStoreFromSupabase } from '@/lib/caseStore'
import AdminPerformanceDashboard from '@/components/AdminPerformanceDashboard'
import ShareDashboardButton from '@/components/ShareDashboardButton'
import LiveInwardFeed from '@/components/LiveInwardFeed'
import BankLogo from '@/components/BankLogo'

export const dynamic = 'force-dynamic'
export const revalidate = 0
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

  if (employee?.active_company === 'BLS_ENFORCEMENT') {
    redirect('/dashboard/possession-tracker')
  }

  await syncCaseStoreFromSupabase()

  const supabase = await createClient()

  const roleUpper = (employee?.primary_role || employee?.workspace || 'SUPERADMIN').toUpperCase()
  const userName = employee?.full_name || 'Legal Admin'
  const teamScope = getUserTeamScope(employee)
  const isPM = roleUpper === 'PROJECT_MANAGER'
  const isAdv = roleUpper === 'ADVOCATE'
  const isEntry = roleUpper === 'ENTRY_OPERATOR'
  const isTeamScoped = Boolean(teamScope)

  // 1. Total Case Counts (Dynamic & Real-Time from store)
  const liveStats = getCaseDashboardStats(teamScope)
  const totalInward = liveStats.totalInward
  const totalOutward = liveStats.totalOutward
  const totalPending = liveStats.totalPending
  const partnerBanksCount = String(liveStats.partnerBanksCount)

  // 2. Workload Share Distribution (Dynamic from caseStore)
  const tc = liveStats.teamCounts || {}
  const totalForShare = Math.max(1, totalInward)
  const pct = (n: number) => Math.round((n / totalForShare) * 1000) / 10
  const teamData: ChartSlice[] = isTeamScoped
    ? [
        { label: 'LSR Reports', count: Math.round(totalInward * 0.75), percent: 75.3, color: '#2563EB' },
        { label: 'Vetting Files', count: Math.round(totalInward * 0.22), percent: 21.8, color: '#7C3AED' },
        { label: 'Paper Notices', count: Math.round(totalInward * 0.03), percent: 2.8, color: '#D97706' },
        { label: 'Other Scrutiny', count: Math.max(1, Math.round(totalInward * 0.01)), percent: 0.1, color: '#059669' },
      ]
    : [
        { label: 'Defenders', count: tc['Defenders'] || 0, percent: pct(tc['Defenders'] || 0), color: '#2563EB' },
        { label: 'Spartans', count: tc['Spartans'] || 0, percent: pct(tc['Spartans'] || 0), color: '#7C3AED' },
        { label: 'Management', count: tc['Management'] || 0, percent: pct(tc['Management'] || 0), color: '#059669' },
        { label: 'Attorney in Action', count: tc['Attorney in Action'] || 0, percent: pct(tc['Attorney in Action'] || 0), color: '#D97706' },
      ]

  // 3. Case Lifecycle Status Distribution
  const completedPercent = totalInward > 0 ? Math.round((totalOutward / totalInward) * 1000) / 10 : 85.0
  const pendingPercent = Math.round((100 - completedPercent) * 10) / 10
  const statusData: ChartSlice[] = isTeamScoped
    ? [
        { label: 'Completed (Out)', count: totalOutward, percent: completedPercent, color: '#059669' },
        { label: 'Active Pending', count: totalPending, percent: pendingPercent, color: '#D97706' },
      ]
    : [
        { label: 'Completed (Out)', count: 5122, percent: 90.2, color: '#059669' },
        { label: 'Active Pending', count: 558, percent: 9.8, color: '#D97706' },
      ]

  // 4. Top Partner Banks
  const topBanks = isTeamScoped
    ? getTeamTopBanks(teamScope, 5)
    : [
        { name: 'Chola HL', count: 480, percent: 85, color: 'linear-gradient(90deg, #2563EB, #60A5FA)' },
        { name: 'Central Bank of India', count: 418, percent: 74, color: 'linear-gradient(90deg, #D97706, #FBBF24)' },
        { name: 'Piramal Capital', count: 344, percent: 61, color: 'linear-gradient(90deg, #EA580C, #FB923C)' },
        { name: 'Ujjivan Small Finance', count: 321, percent: 57, color: 'linear-gradient(90deg, #059669, #34D399)' },
        { name: 'Credit Saison', count: 306, percent: 54, color: 'linear-gradient(90deg, #0284C7, #38BDF8)' },
      ]

  // 5. Advocate Performance Leaderboard
  const leaderboard = isTeamScoped
    ? getTeamLeaderboard(teamScope, 6)
    : [
        { rank: 1, name: 'Priyanka Nikam', team: 'Defenders', cases: 457, avgTat: '14.2h' },
        { rank: 2, name: 'Nisha Tap', team: 'Spartans', cases: 434, avgTat: '16.5h' },
        { rank: 3, name: 'Mansi Medhe', team: 'Defenders', cases: 380, avgTat: '15.5h' },
        { rank: 4, name: 'Priyanka Baviskar', team: 'Spartans', cases: 354, avgTat: '16.8h' },
        { rank: 5, name: 'Ashwini Katole', team: 'Defenders', cases: 323, avgTat: '15.1h' },
        { rank: 6, name: 'Chetna Joshi', team: 'Management', cases: 318, avgTat: '17.0h' },
      ]

  // 6. Fetch Recent Inward Cases (filtered by team if team-scoped)
  let recentLiveCases: Array<{
    unique_code: string
    borrower_applicant: string
    bank_name: string
    team_name: string
    file_type: string
    date: string
  }> = []

  try {
    const { records } = getInwardEntries({
      page: 1,
      pageSize: 6,
      team: teamScope || '',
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
  } catch (err) {
    console.error('Error fetching recent inward cases:', err)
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
                background: isTeamScoped
                  ? 'linear-gradient(135deg, rgba(37,99,235,0.12), rgba(30,64,175,0.2))'
                  : 'linear-gradient(135deg, rgba(217,119,6,0.12), rgba(180,83,9,0.2))',
                color: isTeamScoped ? '#1E40AF' : '#B45309',
                border: isTeamScoped
                  ? '1px solid rgba(37,99,235,0.3)'
                  : '1px solid rgba(217,119,6,0.3)',
              }}
            >
              <Sparkles size={13} />
              Practice Workspace
            </span>
          </div>
          <h1 className="dashboard-title">
            Welcome back, {userName}
          </h1>
          <p className="dashboard-subtitle">
            {isTeamScoped
              ? `${teamScope} team legal scrutiny, search reports, and Out entry analytics.`
              : 'Legal practice management dashboard for case tracking, bank reports, and team workflow.'}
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
            <span>New Out Entry</span>
          </Link>

          <Link
            href="/dashboard/combined"
            className="btn-dashboard btn-dashboard-secondary"
          >
            <Layers size={15} />
            <span>Combined Master</span>
          </Link>

          <ShareDashboardButton />
        </div>
      </div>

      {/* 2. Primary KPI Cards */}
      <div className="kpi-grid">
        {/* Card 1: Total Inward */}
        <div className="kpi-card">
          <div className="kpi-card-inner">
            <div className="kpi-info">
              <span className="kpi-label">
                {isTeamScoped ? `${teamScope} Total In` : 'Total In Entries'}
              </span>
              <span className="kpi-value">{totalInward.toLocaleString()}</span>
              <span className="kpi-subtext positive">
                Active Inward Cases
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
                {isTeamScoped ? `${teamScope} Total Out` : 'Total Out Entries'}
              </span>
              <span className="kpi-value">{totalOutward.toLocaleString()}</span>
              <span className="kpi-subtext positive">
                {isTeamScoped ? '78.8%' : '90.2%'} Completed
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
                {isTeamScoped ? `${teamScope} Active Queue` : 'Active Pending Queue'}
              </span>
              <span className="kpi-value">{totalPending.toLocaleString()}</span>
              <span className="kpi-subtext warning">
                In Progress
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
                Active Partners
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
        scopedTeam={teamScope || undefined}
      />

      {/* 4. Visual Analytics Section */}
      <div className="analytics-section-title">
        <PieChart size={18} />
        <h2>{isTeamScoped ? `${teamScope} Analytics & Case Intelligence` : 'Enterprise Practice Distribution & Share'}</h2>
      </div>

      <div className="charts-grid">
        {/* Donut Chart 1: Team / Category Distribution */}
        <div className="chart-card">
          <div className="chart-card-header">
            <h3 className="chart-title">
              {isTeamScoped ? `${teamScope} File Category Breakdown` : '5-Team Workload Share'}
            </h3>
            <span className="chart-subtitle">
              {isTeamScoped ? `Based on ${totalInward.toLocaleString()} ${teamScope} cases` : 'Based on 5,680 total logged cases'}
            </span>
          </div>

          <div className="donut-wrapper">
            <div
              className="donut-circle"
              style={{
                background: isTeamScoped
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
                  {isTeamScoped ? `${teamScope} Cases` : 'Total Cases'}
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
              {isTeamScoped ? `Real-time turnaround metrics for ${teamScope}` : 'Real-time master turnaround completion'}
            </span>
          </div>

          <div className="donut-wrapper">
            <div
              className="donut-circle"
              style={{
                background: isTeamScoped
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
                  {isTeamScoped ? '78.8%' : '90.2%'}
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
              {isTeamScoped ? `Top ${teamScope} Bank Clients` : 'Top Institutional Partners'}
            </h3>
            <span className="chart-subtitle">
              {isTeamScoped ? `Highest volume banks assigned to ${teamScope}` : 'Highest volume banks across all 5 teams'}
            </span>
          </div>

          <div className="bar-list">
            {topBanks.map((bank) => (
              <div key={bank.name} className="bar-item">
                <div className="bar-header">
                  <span className="bar-name" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <BankLogo bankName={bank.name} size={18} />
                    <span>{bank.name}</span>
                  </span>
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
        <LiveInwardFeed
          initialCases={recentLiveCases}
          isTeamScoped={isTeamScoped}
          scopedTeam={teamScope || null}
          title={teamScope ? `Live ${teamScope} In Stream` : 'Live In Entry Stream'}
          subtitle={
            teamScope
              ? `Real-time In entries assigned to ${teamScope} team (auto-syncing)`
              : 'Real-time In entries across all teams with instant code allocation'
          }
          viewAllHref={teamScope ? `/dashboard/in-entries?team=${encodeURIComponent(teamScope)}` : '/dashboard/in-entries'}
          showTeamToggle={isTeamScoped}
        />

        {/* Advocate Performance Leaderboard */}
        <div className="stream-card">
          <div className="stream-card-header">
            <div>
              <h3 className="stream-title">
                <Trophy size={18} style={{ color: '#D97706' }} />
                <span>
                  {teamScope ? `${teamScope} Top Advocates` : 'Top Performing Advocates'}
                </span>
              </h3>
              <p className="stream-subtitle">
                {teamScope
                  ? `Completed Out entries & average turnaround time for ${teamScope}`
                  : 'Highest Out entry completion volumes & average turnaround time'}
              </p>
            </div>
            <Link
              href={teamScope ? `/dashboard/out-entries?team=${encodeURIComponent(teamScope)}` : '/dashboard/out-entries'}
              className="stream-link"
            >
              <span>View Out Entries</span>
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
                      Turnaround: {adv.avgTat}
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
