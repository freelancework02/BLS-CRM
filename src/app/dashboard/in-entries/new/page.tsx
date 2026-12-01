'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  FolderDown,
  User,
  Users,
  Scale,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Plus,
  Info,
  PhoneCall,
  Banknote,
  Receipt,
  FileCheck
} from 'lucide-react'
import {
  IN_ENTRY_MAKERS_LIST,
  TEAMS_LIST,
  BANKS_LIST,
  BRANCHES_LIST,
  FILE_TYPES_LIST,
  CASE_TYPES_LIST,
  YEARS_OF_SEARCH_LIST,
  ADVOCATES_LIST,
  PAYEE_BANKS_LIST,
  ADVANCE_PAYMENT_TYPES_LIST,
} from '@/lib/formOptions'
import BankLogo from '@/components/BankLogo'
import '@/components/FormStyles.css'

export default function NewInEntryPage() {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [createdCode, setCreatedCode] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // 1. In Register Section
  const [entryMaker, setEntryMaker] = useState(IN_ENTRY_MAKERS_LIST[0] || 'Aarti Chauhan')
  const [team, setTeam] = useState('Attorney in Action')
  const [bank, setBank] = useState(BANKS_LIST[0] || 'Adani Capital/ Tyger Capital')
  const [branch, setBranch] = useState('')

  // 2. Contact details of BM/CM/DSA/Client/Email Id holder
  const [sourceOfReport, setSourceOfReport] = useState('')
  const [contactNumber, setContactNumber] = useState('')

  // 3. Borrower /Applicant details
  const [borrowerApplicant, setBorrowerApplicant] = useState('')
  const [fileType, setFileType] = useState('LSR')

  // 4. Case details
  const [caseType, setCaseType] = useState('a. Home Loan')
  const [yearsOfSearch, setYearsOfSearch] = useState('13 years')
  const [propertyDetails, setPropertyDetails] = useState('')

  // 5. Work allotted to information
  const [allotedTo, setAllotedTo] = useState(ADVOCATES_LIST[0] || 'Aarti Chauhan')

  // 6. Fees / Advance details
  const [billAmount, setBillAmount] = useState<number | string>('')
  const [advanceDetails, setAdvanceDetails] = useState<'Yes' | 'No'>('No')

  // 7. Advance Payment Details & Advance Amount
  const [advanceType, setAdvanceType] = useState('Cash')
  const [advanceAmount, setAdvanceAmount] = useState<number | string>('')
  const [payeeBank, setPayeeBank] = useState('Bank of India')

  // 8. Cheque Handover details
  const [chequeNumber, setChequeNumber] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const stored = localStorage.getItem('bls_session')
        if (stored) {
          const u = JSON.parse(stored)
          if (u.full_name && IN_ENTRY_MAKERS_LIST.includes(u.full_name)) {
            setEntryMaker(u.full_name)
          }
          if (u.primary_role === 'ADVOCATE' && u.full_name && ADVOCATES_LIST.includes(u.full_name)) {
            setAllotedTo(u.full_name)
          }
          if (u.team_name && TEAMS_LIST.includes(u.team_name)) {
            setTeam(u.team_name)
          } else if (u.primary_role === 'PROJECT_MANAGER' || u.primary_role === 'ADVOCATE') {
            setTeam('Defenders')
          }
        }
      } catch {
        // fallback to defaults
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
        entry_maker_name: entryMaker,
        team_name: team,
        bank_name: bank,
        branch: branch.trim(),
        source_of_report: sourceOfReport.trim(),
        contact_number: contactNumber.trim(),
        borrower_applicant: borrowerApplicant.trim(),
        file_type: fileType,
        case_type: fileType === 'Other' || fileType === 'Cheque Handover' ? null : caseType,
        years_of_search: fileType === 'Other' || fileType === 'Cheque Handover' ? 'Not Applicable' : yearsOfSearch,
        property_details: propertyDetails.trim(),
        alloted_to: allotedTo,
        bill_amount: Number(billAmount) || 0,
        advance_payment_details: advanceDetails,
        advance_payment_type: advanceDetails === 'Yes' ? advanceType : null,
        advance_amount_paid: advanceDetails === 'Yes' ? Number(advanceAmount) || 0 : 0,
        payee_bank_name: advanceDetails === 'Yes' && advanceType === 'Bank' ? payeeBank : null,
        cheque_number: chequeNumber ? chequeNumber.trim() : null,
      }

      const res = await fetch('/api/entries/in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit In Register entry.')
      }

      setCreatedCode(data.unique_code)
      window.scrollTo({ top: 0, behavior: 'smooth' })

      // Dispatch live real-time event across current window & other browser tabs
      try {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('bls:in_entry_created', { detail: data }))
          localStorage.setItem(
            'bls_latest_inward_entry',
            JSON.stringify({
              code: data.unique_code,
              borrower: borrowerApplicant.trim(),
              bank,
              team,
              fileType,
              ts: Date.now(),
            })
          )
        }
      } catch {
        // ignore
      }

      // Bust Next.js App Router client cache immediately
      router.refresh()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error submitting form'
      setErrorMessage(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="form-page-container">
      {/* Form Title & Top Banner */}
      <div className="form-header-box">
        <div className="form-badge-pill">
          <FolderDown size={14} />
          <span>In Entry Desk</span>
        </div>
        <h1 className="form-main-title">New In Entry Form</h1>
        <p className="form-subtitle-desc">
          Official case registration form to record In Entry with dynamic unique ID generation.
        </p>
        <div style={{ marginTop: '8px', fontSize: '12px', color: '#DC2626', fontWeight: 600 }}>
          * Indicates required question
        </div>
      </div>

      {/* Success Notification Banner */}
      {createdCode && (
        <div className="success-banner">
          <div className="success-banner-text">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', fontWeight: 700, color: '#065F46' }}>
              <CheckCircle2 size={20} style={{ color: '#059669' }} />
              <span>Your entry is done please note down your unique ID</span>
            </div>
            <div style={{ marginTop: '4px', fontSize: '13.5px' }}>
              Unique ID:{' '}
              <span className="success-code-highlight" style={{ fontSize: '15px', fontWeight: 800 }}>
                {createdCode}
              </span>
            </div>
            <div style={{ fontSize: '12px', color: '#047857', marginTop: '2px' }}>
              सिस्टीम आपोआप एक युनिक आयडी तयार करेल आणि तुम्ही इन आउट रजिस्टर वर पाहू शकता.
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <Link
              href="/dashboard"
              className="btn-submit-form"
              style={{
                padding: '8px 16px',
                fontSize: '12.5px',
                background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                color: '#FFFFFF',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <FolderDown size={14} />
              <span>View in Live Feed</span>
            </Link>
            <Link
              href={`/dashboard/combined?code=${createdCode}`}
              className="btn-submit-form"
              style={{ padding: '8px 16px', fontSize: '12.5px' }}
            >
              <span>View in Register</span>
              <ArrowRight size={14} />
            </Link>
            <button
              onClick={() => {
                setCreatedCode(null)
                setBorrowerApplicant('')
                setPropertyDetails('')
                setBillAmount('')
                setAdvanceAmount('')
                setChequeNumber('')
                setContactNumber('')
                setSourceOfReport('')
                setAdvanceDetails('No')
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
            SECTION 1: In Register
            ======================================================= */}
        <div className="form-section-card">
          <h2 className="section-title">
            <User size={18} />
            <span>In Register</span>
          </h2>

          <div className="form-grid-2">
            {/* Field 1: Name of the person making the entry. */}
            <div className="form-group">
              <label className="form-label">
                Name of the person making the entry. <span className="required-asterisk">*</span>
              </label>
              <select
                className="form-control"
                value={entryMaker}
                onChange={(e) => setEntryMaker(e.target.value)}
                required
              >
                {IN_ENTRY_MAKERS_LIST.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <span className="form-helper">एन्ट्री करणाराचे नाव</span>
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
                {TEAMS_LIST.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <span className="form-helper">Select team</span>
            </div>

            {/* Field 3: Bank/NBFC/Private */}
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>Bank/NBFC/Private <span className="required-asterisk">*</span></span>
                {bank && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: 600, color: '#1E40AF', background: '#EFF6FF', padding: '2px 8px', borderRadius: '6px' }}>
                    <BankLogo bankName={bank} size={15} />
                    {bank.split('/')[0].trim()}
                  </span>
                )}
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
              <span className="form-helper">Provide the name of  Bank/NBFC/Private</span>
            </div>

            {/* Field 4: Branch */}
            <div className="form-group">
              <label className="form-label">
                Branch <span className="required-asterisk">*</span>
              </label>
              <input
                type="text"
                list="branch-list-options"
                className="form-control"
                placeholder="Choose or type Branch name..."
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                required
              />
              <datalist id="branch-list-options">
                {BRANCHES_LIST.map((br) => (
                  <option key={br} value={br} />
                ))}
              </datalist>
              <span className="form-helper">Branch</span>
            </div>
          </div>
        </div>

        {/* =======================================================
            SECTION 2: Contact details of BM/CM/DSA/Client/Email Id holder
            ======================================================= */}
        <div className="form-section-card">
          <h2 className="section-title">
            <PhoneCall size={18} />
            <span>Contact details of BM/CM/DSA/Client/Email Id holder</span>
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginBottom: '16px', marginTop: '-8px' }}>
            Provide Name & contact number BM/CM/DSA/Client/Email Id holder
          </p>

          <div className="form-grid-2">
            {/* Field 5: Source of report */}
            <div className="form-group">
              <label className="form-label">Source of report</label>
              <input
                type="text"
                className="form-control"
                placeholder="Name of BM/CM/DSA/Client/Email Id holder"
                value={sourceOfReport}
                onChange={(e) => setSourceOfReport(e.target.value)}
              />
              <span className="form-helper">Name of BM/CM/DSA/Client/Email Id holder</span>
            </div>

            {/* Field 6: Contact number */}
            <div className="form-group">
              <label className="form-label">Contact number</label>
              <input
                type="tel"
                className="form-control"
                placeholder="Contact number of BM/CM/DSA/Client/Email Id holder"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
              />
              <span className="form-helper">Contact number of BM/CM/DSA/Client/Email Id holder</span>
            </div>
          </div>
        </div>

        {/* =======================================================
            SECTION 3: Borrower /Applicant details
            ======================================================= */}
        <div className="form-section-card">
          <h2 className="section-title">
            <User size={18} />
            <span>Borrower /Applicant details</span>
          </h2>

          <div className="form-grid-2">
            {/* Field 7: Borrower/ applicant */}
            <div className="form-group form-full-width">
              <label className="form-label">
                Borrower/ applicant <span className="required-asterisk">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="Name of the borrower/ applicant (कर्ज  घेणाऱ्याचे नाव)"
                value={borrowerApplicant}
                onChange={(e) => setBorrowerApplicant(e.target.value)}
                required
              />
              <span className="form-helper">Name of the borrower/ applicant &bull; कर्ज  घेणाऱ्याचे नाव</span>
            </div>

            {/* Field 8: File Type */}
            <div className="form-group form-full-width">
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

            {/* Contextual prompt if File Type is Cheque Handover */}
            {fileType === 'Cheque Handover' && (
              <div className="form-group form-full-width" style={{
                marginTop: '10px',
                padding: '16px',
                background: '#FEF3C7',
                border: '1.5px solid #F59E0B',
                borderRadius: '8px',
              }}>
                <label className="form-label" style={{ color: '#92400E', fontWeight: 700, fontSize: '13.5px' }}>
                  Cheque number <span className="required-asterisk">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter Cheque Number (e.g. 583921 / चेक नंबर)"
                  value={chequeNumber}
                  onChange={(e) => setChequeNumber(e.target.value)}
                  style={{ background: '#FFFFFF', fontWeight: 700, borderColor: '#D97706' }}
                  required
                />
                <span className="form-helper" style={{ color: '#B45309' }}>
                  Cheque number for Cheque Handover file &bull; चेक नंबर टाका
                </span>
              </div>
            )}
          </div>
        </div>

        {/* =======================================================
            SECTION 4: Case details
            ======================================================= */}
        <div className="form-section-card">
          <h2 className="section-title">
            <Scale size={18} />
            <span>Case details</span>
          </h2>

          <div className="form-grid-2">
            {/* Field 9: Case type */}
            <div className="form-group">
              <label className="form-label">Case type</label>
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
              <span className="form-helper">केसचा प्रकार</span>
            </div>

            {/* Field 10: Years of search */}
            <div className="form-group">
              <label className="form-label">
                Years of search <span className="required-asterisk">*</span>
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
              <span className="form-helper">For how many years search to be generated? &bull; किती वर्षांचा सर्च आहे  ?</span>
            </div>

            {/* Field 11: Gat no. / GPH no./ CTS No. */}
            <div className="form-group form-full-width">
              <label className="form-label">Gat no. / GPH no./ CTS No.</label>
              <textarea
                className="form-control"
                placeholder="Gat no. / GPH no./ CTS No."
                value={propertyDetails}
                onChange={(e) => setPropertyDetails(e.target.value)}
              />
              <span className="form-helper">Gat no. / GPH no./ CTS No.</span>
            </div>
          </div>
        </div>

        {/* =======================================================
            SECTION 5: Work allotted to information
            ======================================================= */}
        <div className="form-section-card">
          <h2 className="section-title">
            <Users size={18} />
            <span>Work allotted to information</span>
          </h2>

          <div className="form-grid-2">
            {/* Field 12: Alloted to */}
            <div className="form-group form-full-width">
              <label className="form-label">
                Alloted to <span className="required-asterisk">*</span>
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
              <span className="form-helper">Alloted to</span>
            </div>
          </div>
        </div>

        {/* =======================================================
            SECTION 6: Fees / Advance details
            ======================================================= */}
        <div className="form-section-card">
          <h2 className="section-title">
            <CreditCard size={18} />
            <span>Fees / Advance details</span>
          </h2>

          <div className="form-grid-2">
            {/* Field 13: Bill amount */}
            <div className="form-group">
              <label className="form-label">
                Bill amount <span className="required-asterisk">*</span>
              </label>
              <input
                type="number"
                className="form-control"
                placeholder="Mention Rate Decided/ किती फीस ?"
                value={billAmount}
                onChange={(e) => setBillAmount(e.target.value)}
                min="0"
                required
              />
              <span className="form-helper">Mention Rate Decided/ किती फीस ?</span>
            </div>

            {/* Field 14: Advance payment details */}
            <div className="form-group">
              <label className="form-label">
                Advance payment details <span className="required-asterisk">*</span>
              </label>
              <div className="radio-pill-group">
                <label className={`radio-pill-label ${advanceDetails === 'Yes' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="advance_payment_details"
                    checked={advanceDetails === 'Yes'}
                    onChange={() => setAdvanceDetails('Yes')}
                  />
                  <span>Yes</span>
                </label>
                <label className={`radio-pill-label ${advanceDetails === 'No' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="advance_payment_details"
                    checked={advanceDetails === 'No'}
                    onChange={() => setAdvanceDetails('No')}
                  />
                  <span>No</span>
                </label>
              </div>
              <span className="form-helper">Advance payment details</span>
            </div>
          </div>

          {/* =======================================================
              SECTION 7 & 8: Advance Payment Details
              ======================================================= */}
          {advanceDetails === 'Yes' && (
            <div className="conditional-box" style={{ marginTop: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '14px', color: '#1E40AF', fontWeight: 700, fontSize: '13.5px' }}>
                <Banknote size={16} />
                <span>Advance Payment Details &bull; पैसे जमा केल्याची माहिती</span>
              </div>

              <div className="form-grid-3">
                {/* Field 15: Advance Payment Type */}
                <div className="form-group">
                  <label className="form-label">
                    Advance Payment Type <span className="required-asterisk">*</span>
                  </label>
                  <select
                    className="form-control"
                    value={advanceType}
                    onChange={(e) => setAdvanceType(e.target.value)}
                    required={advanceDetails === 'Yes'}
                  >
                    {ADVANCE_PAYMENT_TYPES_LIST.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                  <span className="form-helper">पैसे कसे दिले ?</span>
                </div>

                {/* Field 16: Advance Amount Paid */}
                <div className="form-group">
                  <label className="form-label">
                    Advance Amount Paid <span className="required-asterisk">*</span>
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Advance Amount Paid"
                    value={advanceAmount}
                    onChange={(e) => setAdvanceAmount(e.target.value)}
                    min="1"
                    required={advanceDetails === 'Yes'}
                  />
                  <span className="form-helper">Advance Amount</span>
                </div>

                {/* Field 17: Payee Bank name (When Bank is selected) */}
                {advanceType === 'Bank' && (
                  <div className="form-group">
                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span>Payee Bank name <span className="required-asterisk">*</span></span>
                      {payeeBank && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: 600, color: '#047857', background: '#ECFDF5', padding: '2px 8px', borderRadius: '6px' }}>
                          <BankLogo bankName={payeeBank} size={15} />
                          {payeeBank}
                        </span>
                      )}
                    </label>
                    <select
                      className="form-control"
                      value={payeeBank}
                      onChange={(e) => setPayeeBank(e.target.value)}
                      required={advanceDetails === 'Yes' && advanceType === 'Bank'}
                    >
                      {PAYEE_BANKS_LIST.map((pb) => (
                        <option key={pb} value={pb}>
                          {pb}
                        </option>
                      ))}
                    </select>
                    <span className="form-helper"> आपल्या कोणत्या बँके चा QR code स्कॅन केला ?</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* =======================================================
            SECTION 9: Cheque Handover details (Dedicated section)
            ======================================================= */}
        <div className="form-section-card" style={{
          border: fileType === 'Cheque Handover' ? '2px solid #F59E0B' : undefined,
          background: fileType === 'Cheque Handover' ? '#FFFBEB' : undefined,
        }}>
          <h2 className="section-title">
            <Receipt size={18} />
            <span>Cheque Handover details</span>
            {fileType === 'Cheque Handover' && (
              <span style={{ fontSize: '11px', background: '#FDE68A', color: '#92400E', padding: '2px 8px', borderRadius: '12px', fontWeight: 700, marginLeft: '8px' }}>
                Required for Cheque Handover
              </span>
            )}
          </h2>

          <div className="form-group form-full-width">
            {/* Field 18: Cheque number */}
            <label className="form-label" style={{ fontSize: '14px', fontWeight: 700 }}>
              Cheque number {fileType === 'Cheque Handover' ? <span className="required-asterisk">* (Required)</span> : <span style={{ color: '#6B7280', fontWeight: 400 }}>(Optional / As applicable)</span>}
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter cheque number (e.g. 583921 / चेक नंबर)"
              value={chequeNumber}
              onChange={(e) => setChequeNumber(e.target.value)}
              required={fileType === 'Cheque Handover'}
              style={{
                fontSize: '14.5px',
                fontWeight: 600,
                borderColor: fileType === 'Cheque Handover' ? '#D97706' : undefined,
                background: '#FFFFFF',
              }}
            />
            <span className="form-helper">Cheque number &bull; चेक नंबर</span>
          </div>
        </div>

        {/* =======================================================
            SECTION 10: Message after In entry
            ======================================================= */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '12px',
          padding: '16px 20px',
          background: '#EFF6FF',
          border: '1px solid #DBEAFE',
          borderRadius: 'var(--radius-md)',
          color: '#1E40AF',
        }}>
          <Info size={20} style={{ flexShrink: 0, marginTop: '2px', color: '#2563EB' }} />
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: 700, marginBottom: '2px' }}>
              The system will generate a unique ID automatically and you will see it on In Out register of your email ID.
            </div>
            <div style={{ fontSize: '12px', color: '#3B82F6' }}>
              सिस्टीम आपोआप एक युनिक आयडी तयार करेल आणि तुम्ही इन आउट रजिस्टर वर पाहू शकता.
            </div>
          </div>
        </div>

        {/* Submit Actions Bar */}
        <div className="form-actions-bar">
          <Link href="/dashboard/in-entries" className="btn-cancel-form">
            <ArrowLeft size={15} />
            <span>Cancel & Back to In Entries</span>
          </Link>
          <button type="submit" disabled={submitting} className="btn-submit-form">
            {submitting ? (
              <span>Registering In Entry...</span>
            ) : (
              <>
                <FolderDown size={16} />
                <span>Submit In Entry</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
