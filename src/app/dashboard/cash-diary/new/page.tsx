'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Wallet,
  ArrowLeft,
  CheckCircle2,
  Calendar,
  Clock,
  User,
  Users,
  Tag,
  CreditCard,
  FileText,
  AlertCircle
} from 'lucide-react'
import '../CashDiary.css'

const TEAM_OPTIONS = [
  'Defenders',
  'Spartans',
  'Attorney in Action',
  'Management',
  'Scriptus',
  'Office & Admin',
  'External Vendor',
]

const CATEGORY_OPTIONS = [
  'Court Fees & Stamping',
  'Field Conveyance / Fuel',
  'Search Fee (Govt Sub-Registrar)',
  'Paper Notice & Publication',
  'Stationery, Xerox & Printing',
  'Client Hospitality & Refreshments',
  'Office Maintenance & Sundry',
  'Advocate Expense Advance',
  'Other Miscellaneous',
]

const ROLE_OPTIONS = [
  'Advocate',
  'Field Officer',
  'Office Boy / Runner',
  'Court Clerk',
  'Accountant',
  'Vendor',
  'Other',
]

export default function NewCashDiaryPage() {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [amount, setAmount] = useState('')
  const [givenToName, setGivenToName] = useState('')
  const [givenToTeam, setGivenToTeam] = useState('Defenders')
  const [givenToRole, setGivenToRole] = useState('Advocate')
  const [expenseCategory, setExpenseCategory] = useState('Court Fees & Stamping')
  const [paymentMode, setPaymentMode] = useState('Cash')
  const [linkedCaseCode, setLinkedCaseCode] = useState('')
  const [givenByName, setGivenByName] = useState('BLS Admin')
  const [remarks, setRemarks] = useState('')
  const [receiptRef, setReceiptRef] = useState('')
  const [entryDate, setEntryDate] = useState(() => new Date().toISOString().split('T')[0])
  const [entryTime, setEntryTime] = useState(() => new Date().toTimeString().slice(0, 5))

  function addAmount(val: number) {
    const curr = parseInt(amount || '0', 10) || 0
    setAmount(String(curr + val))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const numAmt = Number(amount)
    if (!numAmt || numAmt <= 0) {
      setError('Please enter a valid disbursement amount in ₹.')
      return
    }

    if (!givenToName.trim()) {
      setError('Please specify who is taking the money.')
      return
    }

    setSubmitting(true)

    try {
      const res = await fetch('/api/cash-diary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: numAmt,
          given_to_name: givenToName.trim(),
          given_to_team: givenToTeam,
          given_to_role: givenToRole,
          expense_category: expenseCategory,
          payment_mode: paymentMode,
          linked_case_code: linkedCaseCode.trim() || undefined,
          given_by_name: givenByName.trim(),
          remarks: remarks.trim() || 'Disbursed against voucher',
          receipt_voucher_ref: receiptRef.trim() || undefined,
          entry_date: entryDate,
          entry_time: entryTime,
        }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit cash voucher')
      }

      setSuccess(data.message)
      setTimeout(() => {
        router.push('/dashboard/cash-diary')
      }, 1500)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error submitting form'
      setError(msg)
      setSubmitting(false)
    }
  }

  return (
    <div className="cash-diary-root" style={{ maxWidth: '800px', margin: '0 auto', paddingBottom: '40px' }}>
      <div style={{ marginBottom: '16px' }}>
        <Link
          href="/dashboard/cash-diary"
          className="btn-cash-secondary"
          style={{ padding: '6px 12px', fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <ArrowLeft size={14} />
          <span>Back to Daily Cash Diary</span>
        </Link>
      </div>

      <div className="cash-table-card" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#ECFDF5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Wallet size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              New Cash Voucher Entry
            </h1>
            <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0 0' }}>
              Authorize and record cash given to team members, advocates, and vendors.
            </p>
          </div>
        </div>

        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#B91C1C', padding: '12px 16px', borderRadius: '8px', fontSize: '13.5px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', padding: '12px 16px', borderRadius: '8px', fontSize: '13.5px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={16} />
            <span>{success} Redirecting to ledger...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Amount */}
          <div className="cash-form-group">
            <label className="cash-form-label">
              <span>Amount Giving (₹)</span>
              <span className="req">*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontWeight: 800, color: '#047857', fontSize: '20px' }}>
                ₹
              </span>
              <input
                type="number"
                step="1"
                min="1"
                required
                placeholder="e.g. 1500"
                className="cash-form-input"
                style={{ paddingLeft: '36px', fontSize: '20px', fontWeight: 800, color: '#047857' }}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                autoFocus
              />
            </div>
            <div className="quick-amount-chips">
              <span style={{ fontSize: '11px', color: '#64748B', alignSelf: 'center' }}>Quick Add:</span>
              {[100, 200, 500, 1000, 2000, 5000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className="quick-amt-btn"
                  onClick={() => addAmount(amt)}
                >
                  +₹{amt}
                </button>
              ))}
            </div>
          </div>

          {/* Given To & Team */}
          <div className="form-grid-2">
            <div className="cash-form-group">
              <label className="cash-form-label">
                <span>To Whom (Person Name Taking Money)</span>
                <span className="req">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Adv. Priyanka Nikam"
                className="cash-form-input"
                value={givenToName}
                onChange={(e) => setGivenToName(e.target.value)}
              />
            </div>

            <div className="cash-form-group">
              <label className="cash-form-label">
                <span>He/She is from Which Team</span>
                <span className="req">*</span>
              </label>
              <select
                className="cash-form-select"
                value={givenToTeam}
                onChange={(e) => setGivenToTeam(e.target.value)}
                required
              >
                {TEAM_OPTIONS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Role & Expense Purpose */}
          <div className="form-grid-2">
            <div className="cash-form-group">
              <label className="cash-form-label">
                <span>Role / Designation</span>
              </label>
              <select
                className="cash-form-select"
                value={givenToRole}
                onChange={(e) => setGivenToRole(e.target.value)}
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div className="cash-form-group">
              <label className="cash-form-label">
                <span>Expense Purpose / Category</span>
                <span className="req">*</span>
              </label>
              <select
                className="cash-form-select"
                value={expenseCategory}
                onChange={(e) => setExpenseCategory(e.target.value)}
                required
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Payment Mode & Linked Case Code */}
          <div className="form-grid-2">
            <div className="cash-form-group">
              <label className="cash-form-label">
                <span>Payment Mode</span>
              </label>
              <select
                className="cash-form-select"
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
              >
                <option value="Cash">Cash (Physical Cash Desk)</option>
                <option value="UPI / Online">UPI / GPay / PhonePe</option>
                <option value="Bank Transfer">Bank Transfer (NEFT/IMPS)</option>
                <option value="Cheque">Cheque</option>
              </select>
            </div>

            <div className="cash-form-group">
              <label className="cash-form-label">
                <span>Linked Case Code (Optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. 2026/BLS/1042"
                className="cash-form-input"
                value={linkedCaseCode}
                onChange={(e) => setLinkedCaseCode(e.target.value)}
              />
            </div>
          </div>

          {/* Date & Time */}
          <div className="form-grid-2">
            <div className="cash-form-group">
              <label className="cash-form-label">
                <span>Disbursement Date</span>
              </label>
              <input
                type="date"
                className="cash-form-input"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
              />
            </div>

            <div className="cash-form-group">
              <label className="cash-form-label">
                <span>Disbursement Time</span>
              </label>
              <input
                type="time"
                className="cash-form-input"
                value={entryTime}
                onChange={(e) => setEntryTime(e.target.value)}
              />
            </div>
          </div>

          {/* Authorizer & Receipt Ref */}
          <div className="form-grid-2">
            <div className="cash-form-group">
              <label className="cash-form-label">
                <span>Given By / Authorizer</span>
              </label>
              <input
                type="text"
                className="cash-form-input"
                value={givenByName}
                onChange={(e) => setGivenByName(e.target.value)}
                placeholder="e.g. BLS Admin"
              />
            </div>

            <div className="cash-form-group">
              <label className="cash-form-label">
                <span>Bill / Receipt / UTR Ref (Optional)</span>
              </label>
              <input
                type="text"
                className="cash-form-input"
                value={receiptRef}
                onChange={(e) => setReceiptRef(e.target.value)}
                placeholder="e.g. SRO-7721, BILL-102"
              />
            </div>
          </div>

          {/* Remarks */}
          <div className="cash-form-group">
            <label className="cash-form-label">
              <span>Remarks / Reason for Money</span>
              <span className="req">*</span>
            </label>
            <textarea
              rows={3}
              required
              placeholder="Reason for cash disbursement (e.g. Sub-Registrar 30-year index search fee receipt, court conveyance, stamp duty...)"
              className="cash-form-textarea"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
            <Link href="/dashboard/cash-diary" className="btn-cash-secondary">
              Cancel
            </Link>
            <button
              type="submit"
              className="btn-cash-primary"
              disabled={submitting}
              style={{ padding: '11px 24px', fontSize: '14px' }}
            >
              {submitting ? 'Registering Entry...' : 'Authorize & Save Cash Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
