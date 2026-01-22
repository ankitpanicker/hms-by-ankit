-- =============================================
-- FIX FUNCTION SEARCH PATH WARNINGS
-- =============================================

-- Fix update_updated_at_column function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Fix prevent_uhid_change function
CREATE OR REPLACE FUNCTION public.prevent_uhid_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.uhid IS NOT NULL AND NEW.uhid != OLD.uhid THEN
    RAISE EXCEPTION 'UHID cannot be modified once assigned';
  END IF;
  RETURN NEW;
END;
$$;

-- =============================================
-- HELPER: CHECK IF USER IS ADMIN
-- =============================================
CREATE OR REPLACE FUNCTION public.is_admin(p_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_user_id IS NULL THEN
    RETURN FALSE;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = p_user_id 
    AND role IN ('admin', 'superadmin')
  ) OR EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = p_user_id
    AND department = 'ADMIN'
  );
END;
$$;

-- =============================================
-- AUDIT LOGGING TRIGGER FUNCTION (HARDENED)
-- =============================================

CREATE OR REPLACE FUNCTION public.log_audit_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  audit_action_type audit_action;
  old_data JSONB;
  new_data JSONB;
  record_branch_id UUID;
  v_record_id UUID;
BEGIN
  -- Determine action type and data
  IF TG_OP = 'INSERT' THEN
    audit_action_type := 'create';
    old_data := NULL;
    new_data := to_jsonb(NEW);
    v_record_id := (new_data->>'id')::UUID;
    record_branch_id := COALESCE(
      (new_data->>'branch_id')::UUID,
      (new_data->>'registration_branch_id')::UUID
    );
  ELSIF TG_OP = 'UPDATE' THEN
    audit_action_type := 'update';
    old_data := to_jsonb(OLD);
    new_data := to_jsonb(NEW);
    v_record_id := (new_data->>'id')::UUID;
    record_branch_id := COALESCE(
      (new_data->>'branch_id')::UUID,
      (new_data->>'registration_branch_id')::UUID
    );
  ELSIF TG_OP = 'DELETE' THEN
    audit_action_type := 'delete';
    old_data := to_jsonb(OLD);
    new_data := NULL;
    v_record_id := (old_data->>'id')::UUID;
    record_branch_id := COALESCE(
      (old_data->>'branch_id')::UUID,
      (old_data->>'registration_branch_id')::UUID
    );
  END IF;

  -- Specialized logic for branches table
  IF TG_TABLE_NAME = 'branches' THEN
    record_branch_id := v_record_id;
  END IF;

  -- Insert audit log (Safe for all tables)
  INSERT INTO public.audit_logs (
    user_id,
    branch_id,
    action,
    table_name,
    record_id,
    old_values,
    new_values
  ) VALUES (
    auth.uid(),
    record_branch_id,
    audit_action_type,
    TG_TABLE_NAME,
    v_record_id,
    old_data,
    new_data
  );

  RETURN COALESCE(NEW, OLD);
END;
$$;

-- =============================================
-- AUDIT TRIGGERS FOR CRITICAL TABLES
-- =============================================

-- Patients audit (critical - patient creation)
CREATE TRIGGER audit_patients_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.patients
  FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

-- Consultations audit (critical - medical records)
CREATE TRIGGER audit_consultations_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.consultations
  FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

-- Prescriptions audit
CREATE TRIGGER audit_prescriptions_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.prescriptions
  FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

-- Lab requests audit
CREATE TRIGGER audit_lab_requests_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.lab_requests
  FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

-- Lab results audit
CREATE TRIGGER audit_lab_results_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.lab_results
  FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

-- Invoices audit (critical - billing)
CREATE TRIGGER audit_invoices_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.invoices
  FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

-- Payments audit (critical - financial)
CREATE TRIGGER audit_payments_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

-- User roles audit (security critical)
CREATE TRIGGER audit_user_roles_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();