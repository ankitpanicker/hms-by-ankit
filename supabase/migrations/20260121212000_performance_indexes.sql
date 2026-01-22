-- =============================================
-- MIGRATION: PERFORMANCE INDEXES
-- Date: 2026-01-21
-- Purpose: Add critical indexes for high-volume queries
-- =============================================

-- INDEX 1: OPD Admissions by Doctor + Date
CREATE INDEX IF NOT EXISTS idx_opd_admissions_doctor_date
ON public.opd_admissions (doctor_id, visit_date DESC)
WHERE status != 'Cancelled';

-- INDEX 2: IPD Admissions by Status + Admission Date
CREATE INDEX IF NOT EXISTS idx_ipd_admissions_status_date
ON public.ipd_admissions (status, admission_date DESC)
WHERE discharge_date IS NULL;

-- INDEX 3: Lab Results by Patient + Date
CREATE INDEX IF NOT EXISTS idx_lab_results_patient_date
ON public.lab_results (patient_id, created_at DESC);

-- INDEX 4: Invoices by Branch + Invoice Date
CREATE INDEX IF NOT EXISTS idx_invoices_branch_date
ON public.invoices (branch_id, invoice_date DESC);

-- INDEX 5: Audit Logs by Table + Date
CREATE INDEX IF NOT EXISTS idx_audit_logs_table_date
ON public.audit_logs (table_name, created_at DESC);

-- INDEX 6: Beds by Branch + Status (Available beds)
CREATE INDEX IF NOT EXISTS idx_beds_status_available
ON public.beds (branch_id, status)
WHERE status = 'available'
  AND is_active = TRUE;

-- BONUS: Patient Search (Branch + Name)
CREATE INDEX IF NOT EXISTS idx_patients_search
ON public.patients (registration_branch_id, first_name, last_name)
WHERE deleted_at IS NULL;

-- BONUS: Appointments by Date + Doctor + Status
CREATE INDEX IF NOT EXISTS idx_appointments_date_doctor
ON public.appointments (appointment_date, doctor_id, status);
