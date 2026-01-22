-- =============================================
-- MIGRATION: ADD MISSING CORE MODULES
-- Modules: Inventory, Bed Management, Radiology, OT, Birth/Death
-- Date: 2026-01-21
-- =============================================

-- =============================================
-- INVENTORY MANAGEMENT
-- =============================================

-- Suppliers Table
CREATE TABLE IF NOT EXISTS public.suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  contact_person TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  gstin TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  branch_id UUID REFERENCES public.branches(id) NOT NULL
);

-- Inventory Items Table (Medicines, Consumables, Equipment)
CREATE TABLE IF NOT EXISTS public.inventory_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  description TEXT,
  category TEXT NOT NULL, -- 'medicine', 'consumable', 'equipment', 'implant'
  manufacturer TEXT,
  unit_of_measurement TEXT, -- 'tablet', 'strip', 'bottle', 'box', 'piece'
  reorder_level INTEGER DEFAULT 10,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  branch_id UUID REFERENCES public.branches(id) NOT NULL
);

-- Inventory Batches (Stock tracking)
CREATE TABLE IF NOT EXISTS public.inventory_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID REFERENCES public.inventory_items(id) NOT NULL,
  batch_number TEXT NOT NULL,
  supplier_id UUID REFERENCES public.suppliers(id),
  expiry_date DATE,
  quantity INTEGER NOT NULL DEFAULT 0,
  unit_price DECIMAL(12,2),
  mrp DECIMAL(12,2),
  received_date DATE DEFAULT CURRENT_DATE,
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inventory Transactions (Stock In/Out/Adjustment)
CREATE TABLE IF NOT EXISTS public.inventory_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID REFERENCES public.inventory_items(id) NOT NULL,
  batch_id UUID REFERENCES public.inventory_batches(id),
  transaction_type TEXT NOT NULL, -- 'purchase', 'dispense', 'adjustment', 'return', 'transfer'
  quantity INTEGER NOT NULL,
  reference_id UUID, -- Links to invoice, prescription, etc.
  reference_type TEXT, -- 'invoice', 'prescription'
  notes TEXT,
  performed_by UUID REFERENCES auth.users(id),
  transaction_date TIMESTAMPTZ DEFAULT NOW(),
  branch_id UUID REFERENCES public.branches(id) NOT NULL
);

-- Indexes for Inventory
CREATE INDEX IF NOT EXISTS idx_suppliers_branch ON public.suppliers(branch_id);
CREATE INDEX IF NOT EXISTS idx_inventory_items_branch ON public.inventory_items(branch_id);
CREATE INDEX IF NOT EXISTS idx_inventory_batches_item ON public.inventory_batches(item_id);
CREATE INDEX IF NOT EXISTS idx_inventory_batches_expiry ON public.inventory_batches(expiry_date);
CREATE INDEX IF NOT EXISTS idx_inventory_transactions_item ON public.inventory_transactions(item_id);
CREATE INDEX IF NOT EXISTS idx_inventory_transactions_date ON public.inventory_transactions(transaction_date);

-- =============================================
-- BED MANAGEMENT
-- =============================================

-- Wards Table
CREATE TABLE IF NOT EXISTS public.wards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL, -- 'general', 'private', 'icu', 'emergency', 'maternity'
  description TEXT,
  floor_number TEXT,
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Rooms Table
CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ward_id UUID REFERENCES public.wards(id) NOT NULL,
  room_number TEXT NOT NULL,
  type TEXT, -- 'single', 'double', 'suite'
  charges_per_day DECIMAL(12,2) DEFAULT 0,
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Beds Table
CREATE TABLE IF NOT EXISTS public.beds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES public.rooms(id) NOT NULL,
  bed_number TEXT NOT NULL,
  status TEXT DEFAULT 'available', -- 'available', 'occupied', 'cleaning', 'maintenance'
  current_admission_id UUID, -- Could link to a visits/admission table
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for Bed Management
CREATE INDEX IF NOT EXISTS idx_wards_branch ON public.wards(branch_id);
CREATE INDEX IF NOT EXISTS idx_rooms_ward ON public.rooms(ward_id);
CREATE INDEX IF NOT EXISTS idx_beds_room ON public.beds(room_id);
CREATE INDEX IF NOT EXISTS idx_beds_status ON public.beds(status);

-- =============================================
-- RADIOLOGY MODULE
-- =============================================

