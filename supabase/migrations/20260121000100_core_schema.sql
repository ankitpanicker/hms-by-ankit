-- =============================================
-- HOSPITAL MANAGEMENT SYSTEM - CORE SCHEMA
-- =============================================

-- Role Enum for Application Roles
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
        CREATE TYPE public.app_role AS ENUM (
            'superadmin', 'admin', 'reception', 'doctor', 'nurse', 'lab', 'pharmacy', 'accounts', 'billing'
        );
    END IF;
END $$;

-- Visit Type Enum
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'visit_type') THEN
        CREATE TYPE public.visit_type AS ENUM ('opd', 'ipd');
    END IF;
END $$;

-- Gender Enum
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'gender_type') THEN
        CREATE TYPE public.gender_type AS ENUM ('male', 'female', 'other');
    END IF;
END $$;

-- Appointment Status Enum
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'appointment_status') THEN
        CREATE TYPE public.appointment_status AS ENUM (
            'scheduled', 'checked_in', 'in_progress', 'completed', 'cancelled', 'no_show'
        );
    END IF;
END $$;

-- Lab Request Status Enum
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'lab_status') THEN
        CREATE TYPE public.lab_status AS ENUM (
            'requested', 'sample_collected', 'processing', 'completed', 'cancelled'
        );
    END IF;
END $$;

-- Invoice Status Enum
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'invoice_status') THEN
        CREATE TYPE public.invoice_status AS ENUM (
            'draft', 'pending', 'partially_paid', 'paid', 'cancelled', 'refunded'
        );
    END IF;
END $$;

-- Payment Method Enum
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payment_method') THEN
        CREATE TYPE public.payment_method AS ENUM (
            'cash', 'card', 'upi', 'insurance', 'bank_transfer', 'other'
        );
    END IF;
END $$;

-- Audit Action Type Enum
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'audit_action') THEN
        CREATE TYPE public.audit_action AS ENUM (
            'create', 'update', 'delete', 'view', 'login', 'logout'
        );
    END IF;
END $$;

-- =============================================
-- BRANCHES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  address TEXT,
  city TEXT,
  state TEXT,
  country TEXT DEFAULT 'India',
  phone TEXT,
  email TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_branches_code ON public.branches(code);
CREATE INDEX IF NOT EXISTS idx_branches_active ON public.branches(is_active) WHERE deleted_at IS NULL;

-- =============================================
-- USER PROFILES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  branch_id UUID REFERENCES public.branches(id),
  department TEXT,
  specialization TEXT,
  license_number TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_branch ON public.profiles(branch_id);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- =============================================
-- USER ROLES TABLE (Separate from profiles for security)
-- =============================================
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  branch_id UUID REFERENCES public.branches(id),
  granted_by UUID REFERENCES auth.users(id),
  granted_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, role, branch_id)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_branch ON public.user_roles(branch_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON public.user_roles(role);

-- =============================================
-- PATIENTS TABLE WITH UHID
-- =============================================
CREATE TABLE IF NOT EXISTS public.patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  uhid TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT,
  date_of_birth DATE,
  gender gender_type,
  blood_group TEXT,
  phone TEXT NOT NULL,
  alternate_phone TEXT,
  email TEXT,
  address_line1 TEXT,
  address_line2 TEXT,
  city TEXT,
  state TEXT,
  country TEXT DEFAULT 'India',
  postal_code TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  emergency_contact_relation TEXT,
  allergies TEXT[],
  chronic_conditions TEXT[],
  insurance_provider TEXT,
  insurance_policy_number TEXT,
  photo_url TEXT,
  registration_branch_id UUID REFERENCES public.branches(id) NOT NULL,
  registered_by UUID REFERENCES auth.users(id),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_patients_uhid ON public.patients(uhid);
CREATE INDEX IF NOT EXISTS idx_patients_phone ON public.patients(phone);
CREATE INDEX IF NOT EXISTS idx_patients_name ON public.patients(first_name, last_name);
CREATE INDEX IF NOT EXISTS idx_patients_branch ON public.patients(registration_branch_id);
CREATE INDEX IF NOT EXISTS idx_patients_active ON public.patients(is_active) WHERE deleted_at IS NULL;

-- =============================================
-- VISITS TABLE (OPD/IPD)
-- =============================================
CREATE TABLE IF NOT EXISTS public.visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_number TEXT NOT NULL UNIQUE,
  patient_id UUID REFERENCES public.patients(id) NOT NULL,
  visit_type visit_type NOT NULL DEFAULT 'opd',
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  attending_doctor_id UUID REFERENCES auth.users(id),
  chief_complaint TEXT,
  visit_date TIMESTAMPTZ DEFAULT NOW(),
  discharge_date TIMESTAMPTZ,
  discharge_summary TEXT,
  room_number TEXT,
  bed_number TEXT,
  status TEXT DEFAULT 'active',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_visits_patient ON public.visits(patient_id);
CREATE INDEX IF NOT EXISTS idx_visits_branch ON public.visits(branch_id);
CREATE INDEX IF NOT EXISTS idx_visits_doctor ON public.visits(attending_doctor_id);
CREATE INDEX IF NOT EXISTS idx_visits_date ON public.visits(visit_date);
CREATE INDEX IF NOT EXISTS idx_visits_type ON public.visits(visit_type);

-- =============================================
-- APPOINTMENTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_number TEXT NOT NULL UNIQUE,
  patient_id UUID REFERENCES public.patients(id) NOT NULL,
  doctor_id UUID REFERENCES auth.users(id) NOT NULL,
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  visit_id UUID REFERENCES public.visits(id),
  appointment_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME,
  status appointment_status DEFAULT 'scheduled',
  reason TEXT,
  notes TEXT,
  token_number INTEGER,
  check_in_time TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  cancelled_at TIMESTAMPTZ,
  cancelled_by UUID REFERENCES auth.users(id),
  cancellation_reason TEXT
);

