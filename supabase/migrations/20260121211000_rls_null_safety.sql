-- =============================================
-- MIGRATION: RLS NULL SAFETY
-- Date: 2026-01-21
-- Purpose: Add NULL checks to all auth.uid() calls
-- =============================================

-- =============================================
-- PROFILES POLICIES (NULL-Safe)
-- =============================================

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "profiles_select_own_branch" ON public.profiles;
    CREATE POLICY "profiles_select_own_branch" ON public.profiles
    FOR SELECT TO authenticated
    USING (
        auth.uid() IS NOT NULL AND (
            id = auth.uid()
            OR public.has_role(auth.uid(), 'superadmin')
            OR (
                public.has_any_role(auth.uid(), ARRAY['admin', 'reception', 'doctor', 'nurse', 'lab', 'pharmacy', 'accounts']::app_role[])
                AND (branch_id = public.get_user_branch_id(auth.uid()) OR branch_id IS NULL)
            )
        )
    );
END $$;

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
    CREATE POLICY "profiles_update_own" ON public.profiles
    FOR UPDATE TO authenticated
    USING (auth.uid() IS NOT NULL AND id = auth.uid())
    WITH CHECK (auth.uid() IS NOT NULL AND id = auth.uid());
END $$;

-- =============================================
-- USER_ROLES POLICIES (NULL-Safe)
-- =============================================

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "user_roles_select_own" ON public.user_roles;
    CREATE POLICY "user_roles_select_own" ON public.user_roles
    FOR SELECT TO authenticated
    USING (auth.uid() IS NOT NULL AND user_id = auth.uid());
END $$;

-- =============================================
-- PATIENTS POLICIES (NULL-Safe)
-- =============================================

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "patients_select_own_branch" ON public.patients;
    CREATE POLICY "patients_select_own_branch" ON public.patients
    FOR SELECT TO authenticated
    USING (
        auth.uid() IS NOT NULL AND
        deleted_at IS NULL AND (
            public.is_admin(auth.uid()) OR
            registration_branch_id = public.get_user_branch_id(auth.uid())
        )
    );
END $$;

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "patients_insert_staff" ON public.patients;
    CREATE POLICY "patients_insert_staff" ON public.patients
    FOR INSERT TO authenticated
    WITH CHECK (
        auth.uid() IS NOT NULL AND
        public.has_any_role(auth.uid(), ARRAY['reception', 'admin', 'doctor']::app_role[])
        AND registration_branch_id = public.get_user_branch_id(auth.uid())
    );
END $$;

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "patients_update_staff" ON public.patients;
    CREATE POLICY "patients_update_staff" ON public.patients
    FOR UPDATE TO authenticated
    USING (
        auth.uid() IS NOT NULL AND
        public.has_any_role(auth.uid(), ARRAY['reception', 'admin', 'doctor']::app_role[])
        AND registration_branch_id = public.get_user_branch_id(auth.uid())
    );
END $$;

-- =============================================
-- APPOINTMENTS POLICIES (NULL-Safe)
-- =============================================

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "appointments_select_branch" ON public.appointments;
    CREATE POLICY "appointments_select_branch" ON public.appointments
    FOR SELECT TO authenticated
    USING (
        auth.uid() IS NOT NULL AND (
            public.is_admin(auth.uid()) OR
            branch_id = public.get_user_branch_id(auth.uid())
        )
    );
END $$;

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "appointments_insert_staff" ON public.appointments;
    CREATE POLICY "appointments_insert_staff" ON public.appointments
    FOR INSERT TO authenticated
    WITH CHECK (
        auth.uid() IS NOT NULL AND
        public.has_any_role(auth.uid(), ARRAY['reception', 'admin', 'doctor']::app_role[])
        AND branch_id = public.get_user_branch_id(auth.uid())
    );
END $$;

-- =============================================
-- INVOICES POLICIES (NULL-Safe)
-- =============================================

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "invoices_select_branch" ON public.invoices;
    CREATE POLICY "invoices_select_branch" ON public.invoices
    FOR SELECT TO authenticated
    USING (
        auth.uid() IS NOT NULL AND (
            public.is_admin(auth.uid()) OR
            branch_id = public.get_user_branch_id(auth.uid())
        )
    );
END $$;

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "invoices_insert_billing" ON public.invoices;
    CREATE POLICY "invoices_insert_billing" ON public.invoices
    FOR INSERT TO authenticated
    WITH CHECK (
        auth.uid() IS NOT NULL AND
        public.has_any_role(auth.uid(), ARRAY['billing', 'accounts', 'admin']::app_role[])
        AND branch_id = public.get_user_branch_id(auth.uid())
    );
END $$;

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "invoices_update_billing" ON public.invoices;
    CREATE POLICY "invoices_update_billing" ON public.invoices
    FOR UPDATE TO authenticated
    USING (
        auth.uid() IS NOT NULL AND
        public.has_any_role(auth.uid(), ARRAY['billing', 'accounts', 'admin']::app_role[])
        AND branch_id = public.get_user_branch_id(auth.uid())
    );
END $$;
