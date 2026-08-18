'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  FolderUp,
  Tag,
  Scale,
  PackageCheck,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Plus,
  Send
} from 'lucide-react'
import {
  STAFF_LIST,
  TEAMS_LIST,
  YEARS_OF_SEARCH_LIST,
  ADVOCATES_LIST,
  REVIEWERS_LIST,
  STATUS_LIST,
  PAYMENT_MODES_LIST,
  PAYEE_BANKS_LIST,
} from '@/lib/formOptions'
import '@/components/FormStyles.css'

export default function NewOutEntryPage() {
  const [submitting, setSubmitting] = useState(false)
  const [successCode, setSuccessCode] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Form State
  const [entryMaker, setEntryMaker] = useState('Staff')
  const [team, setTeam] = useState('Defenders')
  const [uniqueCode, setUniqueCode] = useState('')
  const [collectorName, setCollectorName] = useState('')
  const [collectorContact, setCollectorContact] = useState('')
  const [yearsOfSearch, setYearsOfSearch] = useState('13 Years')
  const [reportMadeBy, setReportMadeBy] = useState('Priyanka Nikam')
  const [reportCheckedBy, setReportCheckedBy] = useState('Ashwini Katole')
  const [billing, setBilling] = useState<'Yes' | 'No'>('Yes')
  const [status, setStatus] = useState('Out')
  const [paymentMode, setPaymentMode] = useState('Credit')
  const [bankAccount, setBankAccount] = useState('Bank of India')
  const [paymentAmount, setPaymentAmount] = useState<number | string>('')
  const [remark, setRemark] = useState('')

  useEffect(() => {
    try {
      const stored = localStorage.getItem('bls_session')
      if (stored) {
        const u = JSON.parse(stored)
        if (u.full_name) {
          setEntryMaker(u.full_name)
        }
        if (u.primary_role === 'ADVOCATE' && u.full_name) {
          setReportMadeBy(u.full_name)
        }
      }
    } catch {
      // fallback
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setErrorMessage(null)

    try {
      const payload = {
        out_entry_maker_name: entryMaker,
        team_name: team,
        unique_code: uniqueCode.trim().toUpperCase(),
        report_collector_name: collectorName,
        report_collector_contact: collectorContact,
        no_of_years_of_search: yearsOfSearch,
        report_made_by: reportMadeBy,
        report_checked_by: reportCheckedBy,
        billing,
        status,
        final_payment_mode: paymentMode,
        bank_account_final_payment: paymentMode !== 'Credit' ? bankAccount : null,
        final_payment_amount: paymentMode !== 'Credit' ? Number(paymentAmount) || 0 : 0,
        remark,
      }

      const res = await fetch('/api/entries/out', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit outward dispatch.')
      }

      setSuccessCode(uniqueCode.trim().toUpperCase())
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error submitting form'
      setErrorMessage(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="form-page-container">
      {/* Header */}
      <div className="form-header-box">
        <div className="form-badge-pill" style={{ color: '#F87171', borderColor: 'rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.12)' }}>
          <FolderUp size={14} />
          <span>Out Register Entry Form</span>
        </div>
        <h1 className="form-main-title">New Outward Dispatch & Quality Review</h1>
        <p className="form-subtitle-desc">
          Official digital dispatch form for completed legal reports, advocate quality check, billing status, and dispatch tracking.
        </p>
      </div>

      {/* Success Banner */}
      {successCode && (
        <div className="success-banner">
          <div className="success-banner-text">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 700, color: '#FFFFFF' }}>
              <CheckCircle2 size={18} style={{ color: '#34D399' }} />
              <span>Outward Report Successfully Dispatched & Logged!</span>
            </div>
            <span>
              Case Code: <span className="success-code-highlight">{successCode}</span> | Status: <strong style={{ color: '#34D399' }}>{status}</strong>
            </span>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <Link href={`/dashboard/combined?code=${successCode}`} className="btn-submit-form" style={{ padding: '8px 16px', fontSize: '12px' }}>
              <span>View 360° Lifecycle</span>
              <ArrowRight size={14} />
            </Link>
            <button
              onClick={() => {
                setSuccessCode(null)
                setUniqueCode('')
                setCollectorName('')
                setCollectorContact('')
                setPaymentAmount('')
                setRemark('')
              }}
              className="btn-cancel-form"
              style={{ background: 'rgba(255,255,255,0.08)' }}
            >
              <Plus size={14} />
              <span>Dispatch Another</span>
            </button>
          </div>
        </div>
      )}

      {errorMessage && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '14px 20px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '12px', color: '#FCA5A5', marginBottom: '20px' }}>
          <AlertCircle size={18} style={{ color: '#EF4444', flexShrink: 0 }} />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="crm-entry-form">
        {/* Section 1: Unique Code & Team */}
        <div className="form-section-card">
          <h2 className="section-title">
            <Tag size={18} />
            <span>1. Case Identifier & Operational Unit</span>
          </h2>

          <div className="form-grid-3">
            <div className="form-group">
              <label className="form-label">
                Unique Code <span className="required-asterisk">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. DEF-260813-4158"
                value={uniqueCode}
                onChange={(e) => setUniqueCode(e.target.value)}
                style={{ fontFamily: 'var(--font-mono)', textTransform: 'uppercase', fontWeight: 700 }}
                required
              />
              <span className="form-helper">Unique code from Inward register</span>
            </div>

            <div className="form-group">
              <label className="form-label">
                Team Name <span className="required-asterisk">*</span>
              </label>
              <select
                className="form-control"
                value={team}
                onChange={(e) => setTeam(e.target.value)}
                required
              >
                {TEAMS_LIST.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                Name of Out Entry Maker <span className="required-asterisk">*</span>
              </label>
              <select
                className="form-control"
                value={entryMaker}
                onChange={(e) => setEntryMaker(e.target.value)}
                required
              >
                {STAFF_LIST.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Advocate Quality Check & Review */}
        <div className="form-section-card">
          <h2 className="section-title">
            <Scale size={18} />
            <span>2. Advocate Authorship & Review Check</span>
          </h2>

          <div className="form-grid-3">
            <div className="form-group">
              <label className="form-label">
                Report Made By (Advocate) <span className="required-asterisk">*</span>
              </label>
              <select
                className="form-control"
                value={reportMadeBy}
                onChange={(e) => setReportMadeBy(e.target.value)}
                required
              >
                {ADVOCATES_LIST.map((adv) => (
                  <option key={adv} value={adv}>
                    {adv}
                  </option>
                ))}
              </select>
              <span className="form-helper">Advocate who prepared the report</span>
            </div>

            <div className="form-group">
              <label className="form-label">
                Report Checked By (Reviewer) <span className="required-asterisk">*</span>
              </label>
              <select
                className="form-control"
                value={reportCheckedBy}
                onChange={(e) => setReportCheckedBy(e.target.value)}
                required
              >
                {REVIEWERS_LIST.map((rev) => (
                  <option key={rev} value={rev}>
                    {rev}
                  </option>
                ))}
              </select>
              <span className="form-helper">Senior reviewer / verifier</span>
            </div>

            <div className="form-group">
              <label className="form-label">
                No. of Years of Search <span className="required-asterisk">*</span>
              </label>
              <select
                className="form-control"
                value={yearsOfSearch}
                onChange={(e) => setYearsOfSearch(e.target.value)}
                required
              >
                {YEARS_OF_SEARCH_LIST.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Status, Collection & Billing */}
        <div className="form-section-card">
          <h2 className="section-title">
            <PackageCheck size={18} />
            <span>3. Dispatch Status & Handover Details</span>
          </h2>

          <div className="form-grid-3">
            <div className="form-group">
              <label className="form-label">
                Dispatch Status <span className="required-asterisk">*</span>
              </label>
              <select
                className="form-control"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                required
              >
                {STATUS_LIST.map((st) => (
                  <option key={st} value={st}>
                    {st === 'Out' ? 'Out (Dispatched / Complete)' : st}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Report Collector&apos;s Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="Name of person collecting report"
                value={collectorName}
                onChange={(e) => setCollectorName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Collector&apos;s Contact Number</label>
              <input
                type="tel"
                className="form-control"
                placeholder="10-digit mobile"
                value={collectorContact}
                onChange={(e) => setCollectorContact(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Section 4: Billing & Final Payment */}
        <div className="form-section-card">
          <h2 className="section-title">
            <CreditCard size={18} />
            <span>4. Final Settlement & Payment</span>
          </h2>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">
                Billing Completed? <span className="required-asterisk">*</span>
              </label>
              <div className="radio-pill-group">
                <label className={`radio-pill-label ${billing === 'Yes' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="billing"
                    checked={billing === 'Yes'}
                    onChange={() => setBilling('Yes')}
                  />
                  <span>Yes (Billed)</span>
                </label>
                <label className={`radio-pill-label ${billing === 'No' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="billing"
                    checked={billing === 'No'}
                    onChange={() => setBilling('No')}
                  />
                  <span>No (Unbilled)</span>
                </label>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                Final Payment Mode <span className="required-asterisk">*</span>
              </label>
              <select
                className="form-control"
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                required
              >
                {PAYMENT_MODES_LIST.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm === 'Credit' ? 'Credit (Khata / Bank Billing)' : pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Conditional Payment Box */}
          {paymentMode !== 'Credit' && (
            <div className="conditional-box">
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Final Payment Amount (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g. 1500"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">BLS Receiving Bank Account</label>
                  <select
                    className="form-control"
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                  >
                    {PAYEE_BANKS_LIST.map((pb) => (
                      <option key={pb} value={pb}>
                        {pb}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          <div className="form-group" style={{ marginTop: '16px' }}>
            <label className="form-label">Remark / Case Notes</label>
            <textarea
              className="form-control"
              placeholder="Any special remarks or delivery instructions..."
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
            />
          </div>
        </div>

        {/* Submit Actions Bar */}
        <div className="form-actions-bar">
          <Link href="/dashboard/out-entries" className="btn-cancel-form">
            <ArrowLeft size={15} />
            <span>Cancel & Back to Dispatches</span>
          </Link>
          <button type="submit" disabled={submitting} className="btn-submit-form">
            {submitting ? (
              <span>Submitting Dispatch...</span>
            ) : (
              <>
                <Send size={16} />
                <span>Submit Outward Dispatch</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
