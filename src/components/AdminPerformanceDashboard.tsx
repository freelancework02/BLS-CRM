'use client'

import { useState } from 'react'
import Link from 'next/link'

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
      { name: 'Attorney in Action', code: 'AIA', in: 68, out: 46, pending: 22, completion: 68 },
      { name: 'Defenders', code: 'DEF', in: 143, out: 100, pending: 43, completion: 70 },
      { name: 'Management', code: 'MGT', in: 133, out: 51, pending: 82, completion: 38 },
      { name: 'Spartans', code: 'SPT', in: 155, out: 127, pending: 28, completion: 82 },
    ],
    grandTotal: { in: 499, out: 324, pending: 175, completion: 65 },
    advocates: {
      AIA: {
        in: [
          { name: 'Mona Sandecha', count: 28 },
          { name: 'Tanuja Shirude', count: 29 },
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
          { name: 'Megha Ahuja', count: 25 },
          { name: 'Mansi Medhe', count: 19 },
          { name: 'Ashwini Katole', count: 16 },
          { name: 'Dinesh Savdekar', count: 4 },
          { name: 'Ravi Gujarathi', count: 4 },
          { name: 'Aarti Chauhan', count: 1 },
          { name: 'Jaya Patil', count: 1 },
          { name: 'Mamta Rajput', count: 1 },
        ],
      },
      MGT: {
        in: [
          { name: 'Chetna Joshi', count: 55 },
          { name: 'Tejswini Changare', count: 41 },
          { name: 'Priyanka Suralkar', count: 18 },
          { name: 'Dinesh Savdekar', count: 2 },
          { name: 'Harish Bucha', count: 1 },
        ],
        out: [
          { name: 'Chetna Joshi', count: 27 },
          { name: 'Tejswini Changare', count: 22 },
          { name: 'Priyanka Suralkar', count: 13 },
          { name: 'Harish Bucha', count: 1 },
        ],
      },
      SPT: {
        in: [
          { name: 'Nisha Tap', count: 41 },
          { name: 'Baban Chavan', count: 25 },
          { name: 'Prerna Mandore', count: 22 },
          { name: 'Priyanka Baviskar', count: 18 },
          { name: 'Saloni Pardeshi', count: 13 },
          { name: 'Shrusti Sonawane', count: 5 },
          { name: 'Puja Jain', count: 1 },
          { name: 'Rupali Bhokarikar', count: 1 },
        ],
        out: [
          { name: 'Nisha Tap', count: 40 },
          { name: 'Baban Chavan', count: 21 },
          { name: 'Diksha Gaikwad', count: 17 },
          { name: 'Prerna Mandore', count: 15 },
          { name: 'Priyanka Baviskar', count: 12 },
          { name: 'Saloni Pardeshi', count: 10 },
          { name: 'Shrusti Sonawane', count: 4 },
          { name: 'Gaurav Rajput', count: 2 },
          { name: 'Puja Jain', count: 1 },
          { name: 'Rashtrapal Dhurandhar', count: 1 },
          { name: 'Rupali Bhokarikar', count: 1 },
          { name: 'Siddhant Kharade', count: 1 },
        ],
      },
    },
    outStats: [
      { team: 'Attorney in Action', audit: 0, cheque: 0, lsr: 36, paperEng: 0, paperMar: 0, vetting: 10, total: 46 },
      { team: 'Defenders', audit: 0, cheque: 0, lsr: 82, paperEng: 1, paperMar: 1, vetting: 16, total: 100 },
      { team: 'Management', audit: 1, cheque: 0, lsr: 37, paperEng: 0, paperMar: 0, vetting: 13, total: 51 },
      { team: 'Spartans', audit: 0, cheque: 3, lsr: 78, paperEng: 0, paperMar: 0, vetting: 46, total: 127 },
      { team: 'Grand Total', audit: 1, cheque: 3, lsr: 233, paperEng: 1, paperMar: 1, vetting: 85, total: 324 },
    ],
    inStats: [
      { team: 'Attorney in Action', audit: 0, cheque: 0, lsr: 58, paperEng: 0, paperMar: 0, vetting: 10, total: 68 },
      { team: 'Defenders', audit: 0, cheque: 0, lsr: 124, paperEng: 1, paperMar: 1, vetting: 17, total: 143 },
      { team: 'Management', audit: 1, cheque: 0, lsr: 99, paperEng: 1, paperMar: 1, vetting: 31, total: 133 },
      { team: 'Spartans', audit: 0, cheque: 3, lsr: 106, paperEng: 0, paperMar: 0, vetting: 46, total: 155 },
      { team: 'Grand Total', audit: 1, cheque: 3, lsr: 387, paperEng: 2, paperMar: 2, vetting: 104, total: 499 },
    ],
  },
  'jul-26': {
    monthKey: 'jul-26',
    monthLabel: 'July 2026',
    dateRange: '1-Jul-2026 to 1-Aug-2026',
    billing: 2088575,
    targetLsrVetting: 1200,
    targetFiling: 50,
    targetRemaining: {
      AIA: 0,
      DEF: 81,
      MGT: 13,
      SPT: 23,
    },
    teams: [
      { name: 'Attorney in Action', code: 'AIA', in: 174, out: 174, pending: 0, completion: 100 },
      { name: 'Defenders', code: 'DEF', in: 503, out: 422, pending: 81, completion: 84 },
      { name: 'Management', code: 'MGT', in: 304, out: 291, pending: 13, completion: 96 },
      { name: 'Spartans', code: 'SPT', in: 508, out: 485, pending: 23, completion: 95 },
    ],
    grandTotal: { in: 1489, out: 1372, pending: 117, completion: 92 },
    advocates: {
      AIA: { in: [{ name: 'AIA Team', count: 174 }], out: [{ name: 'AIA Team', count: 174 }] },
      DEF: { in: [{ name: 'Defenders Team', count: 503 }], out: [{ name: 'Defenders Team', count: 422 }] },
      MGT: { in: [{ name: 'Management Team', count: 304 }], out: [{ name: 'Management Team', count: 291 }] },
      SPT: { in: [{ name: 'Spartans Team', count: 508 }], out: [{ name: 'Spartans Team', count: 485 }] },
    },
    outStats: [
      { team: 'Attorney in Action', audit: 1, cheque: 2, lsr: 145, paperEng: 1, paperMar: 1, vetting: 24, total: 174 },
      { team: 'Defenders', audit: 2, cheque: 4, lsr: 350, paperEng: 2, paperMar: 2, vetting: 62, total: 422 },
      { team: 'Management', audit: 1, cheque: 1, lsr: 240, paperEng: 1, paperMar: 1, vetting: 47, total: 291 },
      { team: 'Spartans', audit: 1, cheque: 8, lsr: 390, paperEng: 2, paperMar: 2, vetting: 82, total: 485 },
      { team: 'Grand Total', audit: 5, cheque: 15, lsr: 1125, paperEng: 6, paperMar: 6, vetting: 215, total: 1372 },
    ],
    inStats: [
      { team: 'Attorney in Action', audit: 1, cheque: 2, lsr: 145, paperEng: 1, paperMar: 1, vetting: 24, total: 174 },
      { team: 'Defenders', audit: 2, cheque: 4, lsr: 420, paperEng: 2, paperMar: 2, vetting: 73, total: 503 },
      { team: 'Management', audit: 1, cheque: 1, lsr: 250, paperEng: 1, paperMar: 1, vetting: 50, total: 304 },
      { team: 'Spartans', audit: 1, cheque: 8, lsr: 410, paperEng: 2, paperMar: 2, vetting: 85, total: 508 },
      { team: 'Grand Total', audit: 5, cheque: 15, lsr: 1225, paperEng: 6, paperMar: 6, vetting: 232, total: 1489 },
    ],
  },
  'master-all': {
    monthKey: 'master-all',
    monthLabel: 'All-Time Master',
    dateRange: '01-Apr-2026 to 13-Aug-2026',
    billing: 7250000,
    targetLsrVetting: 5000,
    targetFiling: 200,
    targetRemaining: {
      AIA: 142,
      DEF: 539,
      MGT: 244,
      SPT: 603,
    },
    teams: [
      { name: 'Attorney in Action', code: 'AIA', in: 824, out: 760, pending: 64, completion: 92 },
      { name: 'Defenders', code: 'DEF', in: 2884, out: 2610, pending: 274, completion: 90 },
      { name: 'Management', code: 'MGT', in: 466, out: 420, pending: 46, completion: 90 },
      { name: 'Spartans', code: 'SPT', in: 1380, out: 1230, pending: 150, completion: 89 },
    ],
    grandTotal: { in: 5680, out: 5122, pending: 558, completion: 90 },
    advocates: {
      AIA: { in: [{ name: 'AIA Master', count: 824 }], out: [{ name: 'AIA Master', count: 760 }] },
      DEF: { in: [{ name: 'Defenders Master', count: 2884 }], out: [{ name: 'Defenders Master', count: 2610 }] },
      MGT: { in: [{ name: 'Management Master', count: 466 }], out: [{ name: 'Management Master', count: 420 }] },
      SPT: { in: [{ name: 'Spartans Master', count: 1380 }], out: [{ name: 'Spartans Master', count: 1230 }] },
    },
    outStats: [
      { team: 'Attorney in Action', audit: 12, cheque: 15, lsr: 620, paperEng: 8, paperMar: 8, vetting: 97, total: 760 },
      { team: 'Defenders', audit: 18, cheque: 22, lsr: 2150, paperEng: 15, paperMar: 15, vetting: 390, total: 2610 },
      { team: 'Management', audit: 8, cheque: 10, lsr: 340, paperEng: 6, paperMar: 6, vetting: 50, total: 420 },
      { team: 'Spartans', audit: 10, cheque: 25, lsr: 980, paperEng: 10, paperMar: 10, vetting: 195, total: 1230 },
      { team: 'Grand Total', audit: 48, cheque: 72, lsr: 4090, paperEng: 39, paperMar: 39, vetting: 732, total: 5122 },
    ],
    inStats: [
      { team: 'Attorney in Action', audit: 12, cheque: 15, lsr: 670, paperEng: 8, paperMar: 8, vetting: 111, total: 824 },
      { team: 'Defenders', audit: 18, cheque: 22, lsr: 2380, paperEng: 15, paperMar: 15, vetting: 434, total: 2884 },
      { team: 'Management', audit: 8, cheque: 10, lsr: 380, paperEng: 6, paperMar: 6, vetting: 56, total: 466 },
      { team: 'Spartans', audit: 10, cheque: 25, lsr: 1100, paperEng: 10, paperMar: 10, vetting: 225, total: 1380 },
      { team: 'Grand Total', audit: 48, cheque: 72, lsr: 4530, paperEng: 39, paperMar: 39, vetting: 826, total: 5680 },
    ],
  },
}

