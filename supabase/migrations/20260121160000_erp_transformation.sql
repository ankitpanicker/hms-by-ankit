-- =============================================
-- MIGRATION: ERP TRANSFORMATION (FINANCE, HR, PROCUREMENT)
-- Date: 2026-01-21
-- =============================================

-- =============================================
-- 1. MASTER DATA MANAGEMENT
-- =============================================

CREATE TABLE IF NOT EXISTS public.companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    registration_number TEXT,
    tax_id TEXT,
    address JSONB,
    contact_details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.cost_centers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES public.branches(id),
    name TEXT NOT NULL,
    code TEXT UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- 2. FINANCE & ACCOUNTING
-- =============================================

CREATE TABLE IF NOT EXISTS public.chart_of_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES public.branches(id),
    account_name TEXT NOT NULL,
    account_code TEXT NOT NULL,
    account_type TEXT NOT NULL,
    parent_account_id UUID REFERENCES public.chart_of_accounts(id),
    is_group BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(branch_id, account_code)
);

CREATE TABLE IF NOT EXISTS public.general_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES public.branches(id),
    account_id UUID REFERENCES public.chart_of_accounts(id) NOT NULL,
    transaction_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    voucher_type TEXT,
    voucher_no TEXT,
    debit DECIMAL(12,2) DEFAULT 0 CHECK (debit >= 0),
    credit DECIMAL(12,2) DEFAULT 0 CHECK (credit >= 0),
    reference_id UUID,
    narration TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (debit = 0 OR credit = 0)
);

-- =============================================
-- 3. HR & WORKFORCE
-- =============================================

CREATE TABLE IF NOT EXISTS public.staff_shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES public.branches(id),
    shift_name TEXT NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.duty_rosters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES public.branches(id),
    staff_id UUID REFERENCES public.profiles(id) NOT NULL,
    shift_id UUID REFERENCES public.staff_shifts(id) NOT NULL,
    duty_date DATE NOT NULL,
    department TEXT,
    status TEXT DEFAULT 'scheduled',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(staff_id, duty_date)
);

CREATE TABLE IF NOT EXISTS public.staff_credentials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    staff_id UUID REFERENCES public.profiles(id) NOT NULL,
    license_type TEXT NOT NULL,
    license_number TEXT NOT NULL,
    expiry_date DATE,
    verification_status TEXT DEFAULT 'pending',
    documents JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(staff_id, license_type, license_number)
);

-- =============================================
-- 4. PROCUREMENT & INVENTORY
-- =============================================

CREATE TABLE IF NOT EXISTS public.purchase_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES public.branches(id),
    supplier_id UUID REFERENCES public.suppliers(id) NOT NULL,
    po_number TEXT UNIQUE NOT NULL,
    po_date DATE DEFAULT CURRENT_DATE,
    status TEXT DEFAULT 'draft',
    total_amount DECIMAL(12,2) CHECK (total_amount >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

CREATE TABLE IF NOT EXISTS public.grn (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES public.branches(id),
    po_id UUID REFERENCES public.purchase_orders(id),
    grn_number TEXT UNIQUE NOT NULL,
    received_date DATE DEFAULT CURRENT_DATE,
    invoice_number TEXT,
    invoice_date DATE,
    total_amount DECIMAL(12,2) CHECK (total_amount >= 0),
    tax_amount DECIMAL(12,2) CHECK (tax_amount >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- 5. APPLY AUDIT TRIGGERS (IDEMPOTENT & SAFE)
-- =============================================

DO $$
DECLARE
  t text;
  erp_tables text[] := ARRAY[
    'companies', 'cost_centers', 'chart_of_accounts', 'general_ledger',
    'staff_shifts', 'duty_rosters', 'staff_credentials',
    'purchase_orders', 'grn'
  ];
BEGIN
  FOREACH t IN ARRAY erp_tables LOOP
    BEGIN
      EXECUTE format(
        'DROP TRIGGER IF EXISTS audit_%I_changes ON public.%I',
        t, t
      );

      EXECUTE format(
        'CREATE TRIGGER audit_%I_changes
         AFTER INSERT OR UPDATE OR DELETE ON public.%I
         FOR EACH ROW
         EXECUTE FUNCTION public.log_audit_event()',
        t, t
      );

    EXCEPTION
      WHEN undefined_table THEN
        -- Table not created yet, safe to ignore
        NULL;
    END;
  END LOOP;
END
$$;
