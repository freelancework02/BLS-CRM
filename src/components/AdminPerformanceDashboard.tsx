'use client'

import React, { useState } from 'react'
import {
  Calendar,
  CreditCard,
  Target,
  Zap,
  TableProperties,
  BarChart3,
  Users,
  Shield,
  Swords,
  Scale,
  Building2,
  ArrowDownToLine,
  ArrowUpFromLine,
  FileSpreadsheet,
  FileCheck,
  TrendingUp,
  Layers,
  Sparkles,
  ChevronRight,
  Clock
} from 'lucide-react'

interface MonthData {
  monthKey: string
  monthLabel: string
  dateRange: string
  billing: number
  targetLsrVetting: number
  targetFiling: number
  targetRemaining: {
    AIA: number
    DEF: number
    MGT: number
    SPT: number
  }
  teams: Array<{
    name: string
    code: string
    in: number
    out: number
    pending: number
    completion: number
  }>
  grandTotal: {
    in: number
    out: number
    pending: number
    completion: number
  }
  advocates: {
    AIA: {
      in: Array<{ name: string; count: number }>
      out: Array<{ name: string; count: number }>
    }
    DEF: {
      in: Array<{ name: string; count: number }>
      out: Array<{ name: string; count: number }>
    }
    MGT: {
      in: Array<{ name: string; count: number }>
      out: Array<{ name: string; count: number }>
    }
    SPT: {
      in: Array<{ name: string; count: number }>
      out: Array<{ name: string; count: number }>
    }
  }
  outStats: Array<{
    team: string
    audit: number
    cheque: number
    lsr: number
    paperEng: number
    paperMar: number
    vetting: number
    total: number
  }>
  inStats: Array<{
    team: string
    audit: number
    cheque: number
    lsr: number
    paperEng: number
    paperMar: number
    vetting: number
    total: number
  }>
}

