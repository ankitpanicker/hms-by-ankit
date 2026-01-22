-- =============================================
-- MIGRATION: DASHBOARD ENHANCEMENTS
-- Date: 2026-01-21
-- Purpose: Add columns and tables for hospital-grade dashboards
-- =============================================

-- 1. Enhance beds table
ALTER TABLE public.beds
ADD COLUMN IF NOT EXISTS ward_name TEXT,
ADD COLUMN IF NOT EXISTS ward_type TEXT; -- General, ICU, Emergency, Private

-- Update existing beds with default ward names based on bed_type
UPDATE public.beds
SET ward_name = CASE
    WHEN bed_type = 'ICU' THEN 'ICU Ward'
    WHEN bed_type = 'General' THEN 'General Ward'
    WHEN bed_type = 'Private' THEN 'Private Ward'
    WHEN bed_type = 'Emergency' THEN 'Emergency Ward'
    ELSE 'General Ward'
END
WHERE ward_name IS NULL;

-- 2. Enhance lab_results table
ALTER TABLE public.lab_results
ADD COLUMN IF NOT EXISTS normal_range TEXT,
ADD COLUMN IF NOT EXISTS is_abnormal BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS is_critical BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS doctor_id UUID REFERENCES public.profiles(id);

-- 3. Enhance opd_admissions table
ALTER TABLE public.opd_admissions
ADD COLUMN IF NOT EXISTS token_number TEXT,
ADD COLUMN IF NOT EXISTS chief_complaint TEXT,
ADD COLUMN IF NOT EXISTS is_follow_up BOOLEAN DEFAULT FALSE;

-- Generate token numbers for existing OPD admissions
UPDATE public.opd_admissions
SET token_number = 'T' || LPAD(ROW_NUMBER() OVER (PARTITION BY visit_date ORDER BY created_at)::TEXT, 3, '0')
WHERE token_number IS NULL;

-- 4. Enhance ipd_admissions table
ALTER TABLE public.ipd_admissions
ADD COLUMN IF NOT EXISTS consent_form_signed BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS discharge_summary_id UUID;

-- 5. Create insurance_claims table
CREATE TABLE IF NOT EXISTS public.insurance_claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES public.branches(id),
    patient_id UUID REFERENCES public.patients(id),
    admission_type TEXT CHECK (admission_type IN ('opd', 'ipd')),
    admission_id UUID,
    claim_number TEXT UNIQUE NOT NULL,
    insurance_company TEXT NOT NULL,
    policy_number TEXT,
    claim_amount DECIMAL(12,2) CHECK (claim_amount >= 0),
    approved_amount DECIMAL(12,2) CHECK (approved_amount >= 0),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'settled')),
    submitted_at TIMESTAMPTZ DEFAULT NOW(),
    approved_at TIMESTAMPTZ,
    settled_at TIMESTAMPTZ,
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- 6. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_insurance_claims_status ON public.insurance_claims(status, branch_id);
CREATE INDEX IF NOT EXISTS idx_insurance_claims_patient ON public.insurance_claims(patient_id);
CREATE INDEX IF NOT EXISTS idx_lab_results_abnormal ON public.lab_results(is_abnormal, is_critical) WHERE is_abnormal = TRUE;
CREATE INDEX IF NOT EXISTS idx_opd_token ON public.opd_admissions(token_number, visit_date);
CREATE INDEX IF NOT EXISTS idx_beds_ward ON public.beds(ward_name, status) WHERE is_active = TRUE;

-- 7. Apply RLS policies for insurance_claims
ALTER TABLE public.insurance_claims ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    DROP POLICY IF EXISTS "insurance_claims_select" ON public.insurance_claims;
    CREATE POLICY "insurance_claims_select" ON public.insurance_claims
    FOR SELECT TO authenticated
    USING (
        auth.uid() IS NOT NULL AND (
            public.is_admin(auth.uid()) OR
            branch_id = public.get_user_branch_id(auth.uid())
        )
    );
    
    DROP POLICY IF EXISTS "insurance_claims_insert" ON public.insurance_claims;
    CREATE POLICY "insurance_claims_insert" ON public.insurance_claims
    FOR INSERT TO authenticated
    WITH CHECK (
        auth.uid() IS NOT NULL AND
        public.has_any_role(auth.uid(), ARRAY['billing', 'accounts', 'admin']::app_role[]) AND
        branch_id = public.get_user_branch_id(auth.uid())
    );
    
    DROP POLICY IF EXISTS "insurance_claims_update" ON public.insurance_claims;
    CREATE POLICY "insurance_claims_update" ON public.insurance_claims
    FOR UPDATE TO authenticated
    USING (
        auth.uid() IS NOT NULL AND
        public.has_any_role(auth.uid(), ARRAY['billing', 'accounts', 'admin']::app_role[]) AND
        branch_id = public.get_user_branch_id(auth.uid())
    );
END $$;

-- 8. Apply audit triggers
DO $$
BEGIN
    DROP TRIGGER IF EXISTS audit_insurance_claims_changes ON public.insurance_claims;
    CREATE TRIGGER audit_insurance_claims_changes
    AFTER INSERT OR UPDATE OR DELETE ON public.insurance_claims
    FOR EACH ROW
    EXECUTE FUNCTION public.log_audit_event();
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'Failed to create audit trigger for insurance_claims: %', SQLERRM;
END $$;

-- 9. Add helpful comments
COMMENT ON TABLE public.insurance_claims IS 'Insurance claims tracking for OPD and IPD admissions';
COMMENT ON COLUMN public.beds.ward_name IS 'Name of the ward (e.g., General Ward A, ICU-1)';
COMMENT ON COLUMN public.lab_results.is_abnormal IS 'Flag indicating result is outside normal range';
COMMENT ON COLUMN public.lab_results.is_critical IS 'Flag indicating critical value requiring immediate attention';
COMMENT ON COLUMN public.opd_admissions.token_number IS 'Queue token number for OPD management';