CREATE INDEX IF NOT EXISTS idx_appointments_patient ON public.appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON public.appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_branch ON public.appointments(branch_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON public.appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON public.appointments(status);

-- =============================================
-- CONSULTATIONS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_id UUID REFERENCES public.visits(id) NOT NULL,
  patient_id UUID REFERENCES public.patients(id) NOT NULL,
  doctor_id UUID REFERENCES auth.users(id) NOT NULL,
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  appointment_id UUID REFERENCES public.appointments(id),
  consultation_date TIMESTAMPTZ DEFAULT NOW(),
  chief_complaint TEXT,
  history_of_present_illness TEXT,
  past_medical_history TEXT,
  family_history TEXT,
  social_history TEXT,
  review_of_systems JSONB,
  vital_signs JSONB,
  physical_examination TEXT,
  diagnosis TEXT[],
  icd_codes TEXT[],
  treatment_plan TEXT,
  follow_up_date DATE,
  follow_up_notes TEXT,
  is_finalized BOOLEAN DEFAULT FALSE,
  finalized_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_consultations_visit ON public.consultations(visit_id);
CREATE INDEX IF NOT EXISTS idx_consultations_patient ON public.consultations(patient_id);
CREATE INDEX IF NOT EXISTS idx_consultations_doctor ON public.consultations(doctor_id);
CREATE INDEX IF NOT EXISTS idx_consultations_date ON public.consultations(consultation_date);

-- =============================================
-- PRESCRIPTIONS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.prescriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id UUID REFERENCES public.consultations(id) NOT NULL,
  patient_id UUID REFERENCES public.patients(id) NOT NULL,
  doctor_id UUID REFERENCES auth.users(id) NOT NULL,
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  prescription_date TIMESTAMPTZ DEFAULT NOW(),
  medications JSONB NOT NULL DEFAULT '[]',
  instructions TEXT,
  is_dispensed BOOLEAN DEFAULT FALSE,
  dispensed_at TIMESTAMPTZ,
  dispensed_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_prescriptions_consultation ON public.prescriptions(consultation_id);
CREATE INDEX idx_prescriptions_patient ON public.prescriptions(patient_id);
CREATE INDEX idx_prescriptions_doctor ON public.prescriptions(doctor_id);

-- =============================================
-- LAB REQUESTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.lab_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number TEXT NOT NULL UNIQUE,
  consultation_id UUID REFERENCES public.consultations(id),
  patient_id UUID REFERENCES public.patients(id) NOT NULL,
  ordered_by UUID REFERENCES auth.users(id) NOT NULL,
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  visit_id UUID REFERENCES public.visits(id),
  tests JSONB NOT NULL DEFAULT '[]',
  clinical_notes TEXT,
  priority TEXT DEFAULT 'routine',
  status lab_status DEFAULT 'requested',
  sample_collected_at TIMESTAMPTZ,
  sample_collected_by UUID REFERENCES auth.users(id),
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lab_requests_patient ON public.lab_requests(patient_id);
CREATE INDEX IF NOT EXISTS idx_lab_requests_consultation ON public.lab_requests(consultation_id);
CREATE INDEX IF NOT EXISTS idx_lab_requests_status ON public.lab_requests(status);
CREATE INDEX IF NOT EXISTS idx_lab_requests_branch ON public.lab_requests(branch_id);

-- =============================================
-- LAB RESULTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.lab_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lab_request_id UUID REFERENCES public.lab_requests(id) NOT NULL,
  patient_id UUID REFERENCES public.patients(id) NOT NULL,
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  test_name TEXT NOT NULL,
  test_code TEXT,
  result_value TEXT,
  unit TEXT,
  reference_range TEXT,
  is_abnormal BOOLEAN DEFAULT FALSE,
  remarks TEXT,
  performed_by UUID REFERENCES auth.users(id),
  verified_by UUID REFERENCES auth.users(id),
  performed_at TIMESTAMPTZ,
  verified_at TIMESTAMPTZ,
  report_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lab_results_request ON public.lab_results(lab_request_id);
CREATE INDEX IF NOT EXISTS idx_lab_results_patient ON public.lab_results(patient_id);

-- =============================================
-- INVOICES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number TEXT NOT NULL UNIQUE,
  patient_id UUID REFERENCES public.patients(id) NOT NULL,
  visit_id UUID REFERENCES public.visits(id),
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  invoice_date TIMESTAMPTZ DEFAULT NOW(),
  due_date DATE,
  line_items JSONB NOT NULL DEFAULT '[]',
  subtotal DECIMAL(12,2) DEFAULT 0,
  tax_amount DECIMAL(12,2) DEFAULT 0,
  discount_amount DECIMAL(12,2) DEFAULT 0,
  total_amount DECIMAL(12,2) DEFAULT 0,
  paid_amount DECIMAL(12,2) DEFAULT 0,
  balance_amount DECIMAL(12,2) DEFAULT 0,
  status invoice_status DEFAULT 'draft',
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  cancelled_at TIMESTAMPTZ,
  cancelled_by UUID REFERENCES auth.users(id),
  cancellation_reason TEXT
);

