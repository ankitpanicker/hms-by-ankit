-- =============================================
-- MIGRATION: ENTERPRISE DATA MODEL EXTENSION
-- Feature: International & India-Specific Fields (ABHA, Aadhaar, HSN, LOINC, Insurance)
-- Date: 2026-01-21
-- =============================================

-- 1. PATIENT MASTER EXTENSIONS
-- =============================================
ALTER TABLE public.patients 
ADD COLUMN IF NOT EXISTS abha_id TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS aadhaar_masked TEXT, -- Store only last 4 or masked
ADD COLUMN IF NOT EXISTS passport_no TEXT,
ADD COLUMN IF NOT EXISTS nationality TEXT DEFAULT 'Indian',
ADD COLUMN IF NOT EXISTS blood_group TEXT,
ADD COLUMN IF NOT EXISTS emergency_contact JSONB, -- {name, relation, phone}
ADD COLUMN IF NOT EXISTS consent_flags JSONB DEFAULT '{}'::jsonb, -- {general: true, surgery: false, etc}
ADD COLUMN IF NOT EXISTS is_organ_donor BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS insurance_eligible BOOLEAN DEFAULT FALSE;

-- 2. VISITS / OPD / IPD EXTENSIONS
-- =============================================
ALTER TABLE public.opd_admissions 
ADD COLUMN IF NOT EXISTS visit_category TEXT DEFAULT 'Domestic', -- 'Domestic', 'International'
ADD COLUMN IF NOT EXISTS referral_source TEXT,
ADD COLUMN IF NOT EXISTS icd10_code TEXT,
ADD COLUMN IF NOT EXISTS treating_consultant_id UUID REFERENCES public.profiles(id),
ADD COLUMN IF NOT EXISTS clinical_priority TEXT DEFAULT 'Routine'; -- 'Routine', 'Urgent', 'Emergency'

ALTER TABLE public.ipd_admissions 
ADD COLUMN IF NOT EXISTS icd10_code TEXT,
ADD COLUMN IF NOT EXISTS treat_priority TEXT DEFAULT 'Routine',
ADD COLUMN IF NOT EXISTS discharge_summary_metadata JSONB DEFAULT '{}'::jsonb;

-- 3. INFRASTRUCTURE EXTENSIONS (Wards/Beds)
-- =============================================
ALTER TABLE public.wards
ADD COLUMN IF NOT EXISTS nabh_category TEXT, -- NABH Accreditation categories
ADD COLUMN IF NOT EXISTS is_isolation BOOLEAN DEFAULT FALSE;

ALTER TABLE public.beds
ADD COLUMN IF NOT EXISTS bed_class TEXT, -- 'Economy', 'Premium', 'Royal'
ADD COLUMN IF NOT EXISTS infection_status TEXT DEFAULT 'Clean', -- 'Clean', 'Contaminated'
ADD COLUMN IF NOT EXISTS occupancy_timeline JSONB DEFAULT '[]'::jsonb;

-- 4. PHARMACY & INVENTORY EXTENSIONS
-- =============================================
ALTER TABLE public.inventory_items
ADD COLUMN IF NOT EXISTS gst_slab DECIMAL(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS hsn_code TEXT;

ALTER TABLE public.suppliers
ADD COLUMN IF NOT EXISTS drug_license_no TEXT,
ADD COLUMN IF NOT EXISTS gst_no TEXT;

-- 5. LABORATORY EXTENSIONS
-- =============================================
ALTER TABLE public.lab_tests
ADD COLUMN IF NOT EXISTS loinc_code TEXT,
ADD COLUMN IF NOT EXISTS reference_ranges JSONB, -- {male: {min, max}, female: {min, max}}
ADD COLUMN IF NOT EXISTS accreditation_flags JSONB DEFAULT '{"nabl": false}'::jsonb;

-- 6. BILLING & FINANCE EXTENSIONS
-- =============================================
ALTER TABLE public.billing_invoices
ADD COLUMN IF NOT EXISTS hospital_gstin TEXT,
ADD COLUMN IF NOT EXISTS patient_gstin TEXT, -- or Corporate GSTIN
ADD COLUMN IF NOT EXISTS place_of_supply TEXT DEFAULT 'Local',
ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'INR',
ADD COLUMN IF NOT EXISTS exchange_rate DECIMAL(12,4) DEFAULT 1.0,
ADD COLUMN IF NOT EXISTS cgst_amount DECIMAL(12,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS sgst_amount DECIMAL(12,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS igst_amount DECIMAL(12,2) DEFAULT 0;

-- 7. INSURANCE & TPA EXTENSIONS
-- =============================================
CREATE TABLE IF NOT EXISTS public.insurance_claim_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admission_id BIGINT REFERENCES public.ipd_admissions(ipd_id),
    policy_number TEXT,
    payer_name TEXT,
    tpa_name TEXT,
    cashless_approved_amount DECIMAL(12,2),
    pre_auth_status TEXT DEFAULT 'Pending', -- 'Pending', 'Approved', 'Rejected'
    claim_submission_date TIMESTAMPTZ,
    settlement_date TIMESTAMPTZ,
    rejection_reason TEXT,
    logs JSONB DEFAULT '[]'::jsonb,
    branch_id UUID REFERENCES public.branches(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.insurance_claim_history ENABLE ROW LEVEL SECURITY;

-- 8. AUDIT TRIGGER BINDINGS FOR NEW/EXTENDED TABLES
-- =============================================
DROP TRIGGER IF EXISTS audit_insurance_claim_history ON public.insurance_claim_history;
CREATE TRIGGER audit_insurance_claim_history
    AFTER INSERT OR UPDATE OR DELETE ON public.insurance_claim_history
    FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

DROP TRIGGER IF EXISTS audit_inventory_items_changes ON public.inventory_items;
CREATE TRIGGER audit_inventory_items_changes
    AFTER INSERT OR UPDATE OR DELETE ON public.inventory_items
    FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

DROP TRIGGER IF EXISTS audit_suppliers_changes ON public.suppliers;
CREATE TRIGGER audit_suppliers_changes
    AFTER INSERT OR UPDATE OR DELETE ON public.suppliers
    FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();
