-- =============================================
-- ENUM & TYPE REPAIR (IDEMPOTENT)
-- =============================================

DO $$ 
BEGIN
    -- 1. app_role
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
        CREATE TYPE public.app_role AS ENUM ('superadmin', 'admin', 'doctor', 'nurse', 'reception', 'billing', 'lab', 'pharmacy', 'accounts');
    ELSE
        -- Add missing values individually
        ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'superadmin';
        ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'billing';
        ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'accounts';
    END IF;

    -- 2. visit_type
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'visit_type') THEN
        CREATE TYPE public.visit_type AS ENUM ('opd', 'ipd');
    END IF;

    -- 3. gender_type
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'gender_type') THEN
        CREATE TYPE public.gender_type AS ENUM ('male', 'female', 'other');
    END IF;

    -- 4. appointment_status
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'appointment_status') THEN
        CREATE TYPE public.appointment_status AS ENUM ('scheduled', 'checked_in', 'in_progress', 'completed', 'cancelled', 'no_show');
    END IF;

    -- 5. lab_status
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'lab_status') THEN
        CREATE TYPE public.lab_status AS ENUM ('requested', 'sample_collected', 'processing', 'completed', 'cancelled');
    END IF;

    -- 6. invoice_status
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'invoice_status') THEN
        CREATE TYPE public.invoice_status AS ENUM ('draft', 'pending', 'partially_paid', 'paid', 'cancelled', 'refunded');
    END IF;

    -- 7. payment_method
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payment_method') THEN
        CREATE TYPE public.payment_method AS ENUM ('cash', 'card', 'upi', 'insurance', 'bank_transfer', 'other');
    END IF;

    -- 8. audit_action
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'audit_action') THEN
        CREATE TYPE public.audit_action AS ENUM ('create', 'update', 'delete', 'view', 'login', 'logout');
    END IF;
END $$;
