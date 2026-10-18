'use client'

import React, { useState } from 'react'
import { Scale, Sparkles, Copy, Check, RefreshCw, Radio } from 'lucide-react'

export default function SharedDashboardHeader() {
  const [copied, setCopied] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  const handleRefresh = () => {
    setIsRefreshing(true)
    window.location.reload()
  }

  return (
    <header className="shared-dashboard-header">
      <div className="shared-header-left">
        <div className="shared-brand-pill">
          <Scale size={16} className="shared-brand-icon" />
          <span className="shared-brand-name">BLS - Bhokarikar Legal Services LLP</span>
          <span className="shared-brand-divider">•</span>
          <span className="shared-brand-tag">Practice Analytics</span>
        </div>

        <h1 className="shared-dashboard-title">
          Enterprise Practice Analytics &amp; Case Operations
        </h1>
        <p className="shared-dashboard-subtitle">
          Real-time practice cockpit with 360° cross-team visibility, bank client volume, and live intake queue.
        </p>
      </div>

      <div className="shared-header-right">
        <div className="shared-live-status-pill">
          <span className="live-pulse-dot" />
          <Radio size={13} className="live-icon" />
          <span>Live Sync</span>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="shared-action-btn"
          title="Refresh live data"
        >
          <RefreshCw size={14} className={isRefreshing ? 'spin-icon' : ''} />
          <span>Refresh</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className={`shared-action-btn ${copied ? 'copied' : 'primary'}`}
          title="Copy share link"
        >
          {copied ? (
            <>
              <Check size={14} />
              <span>Link Copied</span>
            </>
          ) : (
            <>
              <Copy size={14} />
              <span>Copy Link</span>
            </>
          )}
        </button>
      </div>
    </header>
  )
}
