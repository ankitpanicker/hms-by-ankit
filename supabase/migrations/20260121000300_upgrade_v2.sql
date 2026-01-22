-- =============================================
-- MIGRATION: HMS UPGRADE V2
-- Features: Numeric IDs, Split OPD/IPD, Assignment History, Discharge Locking
-- Date: 2026-01-21
-- =============================================

-- 1. ADD NUMERIC IDs TO EXISTING TABLES (Profiles, Beds)
-- =============================================

-- Profiles (Doctors/Staff)
CREATE SEQUENCE IF NOT EXISTS public.employee_id_seq START 1;

ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS public_id INTEGER DEFAULT nextval('public.employee_id_seq'),
ADD COLUMN IF NOT EXISTS is_doctor BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS is_staff BOOLEAN DEFAULT FALSE;

CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_public_id ON public.profiles(public_id);

-- Beds
CREATE SEQUENCE IF NOT EXISTS public.bed_int_id_seq START 1;

ALTER TABLE public.beds 
ADD COLUMN IF NOT EXISTS public_id INTEGER DEFAULT nextval('public.bed_int_id_seq');

CREATE UNIQUE INDEX IF NOT EXISTS idx_beds_public_id ON public.beds(public_id);


-- 2. ASSIGNMENT HISTORY (New Module)
-- =============================================
-- 2. ASSIGNMENT HISTORY (New Module)
-- =============================================
CREATE TABLE IF NOT EXISTS public.assignment_history (
    id BIGSERIAL PRIMARY KEY,
    entity_type TEXT NOT NULL, -- 'doctor', 'staff'
    entity_id UUID REFERENCES public.profiles(id) NOT NULL,
    assigned_to_type TEXT NOT NULL, -- 'bed', 'ward', 'patient'
    assigned_to_id UUID NOT NULL, -- Generic reference
    start_time TIMESTAMPTZ DEFAULT NOW(),
    end_time TIMESTAMPTZ,
    duration_days DECIMAL(10,2),
    cost_per_day DECIMAL(12,2),
    total_cost DECIMAL(12,2),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

ALTER TABLE public.assignment_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "assignment_select_admin" ON public.assignment_history FOR SELECT TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['superadmin', 'admin', 'doctor']::app_role[]));


-- 3. OPD ADMISSIONS (Separate Table)
-- =============================================
-- 3. OPD ADMISSIONS (Separate Table)
-- =============================================
CREATE TABLE IF NOT EXISTS public.opd_admissions (
    opd_id BIGSERIAL PRIMARY KEY,
    patient_id UUID REFERENCES public.patients(id) NOT NULL,
    doctor_id UUID REFERENCES public.profiles(id) NOT NULL,
    visit_date TIMESTAMPTZ DEFAULT NOW(),
    visit_type TEXT DEFAULT 'New', -- 'New', 'Follow-up'
    department TEXT,
    chief_complaint TEXT,
    consultation_fee DECIMAL(12,2) DEFAULT 0,
    gst_amount DECIMAL(12,2) DEFAULT 0,
    total_amount DECIMAL(12,2) GENERATED ALWAYS AS (consultation_fee + gst_amount) STORED,
    payment_mode TEXT,
    status TEXT DEFAULT 'Registered', -- 'Registered', 'In Consultation', 'Completed', 'Billed'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.opd_admissions ENABLE ROW LEVEL SECURITY;

-- Triggers
DROP TRIGGER IF EXISTS update_opd_admissions_updated_at ON public.opd_admissions;
CREATE TRIGGER update_opd_admissions_updated_at BEFORE UPDATE ON public.opd_admissions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RLS
CREATE POLICY "opd_select_all" ON public.opd_admissions FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "opd_insert_staff" ON public.opd_admissions FOR INSERT TO authenticated WITH CHECK (public.has_any_role(auth.uid(), ARRAY['reception', 'admin', 'doctor']::app_role[]));
CREATE POLICY "opd_update_staff" ON public.opd_admissions FOR UPDATE TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['reception', 'admin', 'doctor', 'billing']::app_role[]));


