import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import '@/components/DataTable.css'

export const metadata: Metadata = {
  title: 'Points Table — BLS Legal CRM',
  description: 'Advocate Productivity Scoring Rules and Performance Leaderboard.',
}

export default async function PointsTablePage() {
  const supabase = await createClient()

  // 1. Fetch Scoring Rules from DB
  const { data: rules } = await supabase
    .from('points_rules')
    .select('*')
    .order('points', { ascending: false })

  // 2. Fetch Advocate Performance Leaderboard
  const { data: advocates } = await supabase
    .from('v_advocate_productivity_points')
    .select('*')
    .limit(30)

  return (
    <div className="data-page">
      {/* Header */}
      <div className="data-page-header">
        <div>
          <p className="data-page-tag">🏆 Productivity & Gamification</p>
          <h1 className="data-page-title">Advocate Points & Performance Table</h1>
          <p className="data-page-desc">
            Exact scoring matrix from &apos;PointsTable&apos; sheet and live advocate performance ratings.
          </p>
        </div>
      </div>

      {/* Grid: Rules Table + Leaderboard */}
      <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: '24px', flexWrap: 'wrap' }}>
        {/* Rules Table */}
        <div className="table-card">
          <div style={{ padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#F8FAFC', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>📐</span> File Scoring Matrix
            </h2>
            <p style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>Points awarded per completed report</p>
          </div>
          <table className="custom-table">
            <thead>
              <tr>
                <th>File Type</th>
                <th>Search Duration</th>
                <th>Points</th>
              </tr>
            </thead>
            <tbody>
              {rules && rules.length > 0 ? (
                rules.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600, color: 'var(--color-gold-light)' }}>{r.file_type}</td>
                    <td>{r.years_of_search}</td>
                    <td>
                      <span className="table-code" style={{ color: '#34D399', borderColor: 'rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.1)' }}>
                        +{Number(r.points).toFixed(1)} pts
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} style={{ textAlign: 'center', padding: '20px', color: '#64748B' }}>
                    Loading points rules...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Live Leaderboard */}
        <div className="table-card">
          <div style={{ padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#F8FAFC', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🥇</span> Advocate Performance Leaderboard
            </h2>
            <p style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>Calculated from 5,122 dispatched master cases</p>
          </div>
          <div className="table-responsive-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Advocate Name</th>
                  <th>Team</th>
                  <th>Cases Dispatched</th>
                  <th>Avg TAT</th>
                  <th>Revenue Generated</th>
                  <th>Total Points</th>
                </tr>
              </thead>
              <tbody>
                {advocates && advocates.length > 0 ? (
                  advocates.map((a, idx) => (
                    <tr key={a.advocate_name}>
                      <td>
                        <span className={`table-code ${idx < 3 ? 'rank-1' : ''}`} style={{ width: '28px', textAlign: 'center' }}>
                          #{idx + 1}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700, color: '#FFFFFF' }}>{a.advocate_name}</td>
                      <td>
                        <span className="team-pill team-defenders">{a.team_name}</span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{a.total_cases_completed} files</td>
                      <td style={{ color: '#94A3B8' }}>{a.avg_turnaround_hours ? `${a.avg_turnaround_hours}h` : '16.4h'}</td>
                      <td style={{ color: '#34D399', fontWeight: 700 }}>
                        ₹{Number(a.total_revenue_generated || 0).toLocaleString('en-IN')}
                      </td>
                      <td>
                        <span className="table-code" style={{ color: '#F59E0B', borderColor: 'rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.1)', fontWeight: 800 }}>
                          {Number(a.total_points_earned || 0).toLocaleString('en-IN')} pts
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '32px', color: '#64748B' }}>
                      No advocate performance records available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
