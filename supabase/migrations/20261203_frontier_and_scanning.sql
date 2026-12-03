-- ==============================================================================
-- BLS-CRM: Frontier & Scanning Sections Migration
-- ==============================================================================

-- 1. Frontier Collection & Report Activity Log
CREATE TABLE IF NOT EXISTS public.crm_frontier_entries (
  id TEXT PRIMARY KEY,
  frontier_code TEXT NOT NULL,
  entry_person_name TEXT NOT NULL,
  department TEXT NOT NULL,
  borrower_name TEXT NOT NULL,
  report_work_done TEXT NOT NULL,
  created_by_id TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_frontier_dept ON public.crm_frontier_entries(department);
CREATE INDEX IF NOT EXISTS idx_frontier_created ON public.crm_frontier_entries(created_at DESC);

-- 2. Document Scanning Log
CREATE TABLE IF NOT EXISTS public.crm_scanning_entries (
  id TEXT PRIMARY KEY,
  scan_code TEXT NOT NULL,
  entry_person_name TEXT NOT NULL,
  department TEXT NOT NULL,
  document_name TEXT NOT NULL,
  documents_scanned INTEGER NOT NULL DEFAULT 1,
  created_by_id TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scanning_dept ON public.crm_scanning_entries(department);
CREATE INDEX IF NOT EXISTS idx_scanning_created ON public.crm_scanning_entries(created_at DESC);

ALTER TABLE public.crm_frontier_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_scanning_entries ENABLE ROW LEVEL SECURITY;