-- Radiology Requests (Extends/Similar to Lab Requests, or separate if distinct workflow needed)
CREATE TABLE IF NOT EXISTS public.radiology_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number TEXT NOT NULL UNIQUE,
  patient_id UUID REFERENCES public.patients(id) NOT NULL,
  ordered_by UUID REFERENCES auth.users(id) NOT NULL,
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  visit_id UUID REFERENCES public.visits(id),
  consultation_id UUID REFERENCES public.consultations(id),
  modality TEXT NOT NULL, -- 'X-RAY', 'MRI', 'CT', 'ULTRASOUND'
  body_part TEXT,
  clinical_indication TEXT,
  priority TEXT DEFAULT 'routine',
  status TEXT DEFAULT 'requested', -- 'requested', 'scheduled', 'performed', 'reported', 'cancelled'
  scheduled_for TIMESTAMPTZ,
  performed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Radiology Results / Reports
CREATE TABLE IF NOT EXISTS public.radiology_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID REFERENCES public.radiology_requests(id) NOT NULL,
  patient_id UUID REFERENCES public.patients(id) NOT NULL,
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  radiologist_id UUID REFERENCES auth.users(id),
  report_content TEXT, -- Markdown or HTML report
  film_used INTEGER,
  impression TEXT,
  pacs_url TEXT, -- Link to DICOM viewer/image
  is_finalized BOOLEAN DEFAULT FALSE,
  finalized_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for Radiology
CREATE INDEX IF NOT EXISTS idx_radiology_requests_patient ON public.radiology_requests(patient_id);
CREATE INDEX IF NOT EXISTS idx_radiology_requests_status ON public.radiology_requests(status);
CREATE INDEX IF NOT EXISTS idx_radiology_results_request ON public.radiology_results(request_id);

-- =============================================
-- OPERATION THEATRE (OT) MODULE
-- =============================================

-- Operating Theatres
CREATE TABLE IF NOT EXISTS public.operating_theatres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT,
  type TEXT, -- 'major', 'minor'
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- OT Schedules / Bookings
CREATE TABLE IF NOT EXISTS public.ot_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  theatre_id UUID REFERENCES public.operating_theatres(id) NOT NULL,
  patient_id UUID REFERENCES public.patients(id) NOT NULL,
  lead_surgeon_id UUID REFERENCES auth.users(id) NOT NULL,
  anesthetist_id UUID REFERENCES auth.users(id),
  procedure_name TEXT NOT NULL,
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  scheduled_start_time TIMESTAMPTZ NOT NULL,
  scheduled_end_time TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'scheduled', -- 'scheduled', 'in_progress', 'completed', 'cancelled'
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Surgery Notes (Pre/Intra/Post Op)
CREATE TABLE IF NOT EXISTS public.surgery_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_id UUID REFERENCES public.ot_schedules(id) NOT NULL,
  note_type TEXT NOT NULL, -- 'pre_op', 'intra_op', 'post_op', 'anesthesia'
  content TEXT,
  recorded_by UUID REFERENCES auth.users(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for OT
CREATE INDEX IF NOT EXISTS idx_ot_schedules_date ON public.ot_schedules(scheduled_start_time);
CREATE INDEX IF NOT EXISTS idx_ot_schedules_patient ON public.ot_schedules(patient_id);
CREATE INDEX IF NOT EXISTS idx_ot_schedules_doctor ON public.ot_schedules(lead_surgeon_id);


-- =============================================
-- BIRTH & DEATH REGISTRATION
-- =============================================

CREATE TABLE IF NOT EXISTS public.birth_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_mother_id UUID REFERENCES public.patients(id),
  baby_name TEXT,
  gender TEXT,
  date_of_birth DATE NOT NULL,
  time_of_birth TIME NOT NULL,
  weight_kg DECIMAL(5,3),
  delivery_method TEXT, -- 'normal', 'c-section'
  doctor_id UUID REFERENCES auth.users(id),
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  registration_number TEXT,
  remarks TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.death_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES public.patients(id) NOT NULL,
  date_of_death DATE NOT NULL,
  time_of_death TIME NOT NULL,
  cause_of_death TEXT,
  place_of_death TEXT,
  certified_by UUID REFERENCES auth.users(id),
  branch_id UUID REFERENCES public.branches(id) NOT NULL,
  death_certificate_number TEXT,
  remarks TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- ENABLE RLS
-- =============================================

ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.beds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.radiology_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.radiology_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operating_theatres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ot_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.surgery_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.birth_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.death_records ENABLE ROW LEVEL SECURITY;

-- =============================================
-- RLS POLICIES (Simplified for brevity, following pattern)
-- =============================================

-- INVENTORY: Pharmacy & Admin can manage, others view if needed (nurses view stock)
CREATE POLICY "inventory_select_staff" ON public.inventory_items FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "inventory_modify_pharmacy_admin" ON public.inventory_items FOR ALL TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin', 'pharmacy']::app_role[]));
-- (Similar policies for batches, suppliers)
CREATE POLICY "suppliers_select_staff" ON public.suppliers FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "suppliers_modify_pharmacy_admin" ON public.suppliers FOR ALL TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin', 'pharmacy']::app_role[]));

CREATE POLICY "batches_select_staff" ON public.inventory_batches FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "batches_modify_pharmacy_admin" ON public.inventory_batches FOR ALL TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin', 'pharmacy']::app_role[]));

-- Transactions: Pharmacy/Admin create, maybe Nurse consumes (future)
CREATE POLICY "transactions_select_staff" ON public.inventory_transactions FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "transactions_insert_staff" ON public.inventory_transactions FOR INSERT TO authenticated WITH CHECK (public.has_any_role(auth.uid(), ARRAY['admin', 'pharmacy', 'nurse', 'doctor']::app_role[]));

-- BEDS: Reception/Nurses/Admin manage
CREATE POLICY "bed_mgmt_select_all" ON public.beds FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "bed_mgmt_update_staff" ON public.beds FOR UPDATE TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin', 'reception', 'nurse']::app_role[]));
-- (Same for Wards/Rooms usually static, managed by Admin)
CREATE POLICY "wards_select_all" ON public.wards FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "wards_modify_admin" ON public.wards FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "rooms_select_all" ON public.rooms FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "rooms_modify_admin" ON public.rooms FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- RADIOLOGY:
CREATE POLICY "radio_req_select_staff" ON public.radiology_requests FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "radio_req_insert_doctor" ON public.radiology_requests FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'doctor'));
CREATE POLICY "radio_req_update_lab_doctor" ON public.radiology_requests FOR UPDATE TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin', 'lab', 'doctor']::app_role[]));