export default function AdminPerformanceDashboard() {
  const [selectedMonth, setSelectedMonth] = useState<string>('aug-26')
  const [selectedTeamTab, setSelectedTeamTab] = useState<'AIA' | 'DEF' | 'MGT' | 'SPT'>('DEF')

  const current = MONTHLY_DATA[selectedMonth] || MONTHLY_DATA['aug-26']

  // Max value for bar chart scaling
  const maxBarVal = Math.max(current.grandTotal.in, 500)

  return (
    <div className="admin-performance-section">
      {/* Month Filter Selector Toolbar */}
      <div className="month-filter-toolbar">
        <div className="month-filter-tabs">
          <button
            className={`month-tab-btn ${selectedMonth === 'aug-26' ? 'active' : ''}`}
            onClick={() => setSelectedMonth('aug-26')}
          >
            🗓️ August 2026 (Active)
          </button>
          <button
            className={`month-tab-btn ${selectedMonth === 'jul-26' ? 'active' : ''}`}
            onClick={() => setSelectedMonth('jul-26')}
          >
            🗓️ July 2026
          </button>
          <button
            className={`month-tab-btn ${selectedMonth === 'master-all' ? 'active' : ''}`}
            onClick={() => setSelectedMonth('master-all')}
          >
            🏛️ All-Time Master (5.6K)
          </button>
        </div>

        <div className="date-range-badge">
          <span>Date Range:</span>
          <strong>{current.dateRange}</strong>
        </div>
      </div>

      {/* TOP TARGET & BILLING BANNER (Exact Match of Screenshot) */}
      <div className="admin-target-banner">
        {/* Billing Card */}
        <div className="target-card billing-card">
          <div className="target-card-label">💰 Billing</div>
          <div className="target-card-value">₹{current.billing.toLocaleString('en-IN')}</div>
          <div className="target-card-sub">Realized & Invoiced</div>
        </div>

        {/* LSR & Vetting Target */}
        <div className="target-card target-lsr-card">
          <div className="target-card-label">🎯 LSR & Vetting Target</div>
          <div className="target-card-value">{current.targetLsrVetting.toLocaleString('en-IN')}</div>
          <div className="target-progress-track">
            <div
              className="target-progress-fill"
              style={{
                width: `${Math.min(100, ((current.grandTotal.out / current.targetLsrVetting) * 100))}%`,
              }}
            />
          </div>
          <div className="target-card-sub">
            {current.grandTotal.out} completed ({((current.grandTotal.out / current.targetLsrVetting) * 100).toFixed(1)}%)
          </div>
        </div>

        {/* Filing Target */}
        <div className="target-card target-filing-card">
          <div className="target-card-label">🎯 Filing Target</div>
          <div className="target-card-value">{current.targetFiling}</div>
          <div className="target-card-sub">Court & Registration</div>
        </div>

        {/* Target Remaining Pill Card */}
        <div className="target-remaining-box">
          <div className="target-remaining-title">⚡ LSR + VETTING Target Remaining</div>
          <div className="target-remaining-grid">
            <div className="team-target-pill aia">
              <span>AIA:</span> <strong>{current.targetRemaining.AIA}</strong>
            </div>
            <div className="team-target-pill def">
              <span>DEF:</span> <strong>{current.targetRemaining.DEF}</strong>
            </div>
            <div className="team-target-pill mgt">
              <span>MGT:</span> <strong>{current.targetRemaining.MGT}</strong>
            </div>
            <div className="team-target-pill spt">
              <span>SPT:</span> <strong>{current.targetRemaining.SPT}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* TEAM PERFORMANCE SUMMARY & GRAPHICAL BAR CHART (Side-by-Side) */}
      <div className="admin-middle-grid">
        {/* Team Performance Table */}
        <div className="admin-panel">
          <div className="admin-panel-header">
            <h3 className="admin-panel-title">
              <span>📋</span> Team In / Out / Completion Table
            </h3>
            <span className="panel-badge">Excel Sync</span>
          </div>

          <div className="table-responsive-wrapper">
            <table className="custom-table performance-table">
              <thead>
                <tr>
                  <th>Team Name</th>
                  <th style={{ textAlign: 'center' }}>In</th>
                  <th style={{ textAlign: 'center' }}>Out</th>
                  <th style={{ textAlign: 'center' }}>Pending</th>
                  <th>% Completion</th>
                </tr>
              </thead>
              <tbody>
                {current.teams.map((t) => (
                  <tr key={t.name}>
                    <td style={{ fontWeight: 700, color: '#FFFFFF' }}>{t.name}</td>
                    <td style={{ textAlign: 'center', fontWeight: 600, color: '#60A5FA' }}>{t.in}</td>
                    <td style={{ textAlign: 'center', fontWeight: 600, color: '#F87171' }}>{t.out}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700, color: '#FBBF24' }}>{t.pending}</td>
                    <td>
                      <div className="completion-cell">
                        <div className="completion-track">
                          <div
                            className="completion-fill"
                            style={{
                              width: `${t.completion}%`,
                              background:
                                t.completion >= 80
                                  ? '#10B981'
                                  : t.completion >= 60
                                  ? '#3B82F6'
                                  : '#F59E0B',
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
                  <td style={{ fontWeight: 800, color: 'var(--color-gold-light)' }}>Grand Total</td>
                  <td style={{ textAlign: 'center', fontWeight: 800, color: '#60A5FA' }}>
                    {current.grandTotal.in}
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 800, color: '#F87171' }}>
                    {current.grandTotal.out}
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 800, color: '#FBBF24' }}>
                    {current.grandTotal.pending}
                  </td>
                  <td>
                    <div className="completion-cell">
                      <div className="completion-track">
                        <div
                          className="completion-fill"
                          style={{
                            width: `${current.grandTotal.completion}%`,
                            background: 'linear-gradient(90deg, #3B82F6, #10B981)',
                          }}
                        />
                      </div>
                      <span className="completion-pct" style={{ fontWeight: 800, color: '#FFFFFF' }}>
                        {current.grandTotal.completion}%
                      </span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Graphical Representation Bar Chart (Exact Visual Match) */}
        <div className="admin-panel">
          <div className="admin-panel-header">
            <h3 className="admin-panel-title">
              <span>📊</span> In vs Out Volume Comparison
            </h3>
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
                      {/* In Bar (Blue) */}
                      <div className="bar-col in-col" style={{ height: `${inHeight}%` }}>
                        <span className="bar-tooltip-val">{t.in}</span>
                      </div>
                      {/* Out Bar (Red) */}
                      <div className="bar-col out-col" style={{ height: `${outHeight}%` }}>
                        <span className="bar-tooltip-val">{t.out}</span>
                      </div>
                    </div>
                    <div className="chart-x-label">{t.name}</div>
                  </div>
                )
              })}

              {/* Grand Total Column */}
              <div className="chart-team-group grand-total-group">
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
                <div className="chart-x-label total-label">Grand Total</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ADVOCATE INWARD (Alloted To) vs OUTWARD (Report Made By) SIDE-BY-SIDE */}
      <div className="admin-advocate-breakdown">
        <div className="advocate-breakdown-header">
          <div>
            <h3 className="admin-panel-title">
              <span>👥</span> Individual Advocate Intake & Dispatch Breakdown
            </h3>
            <p style={{ fontSize: '12px', color: '#94A3B8', marginTop: '2px' }}>
              Side-by-side comparison of cases allotted vs reports completed per advocate
            </p>
          </div>

          <div className="team-filter-pills">
            {(['DEF', 'SPT', 'AIA', 'MGT'] as const).map((tCode) => (
              <button
                key={tCode}
                className={`team-pill-btn ${selectedTeamTab === tCode ? 'active' : ''}`}
                onClick={() => setSelectedTeamTab(tCode)}
              >
                {tCode === 'DEF' && '🛡️ Defenders'}
                {tCode === 'SPT' && '⚔️ Spartans'}
                {tCode === 'AIA' && '⚖️ AIA'}
                {tCode === 'MGT' && '🏢 Management'}
              </button>
            ))}
          </div>
        </div>

        <div className="advocate-side-by-side-grid">
          {/* Inward Allotted Table */}
          <div className="advocate-table-card">
            <div className="advocate-table-header in-head">
              <span>📥 Cases Allotted To (In)</span>
              <span className="count-pill in-pill">
                {current.advocates[selectedTeamTab].in.reduce((acc, x) => acc + x.count, 0)} Files
              </span>
            </div>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Advocate Name</th>
                  <th style={{ textAlign: 'right' }}>Allotted In</th>
                </tr>
              </thead>
              <tbody>
                {current.advocates[selectedTeamTab].in.map((a) => (
                  <tr key={a.name}>
                    <td style={{ fontWeight: 600, color: '#FFFFFF' }}>{a.name}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#60A5FA' }}>
                      {a.count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Outward Completed Table */}
          <div className="advocate-table-card">
            <div className="advocate-table-header out-head">
              <span>📤 Report Made By (Out)</span>
              <span className="count-pill out-pill">
                {current.advocates[selectedTeamTab].out.reduce((acc, x) => acc + x.count, 0)} Files
              </span>
            </div>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Advocate Name</th>
                  <th style={{ textAlign: 'right' }}>Completed Out</th>
                </tr>
              </thead>
              <tbody>
                {current.advocates[selectedTeamTab].out.map((a) => (
                  <tr key={a.name}>
                    <td style={{ fontWeight: 600, color: '#FFFFFF' }}>{a.name}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#F87171' }}>
                      {a.count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* CROSS-TAB FILE TYPE STATISTICS (Out & In Matrices from Screenshot) */}
      <div className="admin-crosstab-grid">
        {/* Out Statistics by File Type */}
        <div className="admin-panel">
          <div className="admin-panel-header">
            <h3 className="admin-panel-title">
              <span>📤</span> &apos;Out&apos; Statistics by File Type (Cross-Tab)
            </h3>
            <span className="panel-badge" style={{ background: 'rgba(16,185,129,0.15)', color: '#34D399' }}>
              Completed Out
            </span>
          </div>

          <div className="table-responsive-wrapper">
            <table className="custom-table crosstab-table">
              <thead>
                <tr>
                  <th>Team Name</th>
                  <th>Audit</th>
                  <th>Cheque</th>
                  <th>LSR</th>
                  <th>Notice Eng</th>
                  <th>Notice Mar</th>
                  <th>Vetting</th>
                  <th style={{ textAlign: 'right' }}>Grand Total</th>
                </tr>
              </thead>
              <tbody>
                {current.outStats.map((r) => (
                  <tr key={r.team} className={r.team === 'Grand Total' ? 'grand-total-row' : ''}>
                    <td style={{ fontWeight: r.team === 'Grand Total' ? 800 : 600, color: '#FFFFFF' }}>
                      {r.team}
                    </td>
                    <td>{r.audit || '—'}</td>
                    <td>{r.cheque || '—'}</td>
                    <td style={{ fontWeight: 700, color: 'var(--color-gold-light)' }}>{r.lsr || '—'}</td>
                    <td>{r.paperEng || '—'}</td>
                    <td>{r.paperMar || '—'}</td>
                    <td style={{ color: '#93C5FD' }}>{r.vetting || '—'}</td>
                    <td style={{ textAlign: 'right', fontWeight: 800, color: '#F87171' }}>
                      {r.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* In Statistics by File Type */}
        <div className="admin-panel">
          <div className="admin-panel-header">
            <h3 className="admin-panel-title">
              <span>📥</span> &apos;In&apos; Statistics by File Type (Cross-Tab)
            </h3>
            <span className="panel-badge" style={{ background: 'rgba(59,130,246,0.15)', color: '#60A5FA' }}>
              Inward In
            </span>
          </div>

          <div className="table-responsive-wrapper">
            <table className="custom-table crosstab-table">
              <thead>
                <tr>
                  <th>Team Name</th>
                  <th>Audit</th>
                  <th>Cheque</th>
                  <th>LSR</th>
                  <th>Notice Eng</th>
                  <th>Notice Mar</th>
                  <th>Vetting</th>
                  <th style={{ textAlign: 'right' }}>Grand Total</th>
                </tr>
              </thead>
              <tbody>
                {current.inStats.map((r) => (
                  <tr key={r.team} className={r.team === 'Grand Total' ? 'grand-total-row' : ''}>
                    <td style={{ fontWeight: r.team === 'Grand Total' ? 800 : 600, color: '#FFFFFF' }}>
                      {r.team}
                    </td>
                    <td>{r.audit || '—'}</td>
                    <td>{r.cheque || '—'}</td>
                    <td style={{ fontWeight: 700, color: 'var(--color-gold-light)' }}>{r.lsr || '—'}</td>
                    <td>{r.paperEng || '—'}</td>
                    <td>{r.paperMar || '—'}</td>
                    <td style={{ color: '#93C5FD' }}>{r.vetting || '—'}</td>
                    <td style={{ textAlign: 'right', fontWeight: 800, color: '#60A5FA' }}>
                      {r.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
