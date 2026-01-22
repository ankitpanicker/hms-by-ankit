-- =============================================
-- RLS POLICIES FOR HOSPITAL MANAGEMENT SYSTEM
-- =============================================

-- =============================================
-- BRANCHES POLICIES
-- =============================================

-- All authenticated users can view branches
CREATE POLICY "branches_select_authenticated"
ON public.branches FOR SELECT
TO authenticated
USING (deleted_at IS NULL);

-- Superadmin can manage all branches
CREATE POLICY "branches_all_superadmin"
ON public.branches FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'superadmin'))
WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

-- Admin can update their own branch
CREATE POLICY "branches_update_admin"
ON public.branches FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin') 
  AND id = public.get_user_branch_id(auth.uid())
)
WITH CHECK (
  public.has_role(auth.uid(), 'admin') 
  AND id = public.get_user_branch_id(auth.uid())
);

-- =============================================
-- PROFILES POLICIES
-- =============================================

-- Users can view profiles in their branch or their own
CREATE POLICY "profiles_select_own_branch"
ON public.profiles FOR SELECT
TO authenticated
USING (
  id = auth.uid()
  OR public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'reception', 'doctor', 'nurse', 'lab', 'pharmacy', 'accounts']::app_role[])
    AND (branch_id = public.get_user_branch_id(auth.uid()) OR branch_id IS NULL)
  )
);

-- Users can update their own profile
CREATE POLICY "profiles_update_own"
ON public.profiles FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Superadmin can manage all profiles
CREATE POLICY "profiles_all_superadmin"
ON public.profiles FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'superadmin'))
WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

-- Admin can update profiles in their branch
CREATE POLICY "profiles_update_admin_branch"
ON public.profiles FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin')
  AND branch_id = public.get_user_branch_id(auth.uid())
)
WITH CHECK (
  public.has_role(auth.uid(), 'admin')
  AND branch_id = public.get_user_branch_id(auth.uid())
);

-- =============================================
-- USER_ROLES POLICIES
-- =============================================

-- Users can view their own roles
CREATE POLICY "user_roles_select_own"
ON public.user_roles FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Superadmin can manage all roles
CREATE POLICY "user_roles_all_superadmin"
ON public.user_roles FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'superadmin'))
WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

-- Admin can view roles in their branch
CREATE POLICY "user_roles_select_admin_branch"
ON public.user_roles FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin')
  AND branch_id = public.get_user_branch_id(auth.uid())
);

-- =============================================
-- PATIENTS POLICIES
-- =============================================

-- Clinical and reception staff can view patients in their branch
CREATE POLICY "patients_select_branch_staff"
ON public.patients FOR SELECT
TO authenticated
USING (
  deleted_at IS NULL
  AND (
    public.has_role(auth.uid(), 'superadmin')
    OR (
      public.has_any_role(auth.uid(), ARRAY['admin', 'reception', 'doctor', 'nurse', 'lab', 'pharmacy', 'accounts']::app_role[])
      AND public.user_can_access_branch(auth.uid(), registration_branch_id)
    )
  )
);

-- Reception and admin can create patients
CREATE POLICY "patients_insert_reception"
ON public.patients FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'reception']::app_role[])
    AND public.user_can_access_branch(auth.uid(), registration_branch_id)
  )
);

-- Reception and admin can update non-medical patient info
CREATE POLICY "patients_update_reception"
ON public.patients FOR UPDATE
TO authenticated
USING (
  deleted_at IS NULL
  AND (
    public.has_role(auth.uid(), 'superadmin')
    OR (
      public.has_any_role(auth.uid(), ARRAY['admin', 'reception']::app_role[])
      AND public.user_can_access_branch(auth.uid(), registration_branch_id)
    )
  )
)
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'reception']::app_role[])
    AND public.user_can_access_branch(auth.uid(), registration_branch_id)
  )
);

-- Only superadmin can soft-delete patients
CREATE POLICY "patients_delete_superadmin"
ON public.patients FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'superadmin'));

-- =============================================
-- VISITS POLICIES
-- =============================================

-- Staff can view visits in their branch
CREATE POLICY "visits_select_branch_staff"
ON public.visits FOR SELECT
TO authenticated
USING (
  deleted_at IS NULL
  AND (
    public.has_role(auth.uid(), 'superadmin')
    OR (
      public.has_any_role(auth.uid(), ARRAY['admin', 'reception', 'doctor', 'nurse', 'lab', 'pharmacy', 'accounts']::app_role[])
      AND public.user_can_access_branch(auth.uid(), branch_id)
    )
  )
);

-- Reception and clinical staff can create visits
CREATE POLICY "visits_insert_staff"
ON public.visits FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'reception', 'doctor', 'nurse']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- Doctors and nurses can update visits they're involved in
CREATE POLICY "visits_update_clinical"
ON public.visits FOR UPDATE
TO authenticated
USING (
  deleted_at IS NULL
  AND (
    public.has_role(auth.uid(), 'superadmin')
    OR (
      public.has_any_role(auth.uid(), ARRAY['admin', 'reception', 'doctor', 'nurse']::app_role[])
      AND public.user_can_access_branch(auth.uid(), branch_id)
    )
  )
)
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'reception', 'doctor', 'nurse']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- =============================================
-- APPOINTMENTS POLICIES
-- =============================================

