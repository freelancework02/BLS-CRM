'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  FolderDown,
  User,
  Landmark,
  Scale,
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
  BANKS_LIST,
  BRANCHES_LIST,
  FILE_TYPES_LIST,
  CASE_TYPES_LIST,
  YEARS_OF_SEARCH_LIST,
  ADVOCATES_LIST,
  PAYEE_BANKS_LIST,
} from '@/lib/formOptions'
import '@/components/FormStyles.css'

export default function NewInEntryPage() {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [createdCode, setCreatedCode] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Form State
  const [entryMaker, setEntryMaker] = useState('Staff')
  const [team, setTeam] = useState('Defenders')
  const [bank, setBank] = useState('AU Finance')
  const [branch, setBranch] = useState('')
  const [sourceOfReport, setSourceOfReport] = useState('')
  const [contactNumber, setContactNumber] = useState('')
  const [borrowerApplicant, setBorrowerApplicant] = useState('')
  const [fileType, setFileType] = useState('LSR')
  const [caseType, setCaseType] = useState('a. Home Loan')
  const [yearsOfSearch, setYearsOfSearch] = useState('13 years')
  const [propertyDetails, setPropertyDetails] = useState('')
  const [allotedTo, setAllotedTo] = useState('Priyanka Nikam')
  const [billAmount, setBillAmount] = useState<number | string>(1500)
  const [advanceDetails, setAdvanceDetails] = useState<'Yes' | 'No'>('No')
  const [advanceType, setAdvanceType] = useState('Bank')
  const [advanceAmount, setAdvanceAmount] = useState<number | string>('')
  const [payeeBank, setPayeeBank] = useState('Bank of India')
  const [chequeNumber, setChequeNumber] = useState('')

  useEffect(() => {
    try {
      const stored = localStorage.getItem('bls_session')
      if (stored) {
        const u = JSON.parse(stored)
        if (u.full_name) {
          setEntryMaker(u.full_name)
        }
        if (u.primary_role === 'ADVOCATE' && u.full_name) {
          setAllotedTo(u.full_name)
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
        entry_maker_name: entryMaker,
        team_name: team,
        bank_name: bank,
        branch,
        source_of_report: sourceOfReport,
        contact_number: contactNumber,
        borrower_applicant: borrowerApplicant,
        file_type: fileType,
        case_type: caseType,
        years_of_search: yearsOfSearch,
        property_details: propertyDetails,
        alloted_to: allotedTo,
        bill_amount: Number(billAmount) || 0,
        advance_payment_details: advanceDetails,
        advance_payment_type: advanceType,
        advance_amount_paid: Number(advanceAmount) || 0,
        payee_bank_name: payeeBank,
        cheque_number: chequeNumber,
      }

      const res = await fetch('/api/entries/in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit inward entry.')
      }

      setCreatedCode(data.unique_code)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error submitting form'
      setErrorMessage(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="form-page-container">
      {/* Header Box */}
      <div className="form-header-box">
        <div className="form-badge-pill">
          <FolderDown size={14} />
          <span>In Register Entry Form</span>
        </div>
        <h1 className="form-main-title">New Inward Case Registration</h1>
        <p className="form-subtitle-desc">
          Official digital intake form for legal title search files, vetting, audits, and notices.
          Generates an automated tracking Unique Code upon submission.
        </p>
      </div>

      {/* Success Banner */}
      {createdCode && (
        <div className="success-banner">
          <div className="success-banner-text">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 700, color: '#FFFFFF' }}>
              <CheckCircle2 size={18} style={{ color: '#34D399' }} />
              <span>Case Inward Entry Successfully Registered!</span>
            </div>
            <span>
              Generated Unique Code: <span className="success-code-highlight">{createdCode}</span>
            </span>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <Link href={`/dashboard/combined?code=${createdCode}`} className="btn-submit-form" style={{ padding: '8px 16px', fontSize: '12px' }}>
              <span>View Case in Master</span>
              <ArrowRight size={14} />
            </Link>
            <button
              onClick={() => {
                setCreatedCode(null)
                setBorrowerApplicant('')
                setPropertyDetails('')
                setAdvanceAmount('')
                setChequeNumber('')
              }}
              className="btn-cancel-form"
              style={{ background: 'rgba(255,255,255,0.08)' }}
            >
              <Plus size={14} />
              <span>Submit Another</span>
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
        {/* Section 1: Entry Maker & Team */}
        <div className="form-section-card">
          <h2 className="section-title">
            <User size={18} />
            <span>1. Entry Maker & Operational Unit</span>
          </h2>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">
                Name of Person Making Entry <span className="required-asterisk">*</span>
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
              <span className="form-helper">एन्ट्री करणाराचे नाव</span>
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
              <span className="form-helper">Operational unit assigned</span>
            </div>
          </div>
        </div>

        {/* Section 2: Bank, Branch & Contact Details */}
        <div className="form-section-card">
          <h2 className="section-title">
            <Landmark size={18} />
            <span>2. Financial Client & Sourcing Information</span>
          </h2>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">
                Bank / NBFC / Private <span className="required-asterisk">*</span>
              </label>
              <select
                className="form-control"
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                required
              >
                {BANKS_LIST.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <span className="form-helper">Financial institution source</span>
            </div>

            <div className="form-group">
              <label className="form-label">
                Branch Location <span className="required-asterisk">*</span>
              </label>
              <input
                type="text"
                list="branch-suggestions"
                className="form-control"
                placeholder="e.g. Chalisgaon, Jalgaon, Nashik..."
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                required
              />
              <datalist id="branch-suggestions">
                {BRANCHES_LIST.map((br) => (
                  <option key={br} value={br} />
                ))}
              </datalist>
            </div>

            <div className="form-group">
              <label className="form-label">Source of Report (BM / CM / DSA Name)</label>
              <input
                type="text"
                className="form-control"
                placeholder="Name of BM/CM/DSA/Client"
                value={sourceOfReport}
                onChange={(e) => setSourceOfReport(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contact Number</label>
              <input
                type="tel"
                className="form-control"
                placeholder="10-digit mobile number"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Section 3: Borrower & Case Details */}
        <div className="form-section-card">
          <h2 className="section-title">
            <Scale size={18} />
            <span>3. Borrower & Case Classification</span>
          </h2>

          <div className="form-grid-2">
            <div className="form-group form-full-width">
              <label className="form-label">
                Borrower / Applicant Name <span className="required-asterisk">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="Full Name of Borrower / Applicant (कर्ज घेणाऱ्याचे नाव)"
                value={borrowerApplicant}
                onChange={(e) => setBorrowerApplicant(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                File Type <span className="required-asterisk">*</span>
              </label>
              <select
                className="form-control"
                value={fileType}
                onChange={(e) => setFileType(e.target.value)}
                required
              >
                {FILE_TYPES_LIST.map((ft) => (
                  <option key={ft} value={ft}>
                    {ft}
                  </option>
                ))}
              </select>
              <span className="form-helper">फाईल चा प्रकार</span>
            </div>

            <div className="form-group">
              <label className="form-label">Case Type</label>
              <select
                className="form-control"
                value={caseType}
                onChange={(e) => setCaseType(e.target.value)}
              >
                {CASE_TYPES_LIST.map((ct) => (
                  <option key={ct} value={ct}>
                    {ct}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                Years of Search <span className="required-asterisk">*</span>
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
              <span className="form-helper">किती वर्षांचा सर्च आहे ?</span>
            </div>

            <div className="form-group">
              <label className="form-label">
                Allotted To Advocate <span className="required-asterisk">*</span>
              </label>
              <select
                className="form-control"
                value={allotedTo}
                onChange={(e) => setAllotedTo(e.target.value)}
                required
              >
                {ADVOCATES_LIST.map((adv) => (
                  <option key={adv} value={adv}>
                    {adv}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group form-full-width">
              <label className="form-label">Gat no. / GPH no. / CTS No. / Property Details</label>
              <textarea
                className="form-control"
                placeholder="Enter property Gat no, Survey no, Village, District..."
                value={propertyDetails}
                onChange={(e) => setPropertyDetails(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Section 4: Fees & Advance Payment */}
        <div className="form-section-card">
          <h2 className="section-title">
            <CreditCard size={18} />
            <span>4. Billing, Fees & Advance Payment</span>
          </h2>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">
                Bill Amount (₹) <span className="required-asterisk">*</span>
              </label>
              <input
                type="number"
                className="form-control"
                placeholder="Rate decided (e.g. 1500)"
                value={billAmount}
                onChange={(e) => setBillAmount(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Advance Payment Received? <span className="required-asterisk">*</span>
              </label>
              <div className="radio-pill-group">
                <label className={`radio-pill-label ${advanceDetails === 'Yes' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="advance"
                    checked={advanceDetails === 'Yes'}
                    onChange={() => setAdvanceDetails('Yes')}
                  />
                  <span>Yes (पैसे जमा केले)</span>
                </label>
                <label className={`radio-pill-label ${advanceDetails === 'No' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="advance"
                    checked={advanceDetails === 'No'}
                    onChange={() => setAdvanceDetails('No')}
                  />
                  <span>No (Advance नाही)</span>
                </label>
              </div>
            </div>
          </div>

          {/* Conditional Advance Details */}
          {advanceDetails === 'Yes' && (
            <div className="conditional-box">
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Advance Payment Mode</label>
                  <select
                    className="form-control"
                    value={advanceType}
                    onChange={(e) => setAdvanceType(e.target.value)}
                  >
                    <option value="Bank">Bank / Online QR</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Advance Amount Paid (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g. 500"
                    value={advanceAmount}
                    onChange={(e) => setAdvanceAmount(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Payee BLS Bank Name</label>
                  <select
                    className="form-control"
                    value={payeeBank}
                    onChange={(e) => setPayeeBank(e.target.value)}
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

          {/* Cheque Handover Field */}
          <div className="form-group" style={{ marginTop: '16px' }}>
            <label className="form-label">Cheque Number (If Cheque Handover)</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. CHQ-984321"
              value={chequeNumber}
              onChange={(e) => setChequeNumber(e.target.value)}
            />
          </div>
        </div>

        {/* Submit Actions Bar */}
        <div className="form-actions-bar">
          <Link href="/dashboard/in-entries" className="btn-cancel-form">
            <ArrowLeft size={15} />
            <span>Cancel & Back to List</span>
          </Link>
          <button type="submit" disabled={submitting} className="btn-submit-form">
            {submitting ? (
              <span>Registering Entry...</span>
            ) : (
              <>
                <FolderDown size={16} />
                <span>Submit Inward Case Entry</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
