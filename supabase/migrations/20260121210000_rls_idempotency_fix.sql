-- =============================================
-- MIGRATION: RLS POLICY IDEMPOTENCY FIX
-- Date: 2026-01-21
-- Purpose: Make all RLS policies idempotent
-- =============================================

-- =============================================
-- PATIENTS POLICIES (Idempotent)
-- =============================================

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "patients_select_own_branch" ON public.patients;
    CREATE POLICY "patients_select_own_branch" ON public.patients
    FOR SELECT TO authenticated
    USING (
        deleted_at IS NULL AND (
            public.is_admin(auth.uid()) OR
            registration_branch_id = public.get_user_branch_id(auth.uid())
        )
    );
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'patients_select_own_branch policy creation failed: %', SQLERRM;
END $$;

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "patients_insert_staff" ON public.patients;
    CREATE POLICY "patients_insert_staff" ON public.patients
    FOR INSERT TO authenticated
    WITH CHECK (
        public.has_any_role(auth.uid(), ARRAY['reception', 'admin', 'doctor']::app_role[])
        AND registration_branch_id = public.get_user_branch_id(auth.uid())
    );
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'patients_insert_staff policy creation failed: %', SQLERRM;
END $$;

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "patients_update_staff" ON public.patients;
    CREATE POLICY "patients_update_staff" ON public.patients
    FOR UPDATE TO authenticated
    USING (
        public.has_any_role(auth.uid(), ARRAY['reception', 'admin', 'doctor']::app_role[])
        AND registration_branch_id = public.get_user_branch_id(auth.uid())
    );
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'patients_update_staff policy creation failed: %', SQLERRM;
END $$;

-- =============================================
-- APPOINTMENTS POLICIES (Idempotent)
-- =============================================

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "appointments_select_branch" ON public.appointments;
    CREATE POLICY "appointments_select_branch" ON public.appointments
    FOR SELECT TO authenticated
    USING (
        public.is_admin(auth.uid()) OR
        branch_id = public.get_user_branch_id(auth.uid())
    );
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'appointments_select_branch policy creation failed: %', SQLERRM;
END $$;

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "appointments_insert_staff" ON public.appointments;
    CREATE POLICY "appointments_insert_staff" ON public.appointments
    FOR INSERT TO authenticated
    WITH CHECK (
        public.has_any_role(auth.uid(), ARRAY['reception', 'admin', 'doctor']::app_role[])
        AND branch_id = public.get_user_branch_id(auth.uid())
    );
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'appointments_insert_staff policy creation failed: %', SQLERRM;
END $$;

-- =============================================
-- INVOICES POLICIES (Idempotent)
-- =============================================

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "invoices_select_branch" ON public.invoices;
    CREATE POLICY "invoices_select_branch" ON public.invoices
    FOR SELECT TO authenticated
    USING (
        public.is_admin(auth.uid()) OR
        branch_id = public.get_user_branch_id(auth.uid())
    );
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'invoices_select_branch policy creation failed: %', SQLERRM;
END $$;

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "invoices_insert_billing" ON public.invoices;
    CREATE POLICY "invoices_insert_billing" ON public.invoices
    FOR INSERT TO authenticated
    WITH CHECK (
        public.has_any_role(auth.uid(), ARRAY['billing', 'accounts', 'admin']::app_role[])
        AND branch_id = public.get_user_branch_id(auth.uid())
    );
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'invoices_insert_billing policy creation failed: %', SQLERRM;
END $$;

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "invoices_update_billing" ON public.invoices;
    CREATE POLICY "invoices_update_billing" ON public.invoices
    FOR UPDATE TO authenticated
    USING (
        public.has_any_role(auth.uid(), ARRAY['billing', 'accounts', 'admin']::app_role[])
        AND branch_id = public.get_user_branch_id(auth.uid())
    );
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'invoices_update_billing policy creation failed: %', SQLERRM;
END $$;