-- 4. IPD ADMISSIONS (Separate Table)
-- =============================================
-- 4. IPD ADMISSIONS (Separate Table)
-- =============================================
CREATE TABLE IF NOT EXISTS public.ipd_admissions (
    ipd_id BIGSERIAL PRIMARY KEY,
    patient_id UUID REFERENCES public.patients(id) NOT NULL,
    admission_date TIMESTAMPTZ DEFAULT NOW(),
    discharge_date TIMESTAMPTZ,
    department TEXT,
    attending_doctor_id UUID REFERENCES public.profiles(id) NOT NULL,
    provisional_diagnosis TEXT,
    reason_for_admission TEXT,
    
    -- Bed/Ward Details
    ward_type TEXT,
    bed_id UUID REFERENCES public.beds(id),
    bed_charges_per_day DECIMAL(12,2) DEFAULT 0,
    
    -- Insurance
    insurance_type TEXT DEFAULT 'Self', -- 'Self', 'Ayushman', 'Private'
    insurance_company TEXT,
    policy_number TEXT,
    pre_auth_number TEXT,
    estimated_cost DECIMAL(12,2),
    approval_status TEXT DEFAULT 'Pending',
    
    -- Emergency
    emergency_contact_name TEXT,
    emergency_contact_number TEXT,
    
    status TEXT DEFAULT 'Admitted', -- 'Admitted', 'Under Treatment', 'Discharge Initiated', 'Discharged'
    is_consent_signed BOOLEAN DEFAULT FALSE,
    consent_timestamp TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.ipd_admissions ENABLE ROW LEVEL SECURITY;

-- Triggers
DROP TRIGGER IF EXISTS update_ipd_admissions_updated_at ON public.ipd_admissions;
CREATE TRIGGER update_ipd_admissions_updated_at BEFORE UPDATE ON public.ipd_admissions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RLS
CREATE POLICY "ipd_select_all" ON public.ipd_admissions FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "ipd_insert_staff" ON public.ipd_admissions FOR INSERT TO authenticated WITH CHECK (public.has_any_role(auth.uid(), ARRAY['reception', 'admin', 'doctor', 'nurse']::app_role[]));
CREATE POLICY "ipd_update_staff" ON public.ipd_admissions FOR UPDATE TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['reception', 'admin', 'doctor', 'nurse', 'billing']::app_role[]));


-- 5. DISCHARGE MANAGMENT
-- =============================================
-- 5. DISCHARGE MANAGMENT
-- =============================================
CREATE TABLE IF NOT EXISTS public.discharge_summaries (
    id BIGSERIAL PRIMARY KEY,
    admission_id BIGINT REFERENCES public.ipd_admissions(ipd_id) NOT NULL,
    patient_id UUID REFERENCES public.patients(id) NOT NULL,
    
    diagnosis_final TEXT,
    procedures_performed TEXT,
    hospital_course TEXT,
    discharge_medications JSONB, -- List of medicines
    follow_up_instructions TEXT,
    
    -- Clearances
    is_doctor_approved BOOLEAN DEFAULT FALSE,
    doctor_approved_by UUID REFERENCES public.profiles(id),
    
    is_nurse_cleared BOOLEAN DEFAULT FALSE,
    is_pharmacy_cleared BOOLEAN DEFAULT FALSE,
    is_billing_cleared BOOLEAN DEFAULT FALSE,
    
    discharge_status TEXT DEFAULT 'Draft', -- 'Draft', 'Reviewed', 'Finalized', 'LOCKED'
    locked_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.discharge_summaries ENABLE ROW LEVEL SECURITY;

-- Triggers
DROP TRIGGER IF EXISTS update_discharge_summaries_updated_at ON public.discharge_summaries;
CREATE TRIGGER update_discharge_summaries_updated_at BEFORE UPDATE ON public.discharge_summaries FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RLS
CREATE POLICY "discharge_select_all" ON public.discharge_summaries FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "discharge_modify_clinical" ON public.discharge_summaries FOR ALL TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['doctor', 'admin']::app_role[]));
