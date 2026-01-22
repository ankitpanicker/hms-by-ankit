-- =============================================
-- MIGRATION: MEDICO-LEGAL HARDENING
-- Feature: Locked Discharge Immutability & Atomic Discharge RPC
-- Date: 2026-01-21
-- =============================================

-- 1. TRIGGER TO RESTRICT MODIFICATION OF LOCKED SUMMARIES
-- =============================================
CREATE OR REPLACE FUNCTION public.restrict_locked_summaries()
RETURNS TRIGGER AS $$
BEGIN
    IF (OLD.discharge_status = 'LOCKED') THEN
        RAISE EXCEPTION 'This discharge summary is LOCKED and cannot be modified for medico-legal reasons.';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_restrict_locked_summaries ON public.discharge_summaries;
CREATE TRIGGER trigger_restrict_locked_summaries
BEFORE UPDATE OR DELETE ON public.discharge_summaries
FOR EACH ROW
EXECUTE FUNCTION public.restrict_locked_summaries();


-- 2. RPC FOR ATOMIC DISCHARGE
-- =============================================
CREATE OR REPLACE FUNCTION public.execute_discharge(
    p_admission_id BIGINT,
    p_diagnosis_final TEXT,
    p_hospital_course TEXT,
    p_follow_up TEXT,
    p_doctor_id UUID,
    p_is_pharmacy_clear BOOLEAN,
    p_is_billing_clear BOOLEAN
) RETURNS VOID AS $$
DECLARE
    v_patient_id UUID;
    v_bed_id UUID;
BEGIN
    -- 1. Fetch details
    SELECT patient_id, bed_id INTO v_patient_id, v_bed_id 
    FROM public.ipd_admissions 
    WHERE ipd_id = p_admission_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Admission not found';
    END IF;

    -- 2. Create Discharge Summary
    INSERT INTO public.discharge_summaries (
        admission_id, 
        patient_id, 
        diagnosis_final, 
        hospital_course, 
        follow_up_instructions,
        is_doctor_approved,
        doctor_approved_by,
        is_pharmacy_cleared,
        is_billing_cleared,
        discharge_status,
        locked_at
    ) VALUES (
        p_admission_id,
        v_patient_id,
        p_diagnosis_final,
        p_hospital_course,
        p_follow_up,
        TRUE,
        p_doctor_id,
        p_is_pharmacy_clear,
        p_is_billing_clear,
        'LOCKED',
        NOW()
    );

    -- 3. Update Admission Status
    UPDATE public.ipd_admissions
    SET status = 'Discharged',
        discharge_date = NOW()
    WHERE ipd_id = p_admission_id;

    -- Note: Bed status is handled by existing trigger trigger_ipd_bed_status
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
