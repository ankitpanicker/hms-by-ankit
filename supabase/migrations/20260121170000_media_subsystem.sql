-- =============================================
-- MIGRATION: MEDIA & DOCUMENT MANAGEMENT
-- Date: 2026-01-21
-- =============================================

CREATE TABLE IF NOT EXISTS public.media_registry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES public.branches(id),
    entity_type TEXT NOT NULL, -- patient, consultation, lab_result, insurance_claim
    entity_id UUID NOT NULL,   -- The ID of the patient/visit/invoice
    file_name TEXT NOT NULL,
    storage_path TEXT NOT NULL, -- Supabase Storage full path
    file_type TEXT,            -- image/jpeg, application/pdf etc
    file_size BIGINT,
    metadata JSONB,            -- { "captured_via": "webcam", "document_type": "Aadhaar", "page": 1 }
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    deleted_at TIMESTAMPTZ
);

-- RLS for Media Registry
ALTER TABLE public.media_registry ENABLE ROW LEVEL SECURITY;

CREATE POLICY "media_registry_select_authenticated"
ON public.media_registry FOR SELECT
TO authenticated
USING (
    deleted_at IS NULL 
    AND (
        public.is_admin(auth.uid()) 
        OR public.user_can_access_branch(auth.uid(), branch_id)
    )
);

CREATE POLICY "media_registry_insert_authenticated"
ON public.media_registry FOR INSERT
TO authenticated
WITH CHECK (
    public.user_can_access_branch(auth.uid(), branch_id)
);

-- Audit Trigger
CREATE TRIGGER audit_media_registry_changes 
AFTER INSERT OR UPDATE OR DELETE ON public.media_registry 
FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

-- NOTE: Supabase Storage Buckets recommended:
-- 1. "patient_docs" (Private)
-- 2. "clinical_images" (Private)
-- 3. "staff_records" (Private)
