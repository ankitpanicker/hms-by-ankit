-- =============================================
-- MIGRATION: ERP HARDENING & AUDIT STANDARDIZATION
-- Date: 2026-01-21
-- =============================================

-- 1. Extend Audit Logs for non-UUID PKs
ALTER TABLE public.audit_logs 
ADD COLUMN IF NOT EXISTS record_id_text TEXT;

-- 2. Refine log_audit_event (The "Safe" Version)
CREATE OR REPLACE FUNCTION public.log_audit_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_audit_action audit_action;
  v_old_data JSONB;
  v_new_data JSONB;
  v_record_branch_id UUID;
  v_record_id_text TEXT;
  v_record_id_uuid UUID;
BEGIN
  -- Determine action and data
  IF TG_OP = 'INSERT' THEN
    v_audit_action := 'create';
    v_new_data := to_jsonb(NEW);
    v_record_id_text := COALESCE(v_new_data->>'id', v_new_data->>'ipd_id', v_new_data->>'uhid');
  ELSIF TG_OP = 'UPDATE' THEN
    v_audit_action := 'update';
    v_old_data := to_jsonb(OLD);
    v_new_data := to_jsonb(NEW);
    v_record_id_text := COALESCE(v_new_data->>'id', v_new_data->>'ipd_id', v_new_data->>'uhid');
  ELSIF TG_OP = 'DELETE' THEN
    v_audit_action := 'delete';
    v_old_data := to_jsonb(OLD);
    v_record_id_text := COALESCE(v_old_data->>'id', v_old_data->>'ipd_id', v_old_data->>'uhid');
  END IF;

  -- Attempt UUID conversion for record_id column
  BEGIN
    v_record_id_uuid := v_record_id_text::UUID;
  EXCEPTION WHEN OTHERS THEN
    v_record_id_uuid := NULL;
  END;

  -- Extract branch_id safely
  v_record_branch_id := COALESCE(
    (COALESCE(v_new_data, v_old_data)->>'branch_id')::UUID,
    (COALESCE(v_new_data, v_old_data)->>'registration_branch_id')::UUID
  );

  -- Branch table self-reference
  IF TG_TABLE_NAME = 'branches' THEN
    v_record_branch_id := v_record_id_uuid;
  END IF;

  -- Insert Log
  INSERT INTO public.audit_logs (
    user_id, branch_id, action, table_name, 
    record_id, record_id_text, old_values, new_values
  ) VALUES (
    auth.uid(), v_record_branch_id, v_audit_action, TG_TABLE_NAME,
    v_record_id_uuid, v_record_id_text, v_old_data, v_new_data
  );

  RETURN COALESCE(NEW, OLD);
END;
$$;

-- 3. Bind triggers to tables previously missed
DO $$
DECLARE
  t text;
  tables_to_audit text[] := ARRAY[
    'assignment_history', 'wards', 'beds', 'inventory_items', 'suppliers'
  ];
BEGIN
  FOREACH t IN ARRAY tables_to_audit LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS audit_%I_changes ON public.%I', t, t);
    EXECUTE format('CREATE TRIGGER audit_%I_changes AFTER INSERT OR UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.log_audit_event()', t, t);
  END LOOP;
END;
$$;

-- 4. Standardize Admin Identification
CREATE OR REPLACE FUNCTION public.is_admin(p_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = p_user_id AND role IN ('admin', 'superadmin')
  ) OR EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = p_user_id AND department = 'ADMIN'
  );
$$;
