// Deprecated: Court drafts module removed from CRM per requirements

export interface CourtMatterEntry {
  unique_code: string
  in_timestamp: string
  bank_name: string
  branch: string
  borrower_client_name: string
  type_of_work: string
  type_of_draft: string
  file_number: string
  matter?: string
  court_matter_details?: string
  case_number?: string
  alloted_to: string
  draft_made_by: string
  draft_checked_by: string
  quotation: number
  stamp_duty_reg_fees: number
  dhc_charges: number
  advance_amount_paid: number
  advance_payment_type?: string
  payee_bank_name?: string
  report_collector_name?: string
  report_collector_contact?: string
}

export const DUMMY_COURT_DRAFTS: CourtMatterEntry[] = []

export function getCourtDraftEntries() {
  return {
    records: [],
    totalCount: 0,
    totalPages: 1,
    currentPage: 1,
  }
}