const MONTHLY_DATA: Record<string, MonthData> = {
  'aug-26': {
    monthKey: 'aug-26',
    monthLabel: 'August 2026',
    dateRange: '1-Aug-2026 to 1-Sep-2026',
    billing: 750200,
    targetLsrVetting: 1200,
    targetFiling: 50,
    targetRemaining: {
      AIA: 142,
      DEF: 539,
      MGT: 244,
      SPT: 603,
    },
    teams: [
      { name: 'Defenders', code: 'DEF', in: 143, out: 100, pending: 43, completion: 70 },
      { name: 'Spartans', code: 'SPT', in: 155, out: 127, pending: 28, completion: 82 },
      { name: 'Attorney in Action', code: 'AIA', in: 68, out: 46, pending: 22, completion: 68 },
      { name: 'Management', code: 'MGT', in: 133, out: 51, pending: 82, completion: 38 },
    ],
    grandTotal: { in: 499, out: 324, pending: 175, completion: 65 },
    advocates: {
      AIA: {
        in: [
          { name: 'Tanuja Shirude', count: 29 },
          { name: 'Mona Sandecha', count: 28 },
          { name: 'Priyanka Banaitkar', count: 11 },
        ],
        out: [
          { name: 'Tanuja Shirude', count: 20 },
          { name: 'Mona Sandecha', count: 18 },
          { name: 'Priyanka Banaitkar', count: 9 },
        ],
      },
      DEF: {
        in: [
          { name: 'Priyanka Nikam', count: 33 },
          { name: 'Ashwini Katole', count: 27 },
          { name: 'Megha Ahuja', count: 27 },
          { name: 'Mansi Medhe', count: 25 },
          { name: 'Ravi Gujarathi', count: 23 },
          { name: 'Dinesh Savdekar', count: 4 },
          { name: 'Aarti Chauhan', count: 2 },
          { name: 'Jaya Patil', count: 1 },
          { name: 'Mamta Rajput', count: 1 },
        ],
        out: [
          { name: 'Priyanka Nikam', count: 29 },
          { name: 'Ashwini Katole', count: 22 },
          { name: 'Megha Ahuja', count: 20 },
          { name: 'Mansi Medhe', count: 16 },
          { name: 'Ravi Gujarathi', count: 10 },
          { name: 'Dinesh Savdekar', count: 3 },
        ],
      },
      MGT: {
        in: [
          { name: 'Advocate 1', count: 48 },
          { name: 'Advocate 2', count: 42 },
          { name: 'Advocate 3', count: 43 },
        ],
        out: [
          { name: 'Advocate 1', count: 22 },
          { name: 'Advocate 2', count: 18 },
          { name: 'Advocate 3', count: 11 },
        ],
      },
      SPT: {
        in: [
          { name: 'Nisha Tap', count: 42 },
          { name: 'Kavita Shinde', count: 40 },
          { name: 'Shrusti Sonawane', count: 38 },
          { name: 'Ankita Joshi', count: 35 },
        ],
        out: [
          { name: 'Nisha Tap', count: 38 },
          { name: 'Shrusti Sonawane', count: 32 },
          { name: 'Ankita Joshi', count: 30 },
          { name: 'Kavita Shinde', count: 27 },
        ],
      },
    },
    outStats: [
      { team: 'Defenders', audit: 3, cheque: 4, lsr: 78, paperEng: 1, paperMar: 2, vetting: 12, total: 100 },
      { team: 'Spartans', audit: 2, cheque: 3, lsr: 105, paperEng: 2, paperMar: 1, vetting: 14, total: 127 },
      { team: 'Attorney in Action', audit: 1, cheque: 2, lsr: 35, paperEng: 0, paperMar: 1, vetting: 7, total: 46 },
      { team: 'Management', audit: 2, cheque: 1, lsr: 42, paperEng: 0, paperMar: 1, vetting: 5, total: 51 },
      { team: 'Grand Total', audit: 8, cheque: 10, lsr: 260, paperEng: 3, paperMar: 5, vetting: 38, total: 324 },
    ],
    inStats: [
      { team: 'Defenders', audit: 4, cheque: 5, lsr: 112, paperEng: 2, paperMar: 2, vetting: 18, total: 143 },
      { team: 'Spartans', audit: 2, cheque: 4, lsr: 128, paperEng: 2, paperMar: 1, vetting: 18, total: 155 },
      { team: 'Attorney in Action', audit: 1, cheque: 2, lsr: 52, paperEng: 1, paperMar: 1, vetting: 11, total: 68 },
      { team: 'Management', audit: 3, cheque: 2, lsr: 110, paperEng: 1, paperMar: 2, vetting: 15, total: 133 },
      { team: 'Grand Total', audit: 10, cheque: 13, lsr: 402, paperEng: 6, paperMar: 6, vetting: 62, total: 499 },
    ],
  },
  'jul-26': {
    monthKey: 'jul-26',
    monthLabel: 'July 2026',
    dateRange: '1-Jul-2026 to 31-Jul-2026',
    billing: 920400,
    targetLsrVetting: 1400,
    targetFiling: 60,
    targetRemaining: {
      AIA: 110,
      DEF: 410,
      MGT: 190,
      SPT: 480,
    },
    teams: [
      { name: 'Defenders', code: 'DEF', in: 210, out: 185, pending: 25, completion: 88 },
      { name: 'Spartans', code: 'SPT', in: 195, out: 172, pending: 23, completion: 88 },
      { name: 'Attorney in Action', code: 'AIA', in: 92, out: 78, pending: 14, completion: 85 },
      { name: 'Management', code: 'MGT', in: 160, out: 135, pending: 25, completion: 84 },
    ],
    grandTotal: { in: 657, out: 570, pending: 87, completion: 87 },
    advocates: {
      AIA: { in: [{ name: 'Mona Sandecha', count: 45 }], out: [{ name: 'Mona Sandecha', count: 40 }] },
      DEF: { in: [{ name: 'Priyanka Nikam', count: 68 }], out: [{ name: 'Priyanka Nikam', count: 62 }] },
      MGT: { in: [{ name: 'Advocate 1', count: 60 }], out: [{ name: 'Advocate 1', count: 52 }] },
      SPT: { in: [{ name: 'Nisha Tap', count: 72 }], out: [{ name: 'Nisha Tap', count: 65 }] },
    },
    outStats: [
      { team: 'Defenders', audit: 5, cheque: 6, lsr: 148, paperEng: 2, paperMar: 3, vetting: 21, total: 185 },
      { team: 'Spartans', audit: 4, cheque: 5, lsr: 138, paperEng: 2, paperMar: 2, vetting: 21, total: 172 },
      { team: 'Attorney in Action', audit: 2, cheque: 3, lsr: 62, paperEng: 1, paperMar: 1, vetting: 9, total: 78 },
      { team: 'Management', audit: 3, cheque: 4, lsr: 112, paperEng: 1, paperMar: 2, vetting: 13, total: 135 },
      { team: 'Grand Total', audit: 14, cheque: 18, lsr: 460, paperEng: 6, paperMar: 8, vetting: 64, total: 570 },
    ],
    inStats: [
      { team: 'Defenders', audit: 5, cheque: 7, lsr: 168, paperEng: 3, paperMar: 3, vetting: 24, total: 210 },
      { team: 'Spartans', audit: 4, cheque: 6, lsr: 155, paperEng: 2, paperMar: 3, vetting: 25, total: 195 },
      { team: 'Attorney in Action', audit: 2, cheque: 3, lsr: 74, paperEng: 1, paperMar: 1, vetting: 11, total: 92 },
      { team: 'Management', audit: 4, cheque: 5, lsr: 132, paperEng: 2, paperMar: 2, vetting: 15, total: 160 },
      { team: 'Grand Total', audit: 15, cheque: 21, lsr: 529, paperEng: 8, paperMar: 9, vetting: 75, total: 657 },
    ],
  },
  'master-all': {
    monthKey: 'master-all',
    monthLabel: 'All-Time Combined Master',
    dateRange: 'Full 5,680 Case History',
    billing: 18450000,
    targetLsrVetting: 6000,
    targetFiling: 300,
    targetRemaining: {
      AIA: 64,
      DEF: 274,
      MGT: 46,
      SPT: 150,
    },
    teams: [
      { name: 'Defenders', code: 'DEF', in: 2884, out: 2610, pending: 274, completion: 91 },
      { name: 'Spartans', code: 'SPT', in: 1380, out: 1230, pending: 150, completion: 89 },
      { name: 'Attorney in Action', code: 'AIA', in: 824, out: 760, pending: 64, completion: 92 },
      { name: 'Management', code: 'MGT', in: 466, out: 420, pending: 46, completion: 90 },
    ],
    grandTotal: { in: 5680, out: 5122, pending: 558, completion: 90 },
    advocates: {
      AIA: { in: [{ name: 'AIA Master Team', count: 824 }], out: [{ name: 'AIA Master Team', count: 760 }] },
      DEF: { in: [{ name: 'Defenders Master Team', count: 2884 }], out: [{ name: 'Defenders Master Team', count: 2610 }] },
      MGT: { in: [{ name: 'Management Master Team', count: 466 }], out: [{ name: 'Management Master Team', count: 420 }] },
      SPT: { in: [{ name: 'Spartans Master Team', count: 1380 }], out: [{ name: 'Spartans Master Team', count: 1230 }] },
    },
    outStats: [
      { team: 'Defenders', audit: 18, cheque: 22, lsr: 2150, paperEng: 15, paperMar: 15, vetting: 390, total: 2610 },
      { team: 'Spartans', audit: 10, cheque: 25, lsr: 980, paperEng: 10, paperMar: 10, vetting: 195, total: 1230 },
      { team: 'Attorney in Action', audit: 12, cheque: 15, lsr: 620, paperEng: 8, paperMar: 8, vetting: 97, total: 760 },
      { team: 'Management', audit: 8, cheque: 10, lsr: 340, paperEng: 6, paperMar: 6, vetting: 50, total: 420 },
      { team: 'Grand Total', audit: 48, cheque: 72, lsr: 4090, paperEng: 39, paperMar: 39, vetting: 732, total: 5122 },
    ],
    inStats: [
      { team: 'Defenders', audit: 18, cheque: 22, lsr: 2380, paperEng: 15, paperMar: 15, vetting: 434, total: 2884 },
      { team: 'Spartans', audit: 10, cheque: 25, lsr: 1100, paperEng: 10, paperMar: 10, vetting: 225, total: 1380 },
      { team: 'Attorney in Action', audit: 12, cheque: 15, lsr: 670, paperEng: 8, paperMar: 8, vetting: 111, total: 824 },
      { team: 'Management', audit: 8, cheque: 10, lsr: 380, paperEng: 6, paperMar: 6, vetting: 56, total: 466 },
      { team: 'Grand Total', audit: 48, cheque: 72, lsr: 4530, paperEng: 39, paperMar: 39, vetting: 826, total: 5680 },
    ],
  },
}

