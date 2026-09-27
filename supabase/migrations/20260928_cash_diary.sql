-- Migration: 20260928_cash_diary.sql
-- Module: Daily Cash Book / Daily Cash Diary (Proposal Accounts & Expense Tracker Milestone)

CREATE TABLE IF NOT EXISTS public.cash_diary_entries (
    id VARCHAR(64) PRIMARY KEY,
    voucher_no VARCHAR(32) UNIQUE NOT NULL,
    entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
    entry_time TIME WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIME,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
    given_to_name VARCHAR(150) NOT NULL,
    given_to_team VARCHAR(100) NOT NULL,
    given_to_role VARCHAR(100),
    expense_category VARCHAR(150) NOT NULL,
    payment_mode VARCHAR(50) NOT NULL DEFAULT 'Cash',
    linked_case_code VARCHAR(100),
    given_by_name VARCHAR(150) NOT NULL,
    remarks TEXT NOT NULL,
    receipt_voucher_ref VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by_id VARCHAR(64)
);

CREATE INDEX IF NOT EXISTS idx_cash_diary_date ON public.cash_diary_entries(entry_date);
CREATE INDEX IF NOT EXISTS idx_cash_diary_team ON public.cash_diary_entries(given_to_team);
CREATE INDEX IF NOT EXISTS idx_cash_diary_voucher ON public.cash_diary_entries(voucher_no);
CREATE INDEX IF NOT EXISTS idx_cash_diary_category ON public.cash_diary_entries(expense_category);
