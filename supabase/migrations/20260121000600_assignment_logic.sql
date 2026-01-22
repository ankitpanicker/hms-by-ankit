-- =============================================
-- MIGRATION: ASSIGNMENT HISTORY TRIGGERS
-- Date: 2026-01-21
-- Purpose: Auto-log Doctor/Staff assignments to history table
-- =============================================

-- Function to handle IPD Doctor Assignment
CREATE OR REPLACE FUNCTION public.handle_ipd_doctor_assignment()
RETURNS TRIGGER AS $$
DECLARE
    v_old_doctor_id UUID;
    v_new_doctor_id UUID;
    v_patient_id UUID;
    v_admission_id BIGINT;
BEGIN
    v_new_doctor_id := NEW.attending_doctor_id;
    v_patient_id := NEW.patient_id;
    v_admission_id := NEW.ipd_id;

    -- Handle Insert or Update where doctor changed
    IF (TG_OP = 'INSERT') THEN
        -- New assignment
        INSERT INTO public.assignment_history (
            entity_type, entity_id, 
            assigned_to_type, assigned_to_id, 
            start_time
        ) VALUES (
            'doctor', v_new_doctor_id,
            'patient_ipd', v_patient_id,
            NOW()
        );
    ELSIF (TG_OP = 'UPDATE') THEN
        v_old_doctor_id := OLD.attending_doctor_id;
        
        -- If doctor changed
        IF (v_old_doctor_id IS DISTINCT FROM v_new_doctor_id) THEN
            -- Close old assignment
            UPDATE public.assignment_history AS ah
            SET end_time = NOW(),
                duration_days = EXTRACT(EPOCH FROM (NOW() - ah.start_time)) / 86400,
                total_cost = (EXTRACT(EPOCH FROM (NOW() - ah.start_time)) / 86400) * COALESCE(ah.cost_per_day, 0)
            WHERE ah.entity_id = v_old_doctor_id 
              AND ah.assigned_to_type = 'patient_ipd' 
              AND ah.assigned_to_id = v_patient_id
              AND ah.end_time IS NULL;

            -- Create new assignment
            INSERT INTO public.assignment_history (
                entity_type, entity_id, 
                assigned_to_type, assigned_to_id, 
                start_time
            ) VALUES (
                'doctor', v_new_doctor_id,
                'patient_ipd', v_patient_id,
                NOW()
            );

            -- Create new assignment
            INSERT INTO public.assignment_history (
                entity_type, entity_id, 
                assigned_to_type, assigned_to_id, 
                start_time
            ) VALUES (
                'doctor', v_new_doctor_id,
                'patient_ipd', v_patient_id,
                NOW()
            );
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on IPD Admissions
DROP TRIGGER IF EXISTS trigger_ipd_doctor_assignment ON public.ipd_admissions;
CREATE TRIGGER trigger_ipd_doctor_assignment
AFTER INSERT OR UPDATE ON public.ipd_admissions
FOR EACH ROW
EXECUTE FUNCTION public.handle_ipd_doctor_assignment();
