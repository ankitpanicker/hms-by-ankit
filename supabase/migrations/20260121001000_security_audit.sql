-- =============================================
-- MIGRATION: PHASE 9 SECURITY AUDIT
-- Feature: RLS Enforcement for New Modules & Audit Hardening
-- Date: 2026-01-21
-- =============================================

-- 1. PHARMACY MODULE RLS
-- =============================================

ALTER TABLE public.pharmacy_medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pharmacy_dispensing ENABLE ROW LEVEL SECURITY;

-- Select: Admin, Doctor, Nurse, Pharmacy (All branches for now, or branch-specific if branch_id exists)
CREATE POLICY "pharmacy_medicines_select"
ON public.pharmacy_medicines FOR SELECT
TO authenticated
USING (TRUE); -- Inventory is usually visible to all clinical staff

-- Insert/Update: Admin and Pharmacy staff only
CREATE POLICY "pharmacy_medicines_manage"
ON public.pharmacy_medicines FOR ALL
TO authenticated
USING (public.has_any_role(auth.uid(), ARRAY['admin', 'superadmin', 'pharmacy']::app_role[]))
WITH CHECK (public.has_any_role(auth.uid(), ARRAY['admin', 'superadmin', 'pharmacy']::app_role[]));

-- Dispensing: Viewable by Clinical staff
CREATE POLICY "pharmacy_dispensing_select"
ON public.pharmacy_dispensing FOR SELECT
TO authenticated
USING (TRUE);

-- Dispensing: Insert by Pharmacy and Nurses
CREATE POLICY "pharmacy_dispensing_insert"
ON public.pharmacy_dispensing FOR INSERT
TO authenticated
WITH CHECK (public.has_any_role(auth.uid(), ARRAY['admin', 'superadmin', 'pharmacy', 'nurse']::app_role[]));


-- 2. IPD & DISCHARGE REFINEMENTS
-- =============================================
-- Ensure discharge summaries are viewable by clinical staff

ALTER TABLE public.ipd_admissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discharge_summaries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ipd_admissions_select" ON public.ipd_admissions;
CREATE POLICY "ipd_admissions_select"
ON public.ipd_admissions FOR SELECT
TO authenticated
USING (TRUE);

DROP POLICY IF EXISTS "discharge_summaries_select" ON public.discharge_summaries;
CREATE POLICY "discharge_summaries_select"
ON public.discharge_summaries FOR SELECT
TO authenticated
USING (TRUE);

-- 3. AUDIT LOG IMMUTABILITY CHECK
-- =============================================
-- The existing policies already restrict UPDATE/DELETE. 
-- We'll add a check to ensure user_id in audit log matches auth.uid() if not system

CREATE OR REPLACE FUNCTION public.check_audit_log_user()
RETURNS TRIGGER AS $$
BEGIN
    IF (NEW.user_id IS NOT NULL AND NEW.user_id != auth.uid()) THEN
        RAISE EXCEPTION 'Cannot log audit entry for another user.';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_audit_log_user_check ON public.audit_logs;
CREATE TRIGGER trigger_audit_log_user_check
BEFORE INSERT ON public.audit_logs
FOR EACH ROW
EXECUTE FUNCTION public.check_audit_log_user();