CREATE INDEX IF NOT EXISTS idx_invoices_patient ON public.invoices(patient_id);
CREATE INDEX IF NOT EXISTS idx_invoices_visit ON public.invoices(visit_id);
CREATE INDEX IF NOT EXISTS idx_invoices_branch ON public.invoices(branch_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON public.invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_date ON public.invoices(invoice_date);

-- =============================================
-- PAYMENTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_number TEXT NOT NULL UNIQUE,
  invoice_id UUID REFERENCES public.invoices(id) NOT NULL,
  patient_id UUID REFERENCES public.patients(id) NOT NULL,
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  payment_method payment_method NOT NULL,
  payment_date TIMESTAMPTZ DEFAULT NOW(),
  reference_number TEXT,
  notes TEXT,
  received_by UUID REFERENCES auth.users(id),
  is_refunded BOOLEAN DEFAULT FALSE,
  refunded_at TIMESTAMPTZ,
  refund_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_invoice ON public.payments(invoice_id);
CREATE INDEX IF NOT EXISTS idx_payments_patient ON public.payments(patient_id);
CREATE INDEX IF NOT EXISTS idx_payments_branch ON public.payments(branch_id);
CREATE INDEX IF NOT EXISTS idx_payments_date ON public.payments(payment_date);

-- =============================================
-- AUDIT LOGS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  branch_id UUID REFERENCES public.branches(id),
  action audit_action NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table ON public.audit_logs(table_name);
CREATE INDEX IF NOT EXISTS idx_audit_logs_record ON public.audit_logs(record_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_date ON public.audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs(action);

-- =============================================
-- SEQUENCES FOR NUMBER GENERATION
-- =============================================
CREATE SEQUENCE IF NOT EXISTS public.uhid_seq START 1000;
CREATE SEQUENCE IF NOT EXISTS public.visit_number_seq START 1000;
CREATE SEQUENCE IF NOT EXISTS public.appointment_number_seq START 1000;
CREATE SEQUENCE IF NOT EXISTS public.lab_request_number_seq START 1000;
CREATE SEQUENCE IF NOT EXISTS public.invoice_number_seq START 1000;
CREATE SEQUENCE IF NOT EXISTS public.payment_number_seq START 1000;

-- =============================================
-- FUNCTIONS
-- =============================================

-- Function to generate UHID
CREATE OR REPLACE FUNCTION public.generate_uhid(branch_code TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN 'UHID-' || branch_code || '-' || LPAD(nextval('public.uhid_seq')::TEXT, 6, '0');
END;
$$;

-- Function to generate visit number
CREATE OR REPLACE FUNCTION public.generate_visit_number(branch_code TEXT, vtype visit_type)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN UPPER(vtype::TEXT) || '-' || branch_code || '-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(nextval('public.visit_number_seq')::TEXT, 4, '0');
END;
$$;

-- Function to generate appointment number
CREATE OR REPLACE FUNCTION public.generate_appointment_number(branch_code TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN 'APT-' || branch_code || '-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(nextval('public.appointment_number_seq')::TEXT, 4, '0');
END;
$$;

-- Function to generate lab request number
CREATE OR REPLACE FUNCTION public.generate_lab_request_number(branch_code TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN 'LAB-' || branch_code || '-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(nextval('public.lab_request_number_seq')::TEXT, 4, '0');
END;
$$;

-- Function to generate invoice number
CREATE OR REPLACE FUNCTION public.generate_invoice_number(branch_code TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN 'INV-' || branch_code || '-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(nextval('public.invoice_number_seq')::TEXT, 4, '0');
END;
$$;

-- Function to generate payment number  
CREATE OR REPLACE FUNCTION public.generate_payment_number(branch_code TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN 'PAY-' || branch_code || '-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(nextval('public.payment_number_seq')::TEXT, 4, '0');
END;
$$;

-- Security Definer Function to check user role (prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Function to check if user has any of specified roles
CREATE OR REPLACE FUNCTION public.has_any_role(_user_id UUID, _roles app_role[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = ANY(_roles)
  )
$$;

-- Function to get user's branch_id
CREATE OR REPLACE FUNCTION public.get_user_branch_id(_user_id UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT branch_id FROM public.profiles WHERE id = _user_id
$$;

-- Function to check branch access
CREATE OR REPLACE FUNCTION public.user_can_access_branch(_user_id UUID, _branch_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id 
    AND (role = 'superadmin' OR branch_id = _branch_id OR branch_id IS NULL)
  )
$$;

-- Update timestamp trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- TRIGGERS FOR updated_at
-- =============================================
DROP TRIGGER IF EXISTS update_branches_updated_at ON public.branches;
CREATE TRIGGER update_branches_updated_at BEFORE UPDATE ON public.branches 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_patients_updated_at ON public.patients;
CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON public.patients 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_visits_updated_at ON public.visits;
CREATE TRIGGER update_visits_updated_at BEFORE UPDATE ON public.visits 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_appointments_updated_at ON public.appointments;
CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON public.appointments 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_consultations_updated_at ON public.consultations;
CREATE TRIGGER update_consultations_updated_at BEFORE UPDATE ON public.consultations 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_prescriptions_updated_at ON public.prescriptions;
CREATE TRIGGER update_prescriptions_updated_at BEFORE UPDATE ON public.prescriptions 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_lab_requests_updated_at ON public.lab_requests;
CREATE TRIGGER update_lab_requests_updated_at BEFORE UPDATE ON public.lab_requests 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_lab_results_updated_at ON public.lab_results;
CREATE TRIGGER update_lab_results_updated_at BEFORE UPDATE ON public.lab_results 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_invoices_updated_at ON public.invoices;
CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON public.invoices 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_payments_updated_at ON public.payments;
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON public.payments 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================
-- TRIGGER TO AUTO-GENERATE UHID ON PATIENT INSERT
-- =============================================
CREATE OR REPLACE FUNCTION public.set_patient_uhid()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  branch_code TEXT;
BEGIN
  -- Get branch code
  SELECT code INTO branch_code FROM public.branches WHERE id = NEW.registration_branch_id;
  
  -- Generate UHID if not provided
  IF NEW.uhid IS NULL OR NEW.uhid = '' THEN
    NEW.uhid := public.generate_uhid(COALESCE(branch_code, 'HQ'));
  END IF;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_set_patient_uhid ON public.patients;
CREATE TRIGGER trigger_set_patient_uhid
  BEFORE INSERT ON public.patients
  FOR EACH ROW
  EXECUTE FUNCTION public.set_patient_uhid();

-- =============================================
-- TRIGGER TO PREVENT UHID MODIFICATION
-- =============================================
CREATE OR REPLACE FUNCTION public.prevent_uhid_change()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.uhid IS NOT NULL AND NEW.uhid != OLD.uhid THEN
    RAISE EXCEPTION 'UHID cannot be modified once assigned';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_prevent_uhid_change ON public.patients;
CREATE TRIGGER trigger_prevent_uhid_change
  BEFORE UPDATE ON public.patients
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_uhid_change();

-- =============================================
-- PROFILE AUTO-CREATION TRIGGER
-- =============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', '')
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- ENABLE RLS ON ALL TABLES
-- =============================================
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;