import type { Metadata } from 'next'
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Clock,
  Landmark,
  PieChart,
  FolderDown,
  Trophy,
  Scale,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react'
import { getInwardEntries, getCaseDashboardStats, getTeamLeaderboard, getTeamTopBanks, syncCaseStoreFromSupabase } from '@/lib/caseStore'
import AdminPerformanceDashboard from '@/components/AdminPerformanceDashboard'
import SharedDashboardHeader from '@/components/SharedDashboardHeader'
import LiveInwardFeed from '@/components/LiveInwardFeed'
import BankLogo from '@/components/BankLogo'

export const dynamic = 'force-dynamic'
export const revalidate = 0
import '@/app/dashboard/dashboard.css'
import './shared-dashboard.css'

export const metadata: Metadata = {
  title: 'Live Practice Dashboard — BLS Legal Services LLP',
  description: 'Enterprise Legal Case Management & Practice Operations Dashboard (Shared Public Board)',
}

interface ChartSlice {
  label: string
  count: number
  percent: number
  color: string
}

export default async function SharedDashboardPage() {
  await syncCaseStoreFromSupabase()
  // Standalone store query (Zero Auth Dependency, Public Read-Only)
  const liveStats = getCaseDashboardStats(false)
  const totalInward = liveStats.totalInward
  const totalOutward = liveStats.totalOutward
  const totalPending = liveStats.totalPending
  const partnerBanksCount = String(liveStats.partnerBanksCount)

  // Workload Share Distribution (Dynamic)
  const tc = liveStats.teamCounts || {}
  const totalForShare = Math.max(1, totalInward)
  const pct = (n: number) => Math.round((n / totalForShare) * 1000) / 10
  const teamData: ChartSlice[] = [
    { label: 'Defenders', count: tc['Defenders'] || 0, percent: pct(tc['Defenders'] || 0), color: '#2563EB' },
    { label: 'Spartans', count: tc['Spartans'] || 0, percent: pct(tc['Spartans'] || 0), color: '#7C3AED' },
    { label: 'Management', count: tc['Management'] || 0, percent: pct(tc['Management'] || 0), color: '#059669' },
    { label: 'Attorney in Action', count: tc['Attorney in Action'] || 0, percent: pct(tc['Attorney in Action'] || 0), color: '#D97706' },
  ]

  // Case Lifecycle Status Distribution (Dynamic)
  const completedPct = Math.round((totalOutward / totalForShare) * 1000) / 10
  const pendingPct = Math.max(0, Math.round((100 - completedPct) * 10) / 10)
  const statusData: ChartSlice[] = [
    { label: 'Completed (Out)', count: totalOutward, percent: completedPct, color: '#059669' },
    { label: 'Active Pending', count: totalPending, percent: pendingPct, color: '#D97706' },
  ]

  // Top Partner Banks (Dynamic)
  const topBanks = getTeamTopBanks(null, 5)

  // Top Performing Advocates Leaderboard (Dynamic)
  const leaderboard = getTeamLeaderboard(null, 6)

  // Recent Inward Cases Stream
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
    console.error('Error fetching recent inward cases for shared board:', err)
  }

  return (
    <div className="shared-dashboard-page">
      <div className="shared-dashboard-wrapper">
        {/* 1. Dedicated Public Header (No Navbar, No Sidebar) */}
        <SharedDashboardHeader />

        {/* 2. Primary KPI Cards */}
        <div className="kpi-grid">
          {/* Card 1: Total Inward */}
          <div className="kpi-card">
            <div className="kpi-card-inner">
              <div className="kpi-info">
                <span className="kpi-label">Total In Entries</span>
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
                <span className="kpi-label">Total Out Entries</span>
                <span className="kpi-value">{totalOutward.toLocaleString()}</span>
                <span className="kpi-subtext positive">
                  90.2% Completed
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
                <span className="kpi-label">Active Pending Queue</span>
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

        {/* 3. Operational Performance Cockpit (WITHOUT ANY BILLING DATA) */}
        <AdminPerformanceDashboard
          userRole="SUPERADMIN"
          hideBilling={true}
        />

        {/* 4. Visual Analytics Section */}
        <div className="analytics-section-title">
          <PieChart size={18} />
          <h2>Enterprise Practice Distribution &amp; Share</h2>
        </div>

        <div className="charts-grid">
          {/* Donut Chart 1: Team Distribution */}
          <div className="chart-card">
            <div className="chart-card-header">
              <h3 className="chart-title">5-Team Workload Share</h3>
              <span className="chart-subtitle">Based on 5,680 total logged cases</span>
            </div>

            <div className="donut-wrapper">
              <div
                className="donut-circle"
                style={{
                  background: `conic-gradient(
                    #2563EB 0% 36.3%,
                    #7C3AED 36.3% 69.3%,
                    #059669 69.3% 86.8%,
                    #D97706 86.8% 100%
                  )`,
                }}
              >
                <div className="donut-center">
                  <span className="donut-center-value">{totalInward.toLocaleString()}</span>
                  <span className="donut-center-label">Total Cases</span>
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
              <span className="chart-subtitle">Real-time master turnaround completion</span>
            </div>

            <div className="donut-wrapper">
              <div
                className="donut-circle"
                style={{
                  background: `conic-gradient(
                    #059669 0% 90.2%,
                    #D97706 90.2% 100%
                  )`,
                }}
              >
                <div className="donut-center">
                  <span className="donut-center-value">90.2%</span>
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
              <h3 className="chart-title">Top Institutional Partners</h3>
              <span className="chart-subtitle">Highest volume banks across all 5 teams</span>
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
            isDefendersScoped={false}
            title="Live In Entry Stream"
            subtitle="Real-time In entries across all teams with instant code allocation (Live Feed)"
            viewAllHref="/dashboard/in-entries"
            showTeamToggle={false}
          />

          {/* Advocate Performance Leaderboard */}
          <div className="stream-card">
            <div className="stream-card-header">
              <div>
                <h3 className="stream-title">
                  <Trophy size={18} style={{ color: '#D97706' }} />
                  <span>Top Performing Advocates</span>
                </h3>
                <p className="stream-subtitle">
                  Highest Out entry completion volumes &amp; average turnaround time
                </p>
              </div>
              <span className="panel-badge">Practice Leaders</span>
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

        {/* 6. Clean Footer */}
        <footer className="shared-dashboard-footer">
          <div className="shared-footer-left">
            <Scale size={16} style={{ color: '#D97706' }} />
            <span>BLS - Bhokarikar Legal Services LLP</span>
            <span>•</span>
            <span>Enterprise Legal Practice Analytics</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="shared-footer-badge">
              <ShieldCheck size={13} style={{ color: '#059669' }} />
              Public Read-Only Stream (No Billing Data)
            </span>
            <span>Live Auto-Sync</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
