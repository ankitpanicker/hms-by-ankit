export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            opd_admissions: {
                Row: {
                    opd_id: number
                    patient_id: string
                    doctor_id: string
                    visit_date: string | null
                    visit_type: string | null
                    department: string | null
                    chief_complaint: string | null
                    consultation_fee: number | null
                    payment_mode: string | null
                    status: string | null
                    created_at: string | null
                    updated_at: string | null
                }
                Insert: {
                    opd_id?: number
                    patient_id: string
                    doctor_id: string
                    visit_date?: string | null
                    visit_type?: string | null
                    department?: string | null
                    chief_complaint?: string | null
                    consultation_fee?: number | null
                    payment_mode?: string | null
                    status?: string | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Update: {
                    opd_id?: number
                    patient_id?: string
                    doctor_id?: string
                    visit_date?: string | null
                    visit_type?: string | null
                    department?: string | null
                    chief_complaint?: string | null
                    consultation_fee?: number | null
                    payment_mode?: string | null
                    status?: string | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "opd_admissions_patient_id_fkey"
                        columns: ["patient_id"]
                        referencedRelation: "patients"
                        referencedColumns: ["id"]
                    }
                ]
            }
            ipd_admissions: {
                Row: {
                    ipd_id: number
                    patient_id: string
                    admission_date: string | null
                    admission_type: string | null
                    department: string | null
                    attending_doctor_id: string | null
                    ward_id: number | null
                    bed_id: string | null
                    provisional_diagnosis: string | null
                    emergency_contact_number: string | null
                    insurance_details: Json | null
                    status: string | null
                    discharge_date: string | null
                    created_at: string | null
                    updated_at: string | null
                }
                Insert: {
                    ipd_id?: number
                    patient_id: string
                    admission_date?: string | null
                    admission_type?: string | null
                    department?: string | null
                    attending_doctor_id?: string | null
                    ward_id?: number | null
                    bed_id?: string | null
                    provisional_diagnosis?: string | null
                    emergency_contact_number?: string | null
                    insurance_details?: Json | null
                    status?: string | null
                    discharge_date?: string | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Update: {
                    ipd_id?: number
                    patient_id?: string
                    admission_date?: string | null
                    admission_type?: string | null
                    department?: string | null
                    attending_doctor_id?: string | null
                    ward_id?: number | null
                    bed_id?: string | null
                    provisional_diagnosis?: string | null
                    emergency_contact_number?: string | null
                    insurance_details?: Json | null
                    status?: string | null
                    discharge_date?: string | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Relationships: []
            }
            discharge_summaries: {
                Row: {
                    id: number
                    admission_id: number
                    patient_id: string
                    diagnosis_final: string | null
                    hospital_course: string | null
                    follow_up_instructions: string | null
                    is_doctor_approved: boolean | null
                    doctor_approved_by: string | null
                    is_pharmacy_cleared: boolean | null
                    is_billing_cleared: boolean | null
                    discharge_status: string | null
                    locked_at: string | null
                    created_at: string | null
                }
                Insert: {
                    id?: number
                    admission_id: number
                    patient_id: string
                    diagnosis_final?: string | null
                    hospital_course?: string | null
                    follow_up_instructions?: string | null
                    is_doctor_approved?: boolean | null
                    doctor_approved_by?: string | null
                    is_pharmacy_cleared?: boolean | null
                    is_billing_cleared?: boolean | null
                    discharge_status?: string | null
                    locked_at?: string | null
                    created_at?: string | null
                }
                Update: {
                    id?: number
                    admission_id?: number
                    patient_id?: string
                    diagnosis_final?: string | null
                    hospital_course?: string | null
                    follow_up_instructions?: string | null
                    is_doctor_approved?: boolean | null
                    doctor_approved_by?: string | null
                    is_pharmacy_cleared?: boolean | null
                    is_billing_cleared?: boolean | null
                    discharge_status?: string | null
                    locked_at?: string | null
                    created_at?: string | null
                }
                Relationships: []
            }
            audit_logs: {
                Row: {
                    id: number
                    user_id: string | null
                    action: string
                    entity_type: string | null
                    entity_id: string | null
                    details: Json | null
                    ip_address: string | null
                    created_at: string | null
                }
                Insert: {
                    id?: number
                    user_id?: string | null
                    action: string
                    entity_type?: string | null
                    entity_id?: string | null
                    details?: Json | null
                    ip_address?: string | null
                    created_at?: string | null
                }
                Update: {
                    id?: number
                    user_id?: string | null
                    action?: string
                    entity_type?: string | null
                    entity_id?: string | null
                    details?: Json | null
                    ip_address?: string | null
                    created_at?: string | null
                }
                Relationships: []
            }
            assignment_history: {
                Row: {
                    id: number
                    entity_type: string
                    entity_id: string
                    assigned_to_type: string
                    assigned_to_id: string
                    start_time: string | null
                    end_time: string | null
                    duration_days: number | null
                    cost_per_day: number | null
                    total_cost: number | null
                    created_at: string | null
                }
                Insert: {
                    id?: number
                    entity_type: string
                    entity_id: string
                    assigned_to_type: string
                    assigned_to_id: string
                    start_time?: string | null
                    end_time?: string | null
                    duration_days?: number | null
                    cost_per_day?: number | null
                    total_cost?: number | null
                    created_at?: string | null
                }
                Update: {
                    id?: number
                    entity_type?: string
                    entity_id?: string
                    assigned_to_type?: string
                    assigned_to_id?: string
                    start_time?: string | null
                    end_time?: string | null
                    duration_days?: number | null
                    cost_per_day?: number | null
                    total_cost?: number | null
                    created_at?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "assignment_history_entity_id_fkey"
                        columns: ["entity_id"]
                        referencedRelation: "profiles"
                        referencedColumns: ["id"]
                    }
                ]
            }
            billing_invoices: {
                Row: {
                    id: number
                    invoice_number: string | null
                    patient_id: string
                    invoice_date: string | null
                    total_amount: number | null
                    status: string | null
                    payment_status: string | null
                    created_at: string | null
                }
                Insert: {
                    id?: number
                    invoice_number?: string | null
                    patient_id: string
                    invoice_date?: string | null
                    total_amount?: number | null
                    status?: string | null
                    payment_status?: string | null
                    created_at?: string | null
                }
                Update: {
                    id?: number
                    invoice_number?: string | null
                    patient_id?: string
                    invoice_date?: string | null
                    total_amount?: number | null
                    status?: string | null
                    payment_status?: string | null
                    created_at?: string | null
                }
                Relationships: []
            }
            billing_items: {
                Row: {
                    id: number
                    invoice_id: number
                    description: string
                    quantity: number | null
                    unit_price: number | null
                    total: number | null
                }
                Insert: {
                    id?: number
                    invoice_id: number
                    description: string
                    quantity?: number | null
                    unit_price?: number | null
                    total?: number | null
                }
                Update: {
                    id?: number
                    invoice_id?: number
                    description?: string
                    quantity?: number | null
                    unit_price?: number | null
                    total?: number | null
                }
                Relationships: []
            }
            beds: {
                Row: {
                    id: string
                    ward_id: number | null
                    bed_number: string | null
                    status: string | null
                    type: string | null
                    daily_charge: number | null
                    created_at: string | null
                    updated_at: string | null
                }
                Insert: {
                    id?: string
                    ward_id?: number | null
                    bed_number?: string | null
                    status?: string | null
                    type?: string | null
                    daily_charge?: number | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Update: {
                    id?: string
                    ward_id?: number | null
                    bed_number?: string | null
                    status?: string | null
                    type?: string | null
                    daily_charge?: number | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "beds_ward_id_fkey"
                        columns: ["ward_id"]
                        referencedRelation: "wards"
                        referencedColumns: ["id"]
                    }
                ]
            }
            wards: {
                Row: {
                    id: number
                    name: string
                    type: string
                    floor_number: number | null
                    total_beds: number | null
                    gender_segregation: string | null
                    is_active: boolean | null
                    created_at: string | null
                    updated_at: string | null
                }
                Insert: {
                    id?: number
                    name: string
                    type: string
                    floor_number?: number | null
                    total_beds?: number | null
                    gender_segregation?: string | null
                    is_active?: boolean | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Update: {
                    id?: number
                    name?: string
                    type?: string
                    floor_number?: number | null
                    total_beds?: number | null
                    gender_segregation?: string | null
                    is_active?: boolean | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Relationships: []
            }
            profiles: {
                Row: {
                    id: string
                    email: string
                    full_name: string | null
                    role: string | null
                    branch_id: string | null
                    is_doctor: boolean | null
                    is_staff: boolean | null
                    created_at: string | null
                }
                Insert: {
                    id: string
                    email: string
                    full_name?: string | null
                    role?: string | null
                    branch_id?: string | null
                    is_doctor?: boolean | null
                    is_staff?: boolean | null
                    created_at?: string | null
                }
                Update: {
                    id?: string
                    email?: string
                    full_name?: string | null
                    role?: string | null
                    branch_id?: string | null
                    is_doctor?: boolean | null
                    is_staff?: boolean | null
                    created_at?: string | null
                }
                Relationships: []
            }
            lab_requests: {
                Row: {
                    id: string
                    request_number: string
                    consultation_id: string | null
                    patient_id: string
                    ordered_by: string
                    branch_id: string
                    visit_id: string | null
                    tests: Json
                    clinical_notes: string | null
                    priority: string | null
                    status: string | null
                    sample_collected_at: string | null
                    sample_collected_by: string | null
                    requested_at: string | null
                    created_at: string | null
                    updated_at: string | null
                }
                Insert: {
                    id?: string
                    request_number: string
                    consultation_id?: string | null
                    patient_id: string
                    ordered_by: string
                    branch_id: string
                    visit_id?: string | null
                    tests?: Json
                    clinical_notes?: string | null
                    priority?: string | null
                    status?: string | null
                    sample_collected_at?: string | null
                    sample_collected_by?: string | null
                    requested_at?: string | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Update: {
                    id?: string
                    request_number?: string
                    consultation_id?: string | null
                    patient_id?: string
                    ordered_by?: string
                    branch_id?: string
                    visit_id?: string | null
                    tests?: Json
                    clinical_notes?: string | null
                    priority?: string | null
                    status?: string | null
                    sample_collected_at?: string | null
                    sample_collected_by?: string | null
                    requested_at?: string | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Relationships: []
            }
            lab_tests: {
                Row: {
                    id: number
                    name: string
                    category: string | null
                    base_price: number | null
                    is_active: boolean | null
                    created_at: string | null
                }
                Insert: {
                    id?: number
                    name: string
                    category?: string | null
                    base_price?: number | null
                    is_active?: boolean | null
                    created_at?: string | null
                }
                Update: {
                    id?: number
                    name?: string
                    category?: string | null
                    base_price?: number | null
                    is_active?: boolean | null
                    created_at?: string | null
                }
                Relationships: []
            }
            pharmacy_medicines: {
                Row: {
                    id: number
                    name: string
                    batch_number: string | null
                    expiry_date: string | null
                    stock_quantity: number | null
                    unit_price: number | null
                    created_at: string | null
                }
                Insert: {
                    id?: number
                    name: string
                    batch_number?: string | null
                    expiry_date?: string | null
                    stock_quantity?: number | null
                    unit_price?: number | null
                    created_at?: string | null
                }
                Update: {
                    id?: number
                    name?: string
                    batch_number?: string | null
                    expiry_date?: string | null
                    stock_quantity?: number | null
                    unit_price?: number | null
                    created_at?: string | null
                }
                Relationships: []
            }
            pharmacy_dispensing: {
                Row: {
                    id: number
                    medicine_id: number | null
                    patient_id: string | null
                    prescribed_by: string | null
                    quantity: number
                    dispensed_at: string | null
                    dispensed_by: string | null
                }
                Insert: {
                    id?: number
                    medicine_id?: number | null
                    patient_id?: string | null
                    prescribed_by?: string | null
                    quantity: number
                    dispensed_at?: string | null
                    dispensed_by?: string | null
                }
                Update: {
                    id?: number
                    medicine_id?: number | null
                    patient_id?: string | null
                    prescribed_by?: string | null
                    quantity?: number
                    dispensed_at?: string | null
                    dispensed_by?: string | null
                }
                Relationships: []
            }
            lab_results: {
                Row: {
                    id: number
                    lab_request_id: string
                    patient_id: string
                    branch_id: string
                    test_name: string
                    result_value: string
                    unit: string | null
                    reference_range: string | null
                    performed_by: string | null
                    verified_by: string | null
                    verified_at: string | null
                    created_at: string | null
                }
                Insert: {
                    id?: number
                    lab_request_id: string
                    patient_id: string
                    branch_id: string
                    test_name: string
                    result_value: string
                    unit?: string | null
                    reference_range?: string | null
                    performed_by?: string | null
                    verified_by?: string | null
                    verified_at?: string | null
                    created_at?: string | null
                }
                Update: {
                    id?: number
                    lab_request_id?: string
                    patient_id?: string
                    branch_id?: string
                    test_name?: string
                    result_value?: string
                    unit?: string | null
                    reference_range?: string | null
                    performed_by?: string | null
                    verified_by?: string | null
                    verified_at?: string | null
                    created_at?: string | null
                }
                Relationships: []
            }
            patients: {
                Row: {
                    id: string
                    uhid: string
                    first_name: string
                    last_name: string
                    gender: string | null
                    date_of_birth: string | null
                    phone_number: string | null
                    email: string | null
                    address: string | null
                    blood_group: string | null
                    emergency_contact_name: string | null
                    emergency_contact_phone: string | null
                    created_at: string | null
                    updated_at: string | null
                }
                Insert: {
                    id?: string
                    uhid?: string
                    first_name: string
                    last_name: string
                    gender?: string | null
                    date_of_birth?: string | null
                    phone_number?: string | null
                    email?: string | null
                    address?: string | null
                    blood_group?: string | null
                    emergency_contact_name?: string | null
                    emergency_contact_phone?: string | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Update: {
                    id?: string
                    uhid?: string
                    first_name?: string
                    last_name?: string
                    gender?: string | null
                    date_of_birth?: string | null
                    phone_number?: string | null
                    email?: string | null
                    address?: string | null
                    blood_group?: string | null
                    emergency_contact_name?: string | null
                    emergency_contact_phone?: string | null
                    created_at?: string | null
                    updated_at?: string | null
                }
                Relationships: []
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            finalize_discharge: {
                Args: {
                    p_ipd_id: number
                    p_diagnosis_final?: string
                    p_hospital_course?: string
                    p_follow_up?: string
                    p_procedures?: string
                }
                Returns: undefined
            }
        }
        Enums: {
            app_role: "superadmin" | "admin" | "reception" | "doctor" | "nurse" | "lab" | "pharmacy" | "accounts"
        }
        CompositeTypes: {
            [_ in never]: never
        }
    }
}
