-- =============================================
-- MIGRATION: WARD & BED MANAGEMENT SYSTEM
-- Date: 2026-01-21
-- =============================================

-- 1. WARDS TABLE EXTENSIONS
-- =============================================

ALTER TABLE public.wards 
ADD COLUMN IF NOT EXISTS total_beds INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS gender_segregation TEXT DEFAULT 'Mixed';

-- Unique ward name per branch
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'unique_ward_name_per_branch'
    ) THEN
        ALTER TABLE public.wards
        ADD CONSTRAINT unique_ward_name_per_branch UNIQUE (name, branch_id);
    END IF;
END $$;

-- Ensure RLS enabled
ALTER TABLE public.wards ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES (IDEMPOTENT)
DROP POLICY IF EXISTS wards_select_all ON public.wards;
CREATE POLICY wards_select_all
ON public.wards
FOR SELECT
TO authenticated
USING (TRUE);

DROP POLICY IF EXISTS wards_modify_staff ON public.wards;
CREATE POLICY wards_modify_staff
ON public.wards
FOR ALL
TO authenticated
USING (
    public.has_any_role(
        auth.uid(),
        ARRAY['admin','superadmin','doctor','nurse']::app_role[]
    )
);

-- =============================================
-- 2. BEDS TABLE EXTENSIONS
-- =============================================

ALTER TABLE public.beds 
ADD COLUMN IF NOT EXISTS ward_id UUID REFERENCES public.wards(id),
ADD COLUMN IF NOT EXISTS bed_number TEXT,
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'Available',
ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'Standard',
ADD COLUMN IF NOT EXISTS daily_charge DECIMAL(10,2) DEFAULT 0;

-- Unique bed per room
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'unique_bed_in_room'
    ) THEN
        ALTER TABLE public.beds
        ADD CONSTRAINT unique_bed_in_room UNIQUE (room_id, bed_number);
    END IF;
END $$;

-- =============================================
-- 3. BED STATUS AUTOMATION TRIGGER
-- =============================================

CREATE OR REPLACE FUNCTION public.handle_ipd_bed_status()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.beds
        SET status = 'Occupied'
        WHERE id = NEW.bed_id;

    ELSIF TG_OP = 'UPDATE' THEN
        IF OLD.bed_id IS DISTINCT FROM NEW.bed_id THEN
            UPDATE public.beds SET status = 'Cleaning' WHERE id = OLD.bed_id;
            UPDATE public.beds SET status = 'Occupied' WHERE id = NEW.bed_id;
        END IF;

        IF NEW.status = 'Discharged' AND OLD.status IS DISTINCT FROM 'Discharged' THEN
            UPDATE public.beds SET status = 'Cleaning' WHERE id = NEW.bed_id;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_ipd_bed_status ON public.ipd_admissions;
CREATE TRIGGER trigger_ipd_bed_status
AFTER INSERT OR UPDATE
ON public.ipd_admissions
FOR EACH ROW
EXECUTE FUNCTION public.handle_ipd_bed_status();

-- =============================================
-- 4. SEED WARDS (SAFE, IDEMPOTENT)
-- =============================================

DO $$
DECLARE
    v_branch_id UUID;
BEGIN
    SELECT b.id INTO v_branch_id
    FROM public.branches AS b
    LIMIT 1;

    IF v_branch_id IS NOT NULL THEN
        INSERT INTO public.wards
            (name, type, branch_id, total_beds, gender_segregation)
        VALUES
            ('General Ward (Male)', 'general', v_branch_id, 20, 'Male'),
            ('General Ward (Female)', 'general', v_branch_id, 20, 'Female'),
            ('ICU - A', 'icu', v_branch_id, 10, 'Mixed'),
            ('Private Deluxe', 'private', v_branch_id, 10, 'Mixed')
        ON CONFLICT (name, branch_id) DO NOTHING;
    END IF;
END $$;
