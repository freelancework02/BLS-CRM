'use client'

import React, { useState } from 'react'
import { Share2, Check, ExternalLink, ShieldCheck, X, Copy } from 'lucide-react'

export default function ShareDashboardButton() {
  const [isOpen, setIsOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const getShareUrl = () => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/share/dashboard`
    }
    return '/share/dashboard'
  }

  const handleCopy = async () => {
    const url = getShareUrl()
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Fallback
      const input = document.createElement('input')
      input.value = url
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  const handleOpen = () => {
    window.open(getShareUrl(), '_blank')
  }

  return (
    <>
      <button
        id="btn-share-dashboard"
        type="button"
        onClick={() => setIsOpen(true)}
        className="btn-dashboard btn-dashboard-secondary"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '7px',
          background: '#F8FAFC',
          border: '1px solid #CBD5E1',
          color: '#334155',
          fontWeight: 600,
          cursor: 'pointer',
        }}
        title="Share Live Dashboard (Public Link, No Login Required)"
      >
        <Share2 size={15} style={{ color: '#2563EB' }} />
        <span>Share Dashboard</span>
      </button>

      {/* Share Modal Dialog */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px',
            animation: 'fadeIn 0.2s ease',
          }}
          onClick={() => setIsOpen(false)}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              width: '100%',
              maxWidth: '520px',
              padding: '24px',
              position: 'relative',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              style={{
                position: 'absolute',
                top: '18px',
                right: '18px',
                background: '#F1F5F9',
                border: 'none',
                borderRadius: '8px',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#64748B',
              }}
            >
              <X size={16} />
            </button>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)',
                  color: '#2563EB',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid #BFDBFE',
                }}
              >
                <Share2 size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>
                  Share Live Dashboard
                </h3>
                <p style={{ margin: 0, fontSize: '13px', color: '#64748B' }}>
                  Public read-only link without sidebar, navbar, or billing data
                </p>
              </div>
            </div>

            {/* Privacy highlights */}
            <div
              style={{
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                padding: '12px 14px',
                marginBottom: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                fontSize: '12.5px',
                color: '#475569',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', color: '#059669', fontWeight: 700 }}>
                <ShieldCheck size={16} />
                <span>Zero Login Required &amp; Client-Safe</span>
              </div>
              <div>• <strong>No sidebar &amp; no topbar:</strong> Clean full-screen dashboard display only.</div>
              <div>• <strong>No financial billing data:</strong> Revenue figures are strictly excluded.</div>
              <div>• <strong>Live operational metrics:</strong> Synchronized with real-time case entries.</div>
            </div>

            {/* URL Box */}
            <div style={{ marginBottom: '20px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  color: '#64748B',
                  marginBottom: '6px',
                }}
              >
                Public Shareable Link
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: '#F1F5F9',
                  border: '1px solid #CBD5E1',
                  borderRadius: '8px',
                  padding: '4px 6px 4px 12px',
                  gap: '8px',
                }}
              >
                <input
                  readOnly
                  value={getShareUrl()}
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    fontSize: '13px',
                    fontFamily: 'monospace',
                    color: '#0F172A',
                  }}
                />
                <button
                  type="button"
                  id="btn-copy-public-link"
                  onClick={handleCopy}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 14px',
                    borderRadius: '6px',
                    background: copied ? '#059669' : '#2563EB',
                    color: '#FFFFFF',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    transition: 'background 0.2s ease',
                  }}
                >
                  {copied ? (
                    <>
                      <Check size={14} />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#475569',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
              <button
                type="button"
                id="btn-open-public-dashboard"
                onClick={handleOpen}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                <ExternalLink size={14} />
                <span>Open Screen Now</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
