// Hospital Management System Types
import type { Database } from "@/integrations/supabase/types";

// Database row types
export type Patient = Database["public"]["Tables"]["patients"]["Row"];
export type PatientInsert = Database["public"]["Tables"]["patients"]["Insert"];
export type PatientUpdate = Database["public"]["Tables"]["patients"]["Update"];

export type Branch = Database["public"]["Tables"]["branches"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type UserRoleRow =
  Database["public"]["Tables"]["user_roles"]["Row"];




export type Visit = Database["public"]["Tables"]["visits"]["Row"];
export type VisitInsert = Database["public"]["Tables"]["visits"]["Insert"];

export type Appointment = Database["public"]["Tables"]["appointments"]["Row"];
export type Consultation = Database["public"]["Tables"]["consultations"]["Row"];
export type Prescription = Database["public"]["Tables"]["prescriptions"]["Row"];
export type LabRequest = Database["public"]["Tables"]["lab_requests"]["Row"];
export type LabResult = Database["public"]["Tables"]["lab_results"]["Row"];
export type Invoice = Database["public"]["Tables"]["invoices"]["Row"];
export type Payment = Database["public"]["Tables"]["payments"]["Row"];
export type AuditLog = Database["public"]["Tables"]["audit_logs"]["Row"];
export type Ward = Database["public"]["Tables"]["wards"]["Row"]; // New Table

// Extended Bed Type to include Ward info
export interface BedWithWard extends Database["public"]["Tables"]["beds"]["Row"] {
  ward?: Ward;
}

// Enum types
export type AppRole = Database["public"]["Enums"]["app_role"];
export type VisitType = Database["public"]["Enums"]["visit_type"];
export type GenderType = Database["public"]["Enums"]["gender_type"];
export type AppointmentStatus = Database["public"]["Enums"]["appointment_status"];
export type LabStatus = Database["public"]["Enums"]["lab_status"];
export type InvoiceStatus = Database["public"]["Enums"]["invoice_status"];
export type PaymentMethod = Database["public"]["Enums"]["payment_method"];
export type AuditAction = Database["public"]["Enums"]["audit_action"];

// Extended types with relations
export interface PatientWithBranch extends Patient {
  branches?: Branch | null;
}

export interface VisitWithRelations extends Visit {
  patients?: Patient | null;
  branches?: Branch | null;
  profiles?: Profile | null;
}

export interface AppointmentWithRelations extends Appointment {
  patients?: Patient | null;
  profiles?: Profile | null;
}

export interface ConsultationWithRelations extends Consultation {
  patients?: Patient | null;
  visits?: Visit | null;
  profiles?: Profile | null;
}

// Timeline event for patient history
export interface TimelineEvent {
  id: string;
  type: 'visit' | 'consultation' | 'lab' | 'prescription' | 'invoice';
  date: string;
  title: string;
  description?: string;
  status?: string;
  data: Visit | Consultation | LabRequest | Prescription | Invoice;
}

// Form data types
export interface PatientFormData {
  first_name: string;
  last_name?: string;
  date_of_birth?: string;
  gender?: GenderType;
  blood_group?: string;
  phone: string;
  alternate_phone?: string;
  email?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  emergency_contact_relation?: string;
  allergies?: string[];
  chronic_conditions?: string[];
  insurance_provider?: string;
  insurance_policy_number?: string;
}

// Search and filter types
export interface PatientSearchFilters {
  search?: string;
  gender?: GenderType;
  branch_id?: string;
  is_active?: boolean;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}