CREATE POLICY "radio_res_select_staff" ON public.radiology_results FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "radio_res_modify_lab" ON public.radiology_results FOR ALL TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin', 'lab']::app_role[]));

-- OT:
CREATE POLICY "ot_select_staff" ON public.operating_theatres FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "ot_sched_select_staff" ON public.ot_schedules FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "ot_sched_modify_clinical" ON public.ot_schedules FOR ALL TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin', 'doctor', 'nurse', 'reception']::app_role[]));
CREATE POLICY "surgery_notes_select_clinical" ON public.surgery_notes FOR SELECT TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin', 'doctor', 'nurse']::app_role[]));
CREATE POLICY "surgery_notes_insert_clinical" ON public.surgery_notes FOR INSERT TO authenticated WITH CHECK (public.has_any_role(auth.uid(), ARRAY['admin', 'doctor', 'nurse']::app_role[]));


-- =============================================
-- TRIGGERS FOR UPDATED_AT
-- =============================================
DROP TRIGGER IF EXISTS update_inventory_items_updated_at ON public.inventory_items;
CREATE TRIGGER update_inventory_items_updated_at BEFORE UPDATE ON public.inventory_items FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_inventory_batches_updated_at ON public.inventory_batches;
CREATE TRIGGER update_inventory_batches_updated_at BEFORE UPDATE ON public.inventory_batches FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_suppliers_updated_at ON public.suppliers;
CREATE TRIGGER update_suppliers_updated_at BEFORE UPDATE ON public.suppliers FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_wards_updated_at ON public.wards;
CREATE TRIGGER update_wards_updated_at BEFORE UPDATE ON public.wards FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_rooms_updated_at ON public.rooms;
CREATE TRIGGER update_rooms_updated_at BEFORE UPDATE ON public.rooms FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_beds_updated_at ON public.beds;
CREATE TRIGGER update_beds_updated_at BEFORE UPDATE ON public.beds FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_radiology_requests_updated_at ON public.radiology_requests;
CREATE TRIGGER update_radiology_requests_updated_at BEFORE UPDATE ON public.radiology_requests FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_radiology_results_updated_at ON public.radiology_results;
CREATE TRIGGER update_radiology_results_updated_at BEFORE UPDATE ON public.radiology_results FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_operating_theatres_updated_at ON public.operating_theatres;
CREATE TRIGGER update_operating_theatres_updated_at BEFORE UPDATE ON public.operating_theatres FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_ot_schedules_updated_at ON public.ot_schedules;
CREATE TRIGGER update_ot_schedules_updated_at BEFORE UPDATE ON public.ot_schedules FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_birth_records_updated_at ON public.birth_records;
CREATE TRIGGER update_birth_records_updated_at BEFORE UPDATE ON public.birth_records FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_death_records_updated_at ON public.death_records;
CREATE TRIGGER update_death_records_updated_at BEFORE UPDATE ON public.death_records FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