interface AdminPerformanceDashboardProps {
  userRole?: string
  scopedTeam?: string | null
  userName?: string
  hideBilling?: boolean
}

export default function AdminPerformanceDashboard({
  userRole = 'SUPERADMIN',
  scopedTeam,
  userName = 'BLS Admin',
  hideBilling = false,
}: AdminPerformanceDashboardProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>('aug-26')
  const resolveTeamCode = (team?: string | null): 'DEF' | 'SPT' | 'AIA' | 'MGT' => {
    if (!team) return 'DEF'
    const t = team.toLowerCase()
    if (t.includes('spartan') || t === 'spt') return 'SPT'
    if (t.includes('attorney') || t === 'aia') return 'AIA'
    if (t.includes('manage') || t === 'mgt') return 'MGT'
    return 'DEF'
  }
  const defaultTeam = resolveTeamCode(scopedTeam)
  const [selectedTeamTab, setSelectedTeamTab] = useState<'DEF' | 'SPT' | 'AIA' | 'MGT'>(defaultTeam)
  const [activeCrosstabTab, setActiveCrosstabTab] = useState<'OUT' | 'IN'>('OUT')

  const isTeamScoped = Boolean(scopedTeam)
  const isEntryOperator = userRole === 'ENTRY_OPERATOR'

  const current = MONTHLY_DATA[selectedMonth] || MONTHLY_DATA['aug-26']
  const maxBarVal = Math.max(current.grandTotal.in, 500)

  const getTeamIcon = (code: string) => {
    switch (code) {
      case 'DEF': return <Shield size={14} className="team-cell-icon def" />
      case 'SPT': return <Swords size={14} className="team-cell-icon spt" />
      case 'AIA': return <Scale size={14} className="team-cell-icon aia" />
      case 'MGT': return <Building2 size={14} className="team-cell-icon mgt" />
      default: return <Layers size={14} />
    }
  }

  // Get initials for advocate avatar
  const getInitials = (name: string) => {
    const parts = name.split(' ')
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    return name.slice(0, 2).toUpperCase()
  }

  return (
    <div className="admin-performance-section">
      {/* Month Filter Selector Toolbar */}
      <div className="month-filter-toolbar">
        <div className="month-filter-tabs">
          <button
            className={`month-tab-btn ${selectedMonth === 'aug-26' ? 'active' : ''}`}
            onClick={() => setSelectedMonth('aug-26')}
          >
            <Calendar size={14} />
            <span>August 2026</span>
          </button>
          <button
            className={`month-tab-btn ${selectedMonth === 'jul-26' ? 'active' : ''}`}
            onClick={() => setSelectedMonth('jul-26')}
          >
            <Calendar size={14} />
            <span>July 2026</span>
          </button>
          <button
            className={`month-tab-btn ${selectedMonth === 'master-all' ? 'active' : ''}`}
            onClick={() => setSelectedMonth('master-all')}
          >
            <Layers size={14} />
            <span>All-Time Master</span>
          </button>
        </div>

        <div className="date-range-badge">
          <span className="date-range-label">Date Scope:</span>
          <strong>{current.dateRange}</strong>
        </div>
      </div>

      {/* Target & Billing Cards Grid */}
      <div className={`admin-target-banner ${hideBilling ? 'hide-billing' : ''}`}>
        {/* Billing Realized */}
        {!hideBilling && (
          <div className="target-card billing-card">
            <div className="target-card-header">
              <div className="target-card-icon-wrap gold">
                <CreditCard size={19} />
              </div>
              <span className="target-card-label">Realized Billing</span>
            </div>
            <div className="target-card-value">₹{current.billing.toLocaleString('en-IN')}</div>
            <div className="target-card-sub">Invoiced &amp; Realized Revenue</div>
          </div>
        )}

        {/* LSR & Vetting Target */}
        <div className="target-card target-lsr-card">
          <div className="target-card-header">
            <div className="target-card-icon-wrap blue">
              <Target size={19} />
            </div>
            <span className="target-card-label">LSR & Vetting Target</span>
          </div>
          <div className="target-card-value">{current.targetLsrVetting.toLocaleString('en-IN')}</div>
          <div className="target-progress-track">
            <div
              className="target-progress-fill"
              style={{
                width: `${Math.min(100, (current.grandTotal.out / current.targetLsrVetting) * 100)}%`,
              }}
            />
          </div>
          <div className="target-card-sub">
            {current.grandTotal.out} completed ({((current.grandTotal.out / current.targetLsrVetting) * 100).toFixed(1)}%)
          </div>
        </div>

        {/* Registration & Filing Target */}
        <div className="target-card target-filing-card">
          <div className="target-card-header">
            <div className="target-card-icon-wrap purple">
              <Scale size={19} />
            </div>
            <span className="target-card-label">Registration &amp; Filing Target</span>
          </div>
          <div className="target-card-value">{current.targetFiling}</div>
          <div className="target-card-sub">Litigation &amp; Registration Matched</div>
        </div>

        {/* Target Remaining Pill Card */}
        <div className="target-remaining-box">
          <div className="target-remaining-title">
            <Zap size={14} className="zap-icon" />
            <span>Target Remaining per Team</span>
          </div>
          <div className="target-remaining-grid">
            <div className="team-target-pill def">
              <span>DEF:</span> <strong>{current.targetRemaining.DEF}</strong>
            </div>
            <div className="team-target-pill spt">
              <span>SPT:</span> <strong>{current.targetRemaining.SPT}</strong>
            </div>
            <div className="team-target-pill aia">
              <span>AIA:</span> <strong>{current.targetRemaining.AIA}</strong>
            </div>
            <div className="team-target-pill mgt">
              <span>MGT:</span> <strong>{current.targetRemaining.MGT}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* TEAM PERFORMANCE SUMMARY & GRAPHICAL BAR CHART */}
      <div className="admin-middle-grid">
        {/* Team Performance Table */}
        <div className="admin-panel">
          <div className="admin-panel-header">
            <div className="admin-panel-title">
              <TableProperties size={17} className="panel-icon gold" />
              <span>Team In vs Out Performance</span>
            </div>
          </div>

          <div className="table-responsive-wrapper">
            <table className="cockpit-table performance-table">
              <thead>
                <tr>
                  <th style={{ width: '32%' }}>Operational Team</th>
                  <th style={{ textAlign: 'center', width: '15%' }}>In Entry</th>
                  <th style={{ textAlign: 'center', width: '15%' }}>Out Entry</th>
                  <th style={{ textAlign: 'center', width: '15%' }}>Pending</th>
                  <th style={{ width: '23%' }}>Completion Rate</th>
                </tr>
              </thead>
              <tbody>
                {current.teams.map((t) => (
                  <tr key={t.name}>
                    <td>
                      <div className="team-cell-content">
                        {getTeamIcon(t.code)}
                        <span className="team-cell-name">{t.name}</span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className="metric-chip in-chip">+{t.in}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className="metric-chip out-chip">{t.out}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className="metric-chip pending-chip">{t.pending}</span>
                    </td>
                    <td>
                      <div className="completion-cell">
                        <div className="completion-track">
                          <div
                            className="completion-fill"
                            style={{
                              width: `${t.completion}%`,
                              background:
                                t.completion >= 80
                                  ? 'linear-gradient(90deg, #10B981, #059669)'
                                  : t.completion >= 60
                                  ? 'linear-gradient(90deg, #3B82F6, #2563EB)'
                                  : 'linear-gradient(90deg, #F59E0B, #D97706)',
                            }}
                          />
                        </div>
                        <span className="completion-pct">{t.completion}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
                {/* Grand Total Row */}
                <tr className="grand-total-row">
                  <td>
                    <div className="team-cell-content">
                      <Sparkles size={15} style={{ color: 'var(--color-gold)' }} />
                      <strong style={{ color: 'var(--color-gold-dark)', fontWeight: 800 }}>Grand Total</strong>
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="metric-chip in-chip total">{current.grandTotal.in}</span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="metric-chip out-chip total">{current.grandTotal.out}</span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="metric-chip pending-chip total">{current.grandTotal.pending}</span>
                  </td>
                  <td>
                    <div className="completion-cell">
                      <div className="completion-track">
                        <div
                          className="completion-fill"
                          style={{
                            width: `${current.grandTotal.completion}%`,
                            background: 'linear-gradient(90deg, #2563EB, #059669)',
                          }}
                        />
                      </div>
                      <span className="completion-pct" style={{ fontWeight: 800, color: 'var(--color-text-primary)' }}>
                        {current.grandTotal.completion}%
                      </span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Graphical Representation Bar Chart */}
        <div className="admin-panel">
          <div className="admin-panel-header">
            <div className="admin-panel-title">
              <BarChart3 size={17} className="panel-icon blue" />
              <span>Volume Comparison (In vs Out)</span>
            </div>
            <div className="chart-legend-simple">
              <span className="legend-box in-box">In</span>
              <span className="legend-box out-box">Out</span>
            </div>
          </div>

          <div className="dual-bar-chart-container">
            {/* Y-Axis scale */}
            <div className="y-axis-labels">
              <span>500</span>
              <span>400</span>
              <span>300</span>
              <span>200</span>
              <span>100</span>
              <span>0</span>
            </div>

            {/* Chart Columns */}
            <div className="bar-chart-columns">
              {current.teams.map((t) => {
                const inHeight = Math.max(8, (t.in / maxBarVal) * 100)
                const outHeight = Math.max(8, (t.out / maxBarVal) * 100)
                return (
                  <div key={t.code} className="chart-team-group">
                    <div className="bars-pair">
                      {/* In Bar */}
                      <div className="bar-col in-col" style={{ height: `${inHeight}%` }}>
                        <span className="bar-tooltip-val">{t.in}</span>
                      </div>
                      {/* Out Bar */}
                      <div className="bar-col out-col" style={{ height: `${outHeight}%` }}>
                        <span className="bar-tooltip-val">{t.out}</span>
                      </div>
                    </div>
                    <div className="chart-x-label">{t.code}</div>
                  </div>
                )
              })}

              {/* Total Group */}
              <div className="chart-team-group total-group">
                <div className="bars-pair">
                  <div
                    className="bar-col in-col total-in"
                    style={{ height: `${Math.max(8, (current.grandTotal.in / maxBarVal) * 100)}%` }}
                  >
                    <span className="bar-tooltip-val">{current.grandTotal.in}</span>
                  </div>
                  <div
                    className="bar-col out-col total-out"
                    style={{ height: `${Math.max(8, (current.grandTotal.out / maxBarVal) * 100)}%` }}
                  >
                    <span className="bar-tooltip-val">{current.grandTotal.out}</span>
                  </div>
                </div>
                <div className="chart-x-label total-label">Total</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ADVOCATE IN vs OUT BREAKDOWN */}
      <div className="admin-advocate-breakdown">
        <div className="advocate-breakdown-header">
          <div>
            <div className="admin-panel-title">
              <Users size={18} className="panel-icon gold" />
              <span>Individual Advocate Case Allotment & Completed Reports</span>
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              Comparison of case files allotted vs completed reports per advocate
            </p>
          </div>

          <div className="team-filter-pills">
            {isTeamScoped ? (
              <button className="team-pill-btn active">
                {defaultTeam === 'SPT' && <Swords size={14} />}
                {defaultTeam === 'AIA' && <Scale size={14} />}
                {defaultTeam === 'MGT' && <Building2 size={14} />}
                {defaultTeam === 'DEF' && <Shield size={14} />}
                <span>
                  {defaultTeam === 'SPT' && 'Spartans (4 Advocates)'}
                  {defaultTeam === 'AIA' && 'AIA (3 Advocates)'}
                  {defaultTeam === 'MGT' && 'Management (3 Advocates)'}
                  {defaultTeam === 'DEF' && 'Defenders (9 Advocates)'}
                </span>
              </button>
            ) : (
              <>
                <button
                  className={`team-pill-btn ${selectedTeamTab === 'DEF' ? 'active' : ''}`}
                  onClick={() => setSelectedTeamTab('DEF')}
                >
                  <Shield size={14} />
                  <span>Defenders (9 Advocates)</span>
                </button>
                <button
                  className={`team-pill-btn ${selectedTeamTab === 'SPT' ? 'active' : ''}`}
                  onClick={() => setSelectedTeamTab('SPT')}
                >
                  <Swords size={14} />
                  <span>Spartans (4 Advocates)</span>
                </button>
                <button
                  className={`team-pill-btn ${selectedTeamTab === 'AIA' ? 'active' : ''}`}
                  onClick={() => setSelectedTeamTab('AIA')}
                >
                  <Scale size={14} />
                  <span>AIA (3 Advocates)</span>
                </button>
                <button
                  className={`team-pill-btn ${selectedTeamTab === 'MGT' ? 'active' : ''}`}
                  onClick={() => setSelectedTeamTab('MGT')}
                >
                  <Building2 size={14} />
                  <span>Management (3 Advocates)</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="advocate-side-by-side-grid">
          {/* In Entry Allotted Table */}
          <div className="advocate-table-card">
            <div className="advocate-table-header in-head">
              <div className="head-title">
                <ArrowDownToLine size={16} />
                <span>Cases Allotted To (In Entry)</span>
              </div>
              <span className="count-pill in-pill">
                {current.advocates[selectedTeamTab].in.reduce((acc, x) => acc + x.count, 0)} Total Files
              </span>
            </div>
            <div className="table-responsive-wrapper">
              <table className="cockpit-table advocate-table">
                <thead>
                  <tr>
                    <th>Advocate Name</th>
                    <th style={{ textAlign: 'right' }}>Allotted In</th>
                  </tr>
                </thead>
                <tbody>
                  {current.advocates[selectedTeamTab].in.map((a, idx) => (
                    <tr key={a.name}>
                      <td>
                        <div className="advocate-cell-identity">
                          <span className="advocate-avatar-initials blue">{getInitials(a.name)}</span>
                          <span className="advocate-cell-name">{a.name}</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <span className="advocate-count-chip in">
                          {a.count} files
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Out Entry Completed Table */}
          <div className="advocate-table-card">
            <div className="advocate-table-header out-head">
              <div className="head-title">
                <ArrowUpFromLine size={16} />
                <span>Reports Completed By (Out Entry)</span>
              </div>
              <span className="count-pill out-pill">
                {current.advocates[selectedTeamTab].out.reduce((acc, x) => acc + x.count, 0)} Total Files
              </span>
            </div>
            <div className="table-responsive-wrapper">
              <table className="cockpit-table advocate-table">
                <thead>
                  <tr>
                    <th>Advocate Name</th>
                    <th style={{ textAlign: 'right' }}>Completed Out</th>
                  </tr>
                </thead>
                <tbody>
                  {current.advocates[selectedTeamTab].out.map((a, idx) => (
                    <tr key={a.name}>
                      <td>
                        <div className="advocate-cell-identity">
                          <span className="advocate-avatar-initials green">{getInitials(a.name)}</span>
                          <span className="advocate-cell-name">{a.name}</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <span className="advocate-count-chip out">
                          {a.count} files
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* CROSS-TAB FILE TYPE STATISTICS (Interactive Tabs with Generous Column Spacing) */}
      <div className="admin-panel crosstab-section-panel">
        <div className="admin-panel-header crosstab-header-wrap">
          <div>
            <div className="admin-panel-title">
              <FileSpreadsheet size={18} className="panel-icon gold" />
              <span>Case Category Breakdown by Operational Team</span>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              Breakdown across Audit, Cheque, LSR, Paper Notice, and Vetting categories
            </p>
          </div>

          {/* Tab Switcher for Out Entry vs In Entry */}
          <div className="crosstab-toggle-pills">
            <button
              className={`crosstab-toggle-btn ${activeCrosstabTab === 'OUT' ? 'active green' : ''}`}
              onClick={() => setActiveCrosstabTab('OUT')}
            >
              <FileCheck size={14} />
              <span>Out Entry Completed ({current.grandTotal.out})</span>
            </button>
            <button
              className={`crosstab-toggle-btn ${activeCrosstabTab === 'IN' ? 'active blue' : ''}`}
              onClick={() => setActiveCrosstabTab('IN')}
            >
              <FileSpreadsheet size={14} />
              <span>In Entry Logged ({current.grandTotal.in})</span>
            </button>
          </div>
        </div>

        <div className="table-responsive-wrapper">
          <table className="cockpit-table crosstab-matrix-table">
            <thead>
              <tr>
                <th style={{ width: '22%' }}>Operational Team</th>
                <th style={{ textAlign: 'center', width: '11%' }}>Audit</th>
                <th style={{ textAlign: 'center', width: '11%' }}>Cheque</th>
                <th style={{ textAlign: 'center', width: '13%' }}>LSR</th>
                <th style={{ textAlign: 'center', width: '11%' }}>Notice Eng</th>
                <th style={{ textAlign: 'center', width: '11%' }}>Notice Mar</th>
                <th style={{ textAlign: 'center', width: '11%' }}>Vetting</th>
                <th style={{ textAlign: 'right', width: '10%' }}>Grand Total</th>
              </tr>
            </thead>
            <tbody>
              {(activeCrosstabTab === 'OUT' ? current.outStats : current.inStats).map((r) => {
                const isTotal = r.team === 'Grand Total'
                return (
                  <tr key={r.team} className={isTotal ? 'grand-total-row' : ''}>
                    <td>
                      <div className="team-cell-content">
                        {isTotal ? (
                          <Sparkles size={15} style={{ color: 'var(--color-gold)' }} />
                        ) : (
                          <Shield size={14} className="team-cell-icon" />
                        )}
                        <span className="team-cell-name" style={{ fontWeight: isTotal ? 800 : 700 }}>
                          {r.team}
                        </span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`crosstab-num ${r.audit > 0 ? 'active' : 'muted'}`}>
                        {r.audit || '—'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`crosstab-num ${r.cheque > 0 ? 'active' : 'muted'}`}>
                        {r.cheque || '—'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`crosstab-num lsr ${r.lsr > 0 ? 'active-lsr' : 'muted'}`}>
                        {r.lsr || '—'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`crosstab-num ${r.paperEng > 0 ? 'active' : 'muted'}`}>
                        {r.paperEng || '—'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`crosstab-num ${r.paperMar > 0 ? 'active' : 'muted'}`}>
                        {r.paperMar || '—'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`crosstab-num vetting ${r.vetting > 0 ? 'active-vetting' : 'muted'}`}>
                        {r.vetting || '—'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <span className={`crosstab-total-badge ${activeCrosstabTab === 'OUT' ? 'green' : 'blue'}`}>
                        {r.total}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
