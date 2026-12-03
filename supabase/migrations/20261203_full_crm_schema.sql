-- ==============================================================================
-- BLS-CRM Full Production Schema Migration
-- Tables: crm_employees, crm_banks, crm_departments, case_inward_entries,
--         case_outward_entries, crm_possession_cases, crm_cash_diary, crm_tasks
-- ==============================================================================

-- 1. Employees & User Accounts
CREATE TABLE IF NOT EXISTS public.crm_employees (
  id TEXT PRIMARY KEY,
  emp_code TEXT NOT NULL,
  full_name TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  mobile TEXT DEFAULT '',
  password TEXT NOT NULL,
  primary_role TEXT NOT NULL DEFAULT 'ADVOCATE',
  workspace TEXT NOT NULL DEFAULT 'ADVOCATE',
  team_name TEXT DEFAULT 'Defenders',
  team_code TEXT DEFAULT 'DEF',
  role_in_team TEXT DEFAULT 'ADVOCATE',
  allowed_menus JSONB NOT NULL DEFAULT '[]'::jsonb,
  allowed_companies JSONB NOT NULL DEFAULT '["BLS_LLP","BLS_ENFORCEMENT"]'::jsonb,
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
  designation TEXT DEFAULT '',
  date_of_joining TEXT DEFAULT '',
  date_of_birth TEXT DEFAULT '',
  address TEXT DEFAULT '',
  pan_number TEXT DEFAULT '',
  personal_email TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  avatar_color TEXT DEFAULT '#2563EB',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Banks Master
CREATE TABLE IF NOT EXISTS public.crm_banks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  short_code TEXT NOT NULL,
  category TEXT DEFAULT 'Financial Institution',
  nodal_officer TEXT DEFAULT '',
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  base_fee NUMERIC DEFAULT 1200,
  target_tat_hours INTEGER DEFAULT 48,
  address TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  case_count INTEGER DEFAULT 0,
  total_billed NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Departments / Operational Teams
CREATE TABLE IF NOT EXISTS public.crm_departments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  head_name TEXT DEFAULT '',
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  category TEXT DEFAULT '',
  scope_description TEXT DEFAULT '',
  color TEXT DEFAULT 'blue',
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  case_count INTEGER DEFAULT 0,
  member_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Case Inward Entries
CREATE TABLE IF NOT EXISTS public.case_inward_entries (
  unique_code TEXT PRIMARY KEY,
  in_timestamp TEXT,
  entry_maker_email TEXT,
  entry_maker_name TEXT,
  team_name TEXT,
  bank_name TEXT,
  branch TEXT,
  source_of_report TEXT,
  contact_number TEXT,
  borrower_applicant TEXT,
  file_type TEXT,
  case_type TEXT,
  years_of_search TEXT,
  property_details TEXT,
  alloted_to TEXT,
  bill_amount NUMERIC DEFAULT 0,
  advance_payment_details TEXT DEFAULT 'No',
  advance_payment_type TEXT,
  advance_amount_paid NUMERIC DEFAULT 0,
  payee_bank_name TEXT,
  cheque_number TEXT,
  is_closed BOOLEAN DEFAULT FALSE,
  aging_days INTEGER DEFAULT 1,
  aging_color TEXT DEFAULT 'GREEN',
  sla_status TEXT DEFAULT 'Day 1 (Green)'
);

CREATE INDEX IF NOT EXISTS idx_inward_team ON public.case_inward_entries(team_name);
CREATE INDEX IF NOT EXISTS idx_inward_timestamp ON public.case_inward_entries(in_timestamp DESC);

-- 5. Case Outward Entries
CREATE TABLE IF NOT EXISTS public.case_outward_entries (
  unique_code TEXT PRIMARY KEY,
  out_timestamp TEXT,
  team_name TEXT,
  report_collector_name TEXT,
  report_collector_contact TEXT,
  report_made_by TEXT,
  report_checked_by TEXT,
  billing TEXT DEFAULT 'Yes',
  status TEXT DEFAULT 'Out',
  final_payment_mode TEXT DEFAULT 'Credit',
  bank_account_final_payment TEXT,
  final_payment_amount NUMERIC DEFAULT 0,
  remark TEXT,
  no_of_years_of_search TEXT,
  out_entry_maker_email TEXT,
  out_entry_maker_name TEXT
);

CREATE INDEX IF NOT EXISTS idx_outward_team ON public.case_outward_entries(team_name);
CREATE INDEX IF NOT EXISTS idx_outward_timestamp ON public.case_outward_entries(out_timestamp DESC);

-- 6. SARFAESI Section 14 Possession Cases
CREATE TABLE IF NOT EXISTS public.crm_possession_cases (
  id TEXT PRIMARY KEY,
  unique_code TEXT NOT NULL,
  status_bucket TEXT DEFAULT 'ACTIVE',
  bank_name TEXT NOT NULL,
  branch TEXT DEFAULT '',
  borrower_name TEXT NOT NULL,
  property_details TEXT DEFAULT '',
  loan_amount TEXT DEFAULT '',
  outstanding_amount TEXT DEFAULT '',
  loan_amount_num NUMERIC DEFAULT 0,
  outstanding_num NUMERIC DEFAULT 0,
  petition_filed BOOLEAN DEFAULT TRUE,
  date_of_filing TEXT DEFAULT '',
  case_number TEXT DEFAULT '',
  court_order BOOLEAN DEFAULT FALSE,
  court_order_date TEXT DEFAULT '',
  partial_bill TEXT DEFAULT '',
  partial_bill_paid_date TEXT DEFAULT '',
  is_settled_after_order BOOLEAN DEFAULT FALSE,
  date_of_settlement TEXT DEFAULT '',
  commissioner_fees_paid BOOLEAN DEFAULT FALSE,
  commissioner_fees_date TEXT DEFAULT '',
  commissioner_fees_amount NUMERIC DEFAULT 0,
  court_fees_paid_by TEXT DEFAULT '',
  pursis_for_writ BOOLEAN DEFAULT FALSE,
  pursis_for_writ_date TEXT DEFAULT '',
  writ_received BOOLEAN DEFAULT FALSE,
  writ_received_date TEXT DEFAULT '',
  notice_to_borrower BOOLEAN DEFAULT FALSE,
  notice_to_borrower_date TEXT DEFAULT '',
  police_bhatta_paid BOOLEAN DEFAULT FALSE,
  police_bhatta_amount NUMERIC DEFAULT 0,
  police_bhatta_date TEXT DEFAULT '',
  possession_date TEXT DEFAULT '',
  final_bill TEXT DEFAULT '',
  final_bill_number TEXT DEFAULT '',
  final_bill_status TEXT DEFAULT '',
  final_bill_paid_date TEXT DEFAULT '',
  panchnama_report BOOLEAN DEFAULT FALSE,
  panchnama_report_date TEXT DEFAULT '',
  is_case_settled BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Daily Cash Diary Vouchers
CREATE TABLE IF NOT EXISTS public.crm_cash_diary (
  id TEXT PRIMARY KEY,
  voucher_no TEXT NOT NULL,
  entry_date TEXT NOT NULL,
  entry_time TEXT DEFAULT '',
  amount NUMERIC NOT NULL,
  given_to_name TEXT NOT NULL,
  given_to_team TEXT NOT NULL,
  given_to_role TEXT DEFAULT 'Staff',
  expense_category TEXT NOT NULL,
  payment_mode TEXT DEFAULT 'Cash',
  linked_case_code TEXT,
  given_by_name TEXT NOT NULL,
  remarks TEXT DEFAULT '',
  receipt_voucher_ref TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Task Management & Allocation System
CREATE TABLE IF NOT EXISTS public.crm_tasks (
  id TEXT PRIMARY KEY,
  task_code TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'MEDIUM',
  status TEXT NOT NULL DEFAULT 'PENDING',
  due_date TEXT DEFAULT '',
  linked_case_code TEXT DEFAULT '',
  created_by_id TEXT NOT NULL,
  created_by_name TEXT NOT NULL,
  assignee_id TEXT NOT NULL,
  assignee_name TEXT NOT NULL,
  assignee_team TEXT DEFAULT '',
  watcher_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  watchers JSONB NOT NULL DEFAULT '[]'::jsonb,
  responses JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_assignee ON public.crm_tasks(assignee_id);
CREATE INDEX IF NOT EXISTS idx_tasks_updated ON public.crm_tasks(updated_at DESC);

-- Enable Row Level Security (Service Role key on server bypasses RLS; public anon key is restricted)
ALTER TABLE public.crm_employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_banks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_inward_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_outward_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_possession_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_cash_diary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_tasks ENABLE ROW LEVEL SECURITY;