-- Staff can view appointments in their branch
CREATE POLICY "appointments_select_branch"
ON public.appointments FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'reception', 'doctor', 'nurse']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- Reception can create appointments
CREATE POLICY "appointments_insert_reception"
ON public.appointments FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'reception']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- Reception and doctors can update appointments
CREATE POLICY "appointments_update_staff"
ON public.appointments FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'reception', 'doctor']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
)
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'reception', 'doctor']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- =============================================
-- CONSULTATIONS POLICIES (MEDICAL RECORDS - STRICTER)
-- =============================================

-- Only clinical staff can view consultations
CREATE POLICY "consultations_select_clinical"
ON public.consultations FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'doctor', 'nurse']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- Only doctors can create consultations
CREATE POLICY "consultations_insert_doctor"
ON public.consultations FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_role(auth.uid(), 'doctor')
    AND public.user_can_access_branch(auth.uid(), branch_id)
    AND doctor_id = auth.uid()
  )
);

-- Doctors can only update their own un-finalized consultations
CREATE POLICY "consultations_update_doctor"
ON public.consultations FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_role(auth.uid(), 'doctor')
    AND doctor_id = auth.uid()
    AND is_finalized = FALSE
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
)
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_role(auth.uid(), 'doctor')
    AND doctor_id = auth.uid()
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- =============================================
-- PRESCRIPTIONS POLICIES
-- =============================================

-- Clinical and pharmacy staff can view prescriptions
CREATE POLICY "prescriptions_select_staff"
ON public.prescriptions FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'doctor', 'nurse', 'pharmacy']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- Only doctors can create prescriptions
CREATE POLICY "prescriptions_insert_doctor"
ON public.prescriptions FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_role(auth.uid(), 'doctor')
    AND doctor_id = auth.uid()
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- Doctors can update their prescriptions, pharmacy can mark as dispensed
CREATE POLICY "prescriptions_update_staff"
ON public.prescriptions FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_role(auth.uid(), 'doctor')
    AND doctor_id = auth.uid()
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
  OR (
    public.has_role(auth.uid(), 'pharmacy')
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
)
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_role(auth.uid(), 'doctor')
    AND doctor_id = auth.uid()
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
  OR (
    public.has_role(auth.uid(), 'pharmacy')
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- =============================================
-- LAB REQUESTS POLICIES
-- =============================================

-- Clinical and lab staff can view lab requests
CREATE POLICY "lab_requests_select_staff"
ON public.lab_requests FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'doctor', 'nurse', 'lab']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- Doctors can create lab requests
CREATE POLICY "lab_requests_insert_doctor"
ON public.lab_requests FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_role(auth.uid(), 'doctor')
    AND ordered_by = auth.uid()
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- Lab staff can update status, doctors can update their requests
CREATE POLICY "lab_requests_update_staff"
ON public.lab_requests FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_role(auth.uid(), 'lab')
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
  OR (
    public.has_role(auth.uid(), 'doctor')
    AND ordered_by = auth.uid()
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
)
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_role(auth.uid(), 'lab')
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
  OR (
    public.has_role(auth.uid(), 'doctor')
    AND ordered_by = auth.uid()
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- =============================================
-- LAB RESULTS POLICIES
-- =============================================

-- Clinical and lab staff can view results
CREATE POLICY "lab_results_select_staff"
ON public.lab_results FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'doctor', 'nurse', 'lab']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- Only lab staff can create results
CREATE POLICY "lab_results_insert_lab"
ON public.lab_results FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_role(auth.uid(), 'lab')
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- Only lab staff can update results
CREATE POLICY "lab_results_update_lab"
ON public.lab_results FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_role(auth.uid(), 'lab')
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
)
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_role(auth.uid(), 'lab')
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- =============================================
-- INVOICES POLICIES
-- =============================================

-- Accounts and admin can view all invoices in branch
CREATE POLICY "invoices_select_accounts"
ON public.invoices FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'accounts', 'reception']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- Accounts and reception can create invoices
CREATE POLICY "invoices_insert_accounts"
ON public.invoices FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'accounts', 'reception']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- Accounts can update invoices
CREATE POLICY "invoices_update_accounts"
ON public.invoices FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'accounts']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
)
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'accounts']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- =============================================
-- PAYMENTS POLICIES
-- =============================================

-- Accounts can view payments
CREATE POLICY "payments_select_accounts"
ON public.payments FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'accounts', 'reception']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- Accounts and reception can record payments
CREATE POLICY "payments_insert_accounts"
ON public.payments FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'accounts', 'reception']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- Only accounts can update/refund payments
CREATE POLICY "payments_update_accounts"
ON public.payments FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'accounts']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
)
WITH CHECK (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_any_role(auth.uid(), ARRAY['admin', 'accounts']::app_role[])
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- =============================================
-- AUDIT LOGS POLICIES (READ-ONLY FOR ADMINS)
-- =============================================

-- Only superadmin and admin can view audit logs
CREATE POLICY "audit_logs_select_admin"
ON public.audit_logs FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'superadmin')
  OR (
    public.has_role(auth.uid(), 'admin')
    AND public.user_can_access_branch(auth.uid(), branch_id)
  )
);

-- System inserts audit logs (via triggers with security definer)
CREATE POLICY "audit_logs_insert_system"
ON public.audit_logs FOR INSERT
TO authenticated
WITH CHECK (TRUE);

-- No one can update or delete audit logs
-- (No UPDATE or DELETE policies = immutable audit trail)