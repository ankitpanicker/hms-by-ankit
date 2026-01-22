-- ICU and Critical Care Extensions
ALTER TABLE public.wards ADD COLUMN IF NOT EXISTS is_icu BOOLEAN DEFAULT FALSE;
ALTER TABLE public.beds ADD COLUMN IF NOT EXISTS is_icu BOOLEAN DEFAULT FALSE;

-- Add Clinical Metadata to IPD Admissions
-- Using a new column for clarity, as requested by 'enterprise-grade' requirements
ALTER TABLE public.ipd_admissions ADD COLUMN IF NOT EXISTS clinical_metadata JSONB DEFAULT '{}'::jsonb;

-- Update existing wards/beds if they contain 'ICU' in the name
UPDATE public.wards SET is_icu = TRUE WHERE name ILIKE '%ICU%';
UPDATE public.beds SET is_icu = TRUE WHERE ward_id IN (SELECT id FROM public.wards WHERE is_icu = TRUE);
