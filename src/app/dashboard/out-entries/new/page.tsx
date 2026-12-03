'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  FolderUp,
  Tag,
  User,
  Users,
  Scale,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Plus,
  Send,
  PhoneCall,
  Banknote,
  FileCheck,
  ShieldCheck,
  Receipt
} from 'lucide-react'
import {
  OUT_ENTRY_MAKERS_LIST,
  OUT_TEAMS_LIST,
  OUT_SEARCH_YEARS_LIST,
  REPORT_MAKERS_LIST,
  REVIEWERS_LIST,
  BILLING_LIST,
  STATUS_LIST,
  PAYMENT_MODES_LIST,
  OUT_PAYEE_BANKS_LIST,
} from '@/lib/formOptions'
import '@/components/FormStyles.css'

export default function NewOutEntryPage() {
  const [submitting, setSubmitting] = useState(false)
  const [successCode, setSuccessCode] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // 1. Name of Out Entry maker
  const [entryMaker, setEntryMaker] = useState(OUT_ENTRY_MAKERS_LIST[0] || 'Aarti Chauhan')

  // 2. Team Name
  const [team, setTeam] = useState(OUT_TEAMS_LIST[2] || 'Defenders')

  // 3. Unique Code
  const [uniqueCode, setUniqueCode] = useState('')

  // 4. Report Collector's name
  const [collectorName, setCollectorName] = useState('')

  // 5. Report Collector's Contact
  const [collectorContact, setCollectorContact] = useState('')

  // 6. No. of years of Search
  const [yearsOfSearch, setYearsOfSearch] = useState(OUT_SEARCH_YEARS_LIST[0] || '13 Years')

  // 7. Report made by
  const [reportMadeBy, setReportMadeBy] = useState(REPORT_MAKERS_LIST[0] || 'Aarti Chauhan')

  // 8. Report Checked by
  const [reportCheckedBy, setReportCheckedBy] = useState(REVIEWERS_LIST[0] || 'Aarti Chauhan')

  // 9. Billing
  const [billing, setBilling] = useState<'Yes' | 'No'>('Yes')

  // 10. Status
  const [status, setStatus] = useState('Out')

  // 11. Final Payment mode
  const [paymentMode, setPaymentMode] = useState('Credit')

  // Conditional Payment Fields
  const [paymentAmount, setPaymentAmount] = useState<number | string>('')
  const [bankAccount, setBankAccount] = useState(OUT_PAYEE_BANKS_LIST[0] || 'Bank of India')
  const [remark, setRemark] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const stored = localStorage.getItem('bls_session')
        if (stored) {
          const u = JSON.parse(stored)
          if (u.full_name && OUT_ENTRY_MAKERS_LIST.includes(u.full_name)) {
            setEntryMaker(u.full_name)
          }
          if (u.primary_role === 'ADVOCATE' && u.full_name && REPORT_MAKERS_LIST.includes(u.full_name)) {
            setReportMadeBy(u.full_name)
          }
          if (u.team_name && OUT_TEAMS_LIST.includes(u.team_name)) {
            setTeam(u.team_name)
          }
        }
      } catch {
        // fallback
      }
    }, 0)
    return () => clearTimeout(timer)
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
        report_collector_name: collectorName.trim() || null,
        report_collector_contact: collectorContact.trim() || null,
        no_of_years_of_search: yearsOfSearch,
        report_made_by: reportMadeBy,
        report_checked_by: reportCheckedBy,
        billing,
        status,
        final_payment_mode: paymentMode,
        bank_account_final_payment: paymentMode === 'Bank' ? bankAccount : null,
        final_payment_amount: paymentMode !== 'Credit' ? Number(paymentAmount) || 0 : 0,
        remark: remark.trim() || null,
      }

      const res = await fetch('/api/entries/out', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit Out Entry.')
      }

      setSuccessCode(uniqueCode.trim().toUpperCase())
      window.scrollTo({ top: 0, behavior: 'smooth' })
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
          <span>Out Register</span>
        </div>
        <h1 className="form-main-title">New Out Entry Form</h1>
        <p className="form-subtitle-desc">
          Enter Valid Unique Code to record Out Entry
        </p>
        <div style={{ marginTop: '8px', fontSize: '12px', color: '#DC2626', fontWeight: 600 }}>
          * Indicates required question
        </div>
      </div>

      {/* Success Banner */}
      {successCode && (
        <div className="success-banner">
          <div className="success-banner-text">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', fontWeight: 700, color: '#065F46' }}>
              <CheckCircle2 size={20} style={{ color: '#059669' }} />
              <span>Out Entry Successfully Registered & Logged!</span>
            </div>
            <div style={{ marginTop: '4px', fontSize: '13.5px' }}>
              Case Code: <span className="success-code-highlight" style={{ fontSize: '15px', fontWeight: 800 }}>{successCode}</span> | Status: <strong style={{ color: '#059669' }}>{status}</strong>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <Link href={`/dashboard/combined?code=${successCode}`} className="btn-submit-form" style={{ padding: '8px 16px', fontSize: '12.5px' }}>
              <span>View in Register</span>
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
              style={{ background: '#FFFFFF' }}
            >
              <Plus size={14} />
              <span>Submit another response</span>
            </button>
          </div>
        </div>
      )}

      {errorMessage && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '14px 20px', background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '12px', color: '#B91C1C', marginBottom: '20px' }}>
          <AlertCircle size={18} style={{ color: '#DC2626', flexShrink: 0 }} />
          <span style={{ fontWeight: 600 }}>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="crm-entry-form">
        {/* =======================================================
            SECTION 1: Entry Maker & Case Identifier
            ======================================================= */}
        <div className="form-section-card">
          <h2 className="section-title">
            <User size={18} />
            <span>Out Register Entry Details</span>
          </h2>

          <div className="form-grid-2">
            {/* Field 1: Name of Out Entry maker */}
            <div className="form-group form-full-width">
              <label className="form-label">
                Name of Out Entry maker
              </label>
              <select
                className="form-control"
                value={entryMaker}
                onChange={(e) => setEntryMaker(e.target.value)}
              >
                {OUT_ENTRY_MAKERS_LIST.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <span className="form-helper">Name of Out Entry maker</span>
            </div>

            {/* Field 2: Team Name */}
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
                {OUT_TEAMS_LIST.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <span className="form-helper">Team Name</span>
            </div>

            {/* Field 3: Unique Code */}
            <div className="form-group">
              <label className="form-label">
                Unique Code <span className="required-asterisk">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter Valid Unique Code (e.g. DEF-260920-0192)"
                value={uniqueCode}
                onChange={(e) => setUniqueCode(e.target.value)}
                style={{ fontFamily: 'var(--font-mono)', textTransform: 'uppercase', fontWeight: 700 }}
                required
              />
              <span className="form-helper">Enter Valid Unique Code</span>
            </div>
          </div>
        </div>

        {/* =======================================================
            SECTION 2: Report Collector's Details
            ======================================================= */}
        <div className="form-section-card">
          <h2 className="section-title">
            <PhoneCall size={18} />
            <span>Report Collector&apos;s Information</span>
          </h2>

          <div className="form-grid-2">
            {/* Field 4: Report Collector's name */}
            <div className="form-group">
              <label className="form-label">
                Report Collector&apos;s name
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter Valid Name"
                pattern="^[A-Za-z\s'\-]+$"
                value={collectorName}
                onChange={(e) => setCollectorName(e.target.value)}
              />
              <span className="form-helper">Report Collector&apos;s name (Enter Valid Name)</span>
            </div>

            {/* Field 5: Report Collector's Contact */}
            <div className="form-group">
              <label className="form-label">
                Report Collector&apos;s Contact
              </label>
              <input
                type="tel"
                className="form-control"
                placeholder="Contact number of collector"
                value={collectorContact}
                onChange={(e) => setCollectorContact(e.target.value)}
              />
              <span className="form-helper">Report Collector&apos;s Contact</span>
            </div>
          </div>
        </div>

        {/* =======================================================
            SECTION 3: Advocate Authorship & Review
            ======================================================= */}
        <div className="form-section-card">
          <h2 className="section-title">
            <Scale size={18} />
            <span>Search & Advocate Quality Check</span>
          </h2>

          <div className="form-grid-3">
            {/* Field 6: No. of years of Search */}
            <div className="form-group">
              <label className="form-label">
                No. of years of Search <span className="required-asterisk">*</span>
              </label>
              <select
                className="form-control"
                value={yearsOfSearch}
                onChange={(e) => setYearsOfSearch(e.target.value)}
                required
              >
                {OUT_SEARCH_YEARS_LIST.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <span className="form-helper">No. of years of Search</span>
            </div>

            {/* Field 7: Report made by */}
            <div className="form-group">
              <label className="form-label">
                Report made by <span className="required-asterisk">*</span>
              </label>
              <select
                className="form-control"
                value={reportMadeBy}
                onChange={(e) => setReportMadeBy(e.target.value)}
                required
              >
                {REPORT_MAKERS_LIST.map((adv) => (
                  <option key={adv} value={adv}>
                    {adv}
                  </option>
                ))}
              </select>
              <span className="form-helper">Advocate who prepared the report</span>
            </div>

            {/* Field 8: Report Checked by */}
            <div className="form-group">
              <label className="form-label">
                Report Checked by <span className="required-asterisk">*</span>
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
          </div>
        </div>

        {/* =======================================================
            SECTION 4: Billing, Status & Payment
            ======================================================= */}
        <div className="form-section-card">
          <h2 className="section-title">
            <CreditCard size={18} />
            <span>Billing, Status & Settlement</span>
          </h2>

          <div className="form-grid-3">
            {/* Field 9: Billing */}
            <div className="form-group">
              <label className="form-label">
                Billing <span className="required-asterisk">*</span>
              </label>
              <div className="radio-pill-group">
                {BILLING_LIST.map((b) => (
                  <label key={b} className={`radio-pill-label ${billing === b ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="billing"
                      checked={billing === b}
                      onChange={() => setBilling(b as 'Yes' | 'No')}
                    />
                    <span>{b}</span>
                  </label>
                ))}
              </div>
              <span className="form-helper">Billing</span>
            </div>

            {/* Field 10: Status */}
            <div className="form-group">
              <label className="form-label">
                Status <span className="required-asterisk">*</span>
              </label>
              <div className="radio-pill-group">
                {STATUS_LIST.map((st) => (
                  <label key={st} className={`radio-pill-label ${status === st ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="status"
                      checked={status === st}
                      onChange={() => setStatus(st)}
                    />
                    <span>{st}</span>
                  </label>
                ))}
              </div>
              <span className="form-helper">Status</span>
            </div>

            {/* Field 11: Final Payment mode */}
            <div className="form-group">
              <label className="form-label">
                Final Payment mode <span className="required-asterisk">*</span>
              </label>
              <div className="radio-pill-group">
                {PAYMENT_MODES_LIST.map((pm) => (
                  <label key={pm} className={`radio-pill-label ${paymentMode === pm ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMode"
                      checked={paymentMode === pm}
                      onChange={() => setPaymentMode(pm)}
                    />
                    <span>{pm}</span>
                  </label>
                ))}
              </div>
              <span className="form-helper">Final Payment mode</span>
            </div>
          </div>

          {/* Conditional Final Payment Amount & Bank Account (When Bank or Cash is selected) */}
          {paymentMode !== 'Credit' && (
            <div className="conditional-box" style={{ marginTop: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '14px', color: '#1E40AF', fontWeight: 700, fontSize: '13.5px' }}>
                <Banknote size={16} />
                <span>Final Settlement Details</span>
              </div>

              <div className="form-grid-2">
                {/* Field 12: Payment Amount */}
                <div className="form-group">
                  <label className="form-label">
                    Final Payment Amount (₹) <span className="required-asterisk">*</span>
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Enter payment amount (e.g. 5000)"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    min="0"
                    required={paymentMode !== 'Credit'}
                  />
                  <span className="form-helper">Final Payment Amount</span>
                </div>

                {/* Field 13: Payee Bank Account (When Bank is selected) */}
                {paymentMode === 'Bank' && (
                  <div className="form-group">
                    <label className="form-label">
                      Receiving Bank Account <span className="required-asterisk">*</span>
                    </label>
                    <select
                      className="form-control"
                      value={bankAccount}
                      onChange={(e) => setBankAccount(e.target.value)}
                      required={paymentMode === 'Bank'}
                    >
                      {OUT_PAYEE_BANKS_LIST.map((pb) => (
                        <option key={pb} value={pb}>
                          {pb}
                        </option>
                      ))}
                    </select>
                    <span className="form-helper">Bank Account (Final Payment)</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Field 14: Remark / Case Notes */}
          <div className="form-group form-full-width" style={{ marginTop: '16px' }}>
            <label className="form-label">Remark / Case Notes</label>
            <textarea
              className="form-control"
              placeholder="Any special remarks or delivery instructions..."
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
            />
            <span className="form-helper">Remark / Notes</span>
          </div>
        </div>

        {/* Submit Actions Bar */}
        <div className="form-actions-bar">
          <Link href="/dashboard/out-entries" className="btn-cancel-form">
            <ArrowLeft size={15} />
            <span>Cancel & Back to Out Entries</span>
          </Link>
          <button type="submit" disabled={submitting} className="btn-submit-form" style={{ background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)' }}>
            {submitting ? (
              <span>Submitting Out Entry...</span>
            ) : (
              <>
                <Send size={16} />
                <span>Submit Out Entry</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
