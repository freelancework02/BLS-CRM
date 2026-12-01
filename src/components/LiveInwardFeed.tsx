'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import {
  FolderDown,
  ArrowRight,
  RefreshCw,
  Sparkles,
  Radio,
  Clock,
  CheckCircle2,
} from 'lucide-react'
import './LiveInwardFeed.css'
import BankLogo from './BankLogo'

export interface InwardFeedItem {
  unique_code: string
  borrower_applicant: string
  bank_name: string
  team_name: string
  file_type: string
  date: string
  in_timestamp?: string | null
  aging_color?: string
  sla_status?: string
}

interface LiveInwardFeedProps {
  initialCases: InwardFeedItem[]
  isDefendersScoped?: boolean
  isTeamScoped?: boolean
  scopedTeam?: string | null
  title?: string
  subtitle?: string
  viewAllHref?: string
  showTeamToggle?: boolean
  pollIntervalMs?: number
}

export default function LiveInwardFeed({
  initialCases,
  isDefendersScoped = false,
  isTeamScoped = false,
  scopedTeam = null,
  title,
  subtitle,
  viewAllHref = '/dashboard/in-entries',
  showTeamToggle = false,
  pollIntervalMs = 5000,
}: LiveInwardFeedProps) {
  const isScoped = isTeamScoped || isDefendersScoped
  const [cases, setCases] = useState<InwardFeedItem[]>(initialCases)
  const [teamFilter, setTeamFilter] = useState<'scoped' | 'all'>(
    isScoped ? 'scoped' : 'all'
  )
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [newCodes, setNewCodes] = useState<Set<string>>(new Set())
  const prevCodesRef = useRef<Set<string>>(
    new Set(initialCases.map((c) => c.unique_code))
  )

  const activeTeam = teamFilter === 'scoped' ? scopedTeam || '' : ''

  const fetchLatestCases = useCallback(
    async (isManual = false) => {
      if (isManual) setIsRefreshing(true)
      try {
        const url = `/api/entries/in?pageSize=8${
          activeTeam ? `&team=${encodeURIComponent(activeTeam)}` : ''
        }`
        const res = await fetch(url, { cache: 'no-store' })
        if (!res.ok) return

        const data = await res.json()
        if (data && data.success && Array.isArray(data.records)) {
          const incoming = data.records as InwardFeedItem[]

          // Detect any newly arrived codes
          const newlyDiscovered = new Set<string>()
          incoming.forEach((item) => {
            if (!prevCodesRef.current.has(item.unique_code)) {
              newlyDiscovered.add(item.unique_code)
            }
          })

          if (newlyDiscovered.size > 0) {
            setNewCodes((prev) => new Set([...prev, ...newlyDiscovered]))
            // Auto clear highlight after 6 seconds
            setTimeout(() => {
              setNewCodes((prev) => {
                const next = new Set(prev)
                newlyDiscovered.forEach((c) => next.delete(c))
                return next
              })
            }, 6000)
          }

          // Update ref
          incoming.forEach((c) => prevCodesRef.current.add(c.unique_code))
          setCases(incoming)
        }
      } catch (err) {
        console.warn('Live feed polling error:', err)
      } finally {
        if (isManual) {
          setTimeout(() => setIsRefreshing(false), 400)
        }
      }
    },
    [activeTeam]
  )

  // Polling timer
  useEffect(() => {
    const initialTimer = setTimeout(() => {
      void fetchLatestCases(false)
    }, 0)
    const timer = setInterval(() => {
      void fetchLatestCases(false)
    }, pollIntervalMs)

    return () => {
      clearTimeout(initialTimer)
      clearInterval(timer)
    }
  }, [fetchLatestCases, pollIntervalMs])

  // Real-time custom event listeners (intra-tab and cross-tab storage sync)
  useEffect(() => {
    const handleImmediateUpdate = () => {
      fetchLatestCases(true)
    }

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'bls_latest_inward_entry') {
        fetchLatestCases(true)
      }
    }

    window.addEventListener('bls:in_entry_created', handleImmediateUpdate)
    window.addEventListener('storage', handleStorageChange)

    return () => {
      window.removeEventListener('bls:in_entry_created', handleImmediateUpdate)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [fetchLatestCases])

  const heading =
    title ||
    (isScoped && teamFilter === 'scoped'
      ? `Live ${scopedTeam || 'Team'} In Stream`
      : 'Live In Entry Stream')

  const sub =
    subtitle ||
    (isScoped && teamFilter === 'scoped'
      ? `Real-time In entries assigned to ${scopedTeam || 'assigned'} team (auto-syncing)`
      : 'Real-time In entries across all teams with instant code allocation')

  return (
    <div className="stream-card">
      <div className="stream-card-header">
        <div>
          <h3 className="stream-title">
            <FolderDown size={18} />
            <span>{heading}</span>
          </h3>
          <p className="stream-subtitle">{sub}</p>
        </div>

        <div className="live-feed-controls">
          {/* Real-time Live Badge */}
          <span className="live-feed-indicator" title="Auto-updating real-time live feed">
            <span className="live-feed-dot" />
            <span>Live Feed</span>
          </span>

          {/* Optional Team Scoping Toggle */}
          {showTeamToggle && (
            <div className="live-feed-team-tabs">
              <button
                type="button"
                className={`live-feed-tab-btn ${teamFilter === 'scoped' ? 'active' : ''}`}
                onClick={() => setTeamFilter('scoped')}
              >
                {scopedTeam || 'Team Scope'}
              </button>
              <button
                type="button"
                className={`live-feed-tab-btn ${teamFilter === 'all' ? 'active' : ''}`}
                onClick={() => setTeamFilter('all')}
              >
                All Teams
              </button>
            </div>
          )}

          {/* Manual Refresh Button */}
          <button
            type="button"
            onClick={() => fetchLatestCases(true)}
            className={`live-feed-refresh-btn ${isRefreshing ? 'spinning' : ''}`}
            title="Refresh stream now"
            aria-label="Refresh stream"
          >
            <RefreshCw size={13} />
          </button>

          <Link href={viewAllHref} className="stream-link">
            <span>View All</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      <div className="stream-list">
        {cases.length > 0 ? (
          cases.map((c) => {
            const isNew = newCodes.has(c.unique_code)
            return (
              <Link
                key={c.unique_code}
                href={`/dashboard/in-entries?q=${encodeURIComponent(c.unique_code)}`}
                className={`stream-item ${isNew ? 'is-new-entry' : ''}`}
              >
                <div className="stream-item-main">
                  <span className="stream-code">{c.unique_code}</span>
                  {isNew && (
                    <span className="new-entry-badge">
                      <Sparkles size={10} />
                      New
                    </span>
                  )}
                  <span className="stream-borrower">{c.borrower_applicant}</span>
                </div>
                <div className="stream-item-meta">
                  <span className="stream-bank" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <BankLogo bankName={c.bank_name} size={15} />
                    <span>{c.bank_name}</span>
                  </span>
                  <span className="stream-pill team">{c.team_name}</span>
                  <span className="stream-pill type">{c.file_type}</span>
                  <span className="stream-date">{c.date}</span>
                </div>
              </Link>
            )
          })
        ) : (
          <div className="stream-empty-state">
            <FolderDown size={32} className="stream-empty-icon" />
            <p className="stream-empty-text">No recent In entries found.</p>
            <span className="stream-empty-sub">
              Incoming bank case files will appear here automatically upon submission.
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

