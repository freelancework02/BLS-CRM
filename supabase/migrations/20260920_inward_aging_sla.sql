-- ====================================================================
-- BLS LEGAL CRM — INWARD ENTRY AGING SLA AUTOMATION SYSTEM
-- Conditions:
--   Days 1 & 2:  GREEN   (Day 1 & Day 2 - Fresh / In Target)
--   Days 3 & 4:  YELLOW  (Day 3 & Day 4 - Attention / Warning)
--   Days 5 & 6:  ORANGE  (Day 5 & Day 6 - Escalated / Critical)
--   Days 7+ :    RED     (Day 7+ until closed - Severe Alert / Overdue)
--   Closed:      CLOSED  (Outward Dispatched)
-- ====================================================================

-- 1. Add Aging SLA Columns to case_inward_entries
ALTER TABLE case_inward_entries 
ADD COLUMN IF NOT EXISTS is_closed BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS aging_days INT DEFAULT 1,
ADD COLUMN IF NOT EXISTS aging_color VARCHAR(10) DEFAULT 'GREEN',
ADD COLUMN IF NOT EXISTS sla_status VARCHAR(50) DEFAULT 'Day 1 (Green)';

-- 2. Stored Function to calculate aging days and color dynamically
CREATE OR REPLACE FUNCTION fn_calculate_inward_aging(
    p_in_timestamp TIMESTAMPTZ,
    p_is_closed BOOLEAN,
    p_out_timestamp TIMESTAMPTZ DEFAULT NULL
)
RETURNS TABLE(
    out_aging_days INT,
    out_aging_color VARCHAR(10),
    out_sla_status VARCHAR(50)
) AS $$
DECLARE
    v_elapsed_days INT;
BEGIN
    -- If marked closed or has outward timestamp
    IF p_is_closed = TRUE OR p_out_timestamp IS NOT NULL THEN
        RETURN QUERY SELECT 0, 'CLOSED'::VARCHAR(10), 'Closed / Dispatched'::VARCHAR(50);
        RETURN;
    END IF;

    -- If no timestamp available, default to Day 1 Green
    IF p_in_timestamp IS NULL THEN
        RETURN QUERY SELECT 1, 'GREEN'::VARCHAR(10), 'Day 1 (Green)'::VARCHAR(50);
        RETURN;
    END IF;

    -- Calculate 1-indexed elapsed calendar days
    v_elapsed_days := GREATEST(1, FLOOR(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - p_in_timestamp)) / 86400)::INT + 1);

    IF v_elapsed_days <= 2 THEN
        RETURN QUERY SELECT v_elapsed_days, 'GREEN'::VARCHAR(10), ('Day ' || v_elapsed_days || ' (Green)')::VARCHAR(50);
    ELSIF v_elapsed_days <= 4 THEN
        RETURN QUERY SELECT v_elapsed_days, 'YELLOW'::VARCHAR(10), ('Day ' || v_elapsed_days || ' (Yellow)')::VARCHAR(50);
    ELSIF v_elapsed_days <= 6 THEN
        RETURN QUERY SELECT v_elapsed_days, 'ORANGE'::VARCHAR(10), ('Day ' || v_elapsed_days || ' (Orange)')::VARCHAR(50);
    ELSE
        RETURN QUERY SELECT v_elapsed_days, 'RED'::VARCHAR(10), ('Day ' || v_elapsed_days || '+ (Red / Alert)')::VARCHAR(50);
    END IF;
END;
$$ LANGUAGE plpgsql STABLE;


-- 3. Trigger Function on case_inward_entries before insert or update
CREATE OR REPLACE FUNCTION trg_fn_set_inward_aging()
RETURNS TRIGGER AS $$
DECLARE
    v_aging RECORD;
BEGIN
    SELECT out_aging_days, out_aging_color, out_sla_status
    INTO v_aging
    FROM fn_calculate_inward_aging(NEW.in_timestamp, NEW.is_closed, NULL);

    NEW.aging_days  := v_aging.out_aging_days;
    NEW.aging_color := v_aging.out_aging_color;
    NEW.sla_status  := v_aging.out_sla_status;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_set_inward_aging ON case_inward_entries;
CREATE TRIGGER trg_set_inward_aging
BEFORE INSERT OR UPDATE ON case_inward_entries
FOR EACH ROW
EXECUTE FUNCTION trg_fn_set_inward_aging();


-- 4. Trigger on case_outward_entries to automatically close the matching inward case
CREATE OR REPLACE FUNCTION trg_fn_close_inward_on_outward()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE case_inward_entries
    SET is_closed = TRUE,
        aging_color = 'CLOSED',
        sla_status = 'Closed / Dispatched'
    WHERE unique_code = NEW.unique_code;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_close_inward ON case_outward_entries;
CREATE TRIGGER trg_close_inward
AFTER INSERT OR UPDATE ON case_outward_entries
FOR EACH ROW
EXECUTE FUNCTION trg_fn_close_inward_on_outward();


-- 5. Mass Update existing data:
-- A) Close all cases that exist in case_outward_entries
UPDATE case_inward_entries in_rec
SET is_closed = TRUE,
    aging_color = 'CLOSED',
    sla_status = 'Closed / Dispatched'
WHERE EXISTS (
    SELECT 1 FROM case_outward_entries out_rec 
    WHERE out_rec.unique_code = in_rec.unique_code
);

-- B) For all remaining open cases, compute aging and mark older ones as RED
UPDATE case_inward_entries in_rec
SET 
    aging_days = GREATEST(1, FLOOR(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - in_rec.in_timestamp)) / 86400)::INT + 1),
    aging_color = CASE 
        WHEN GREATEST(1, FLOOR(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - in_rec.in_timestamp)) / 86400)::INT + 1) <= 2 THEN 'GREEN'
        WHEN GREATEST(1, FLOOR(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - in_rec.in_timestamp)) / 86400)::INT + 1) <= 4 THEN 'YELLOW'
        WHEN GREATEST(1, FLOOR(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - in_rec.in_timestamp)) / 86400)::INT + 1) <= 6 THEN 'ORANGE'
        ELSE 'RED'
    END,
    sla_status = CASE 
        WHEN GREATEST(1, FLOOR(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - in_rec.in_timestamp)) / 86400)::INT + 1) <= 2 THEN 'Day ' || GREATEST(1, FLOOR(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - in_rec.in_timestamp)) / 86400)::INT + 1) || ' (Green)'
        WHEN GREATEST(1, FLOOR(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - in_rec.in_timestamp)) / 86400)::INT + 1) <= 4 THEN 'Day ' || GREATEST(1, FLOOR(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - in_rec.in_timestamp)) / 86400)::INT + 1) || ' (Yellow)'
        WHEN GREATEST(1, FLOOR(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - in_rec.in_timestamp)) / 86400)::INT + 1) <= 6 THEN 'Day ' || GREATEST(1, FLOOR(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - in_rec.in_timestamp)) / 86400)::INT + 1) || ' (Orange)'
        ELSE 'Day ' || GREATEST(1, FLOOR(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - in_rec.in_timestamp)) / 86400)::INT + 1) || '+ (Red / Alert)'
    END
WHERE is_closed = FALSE;

-- End of migration
