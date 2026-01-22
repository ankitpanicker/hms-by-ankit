import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { TimelineEvent } from "@/types/hms";

export function usePatientTimeline(patientId: string | undefined) {
  return useQuery({
    queryKey: ["patient-timeline", patientId],
    queryFn: async () => {
      if (!patientId) return [];

      const events: TimelineEvent[] = [];

      // Fetch visits
      const { data: visits } = await supabase
        .from("visits")
        .select("*")
        .eq("patient_id", patientId)
        .is("deleted_at", null)
        .order("visit_date", { ascending: false });

      visits?.forEach((visit) => {
        events.push({
          id: visit.id,
          type: "visit",
          date: visit.visit_date || visit.created_at || "",
          title: `${visit.visit_type?.toUpperCase()} Visit`,
          description: visit.chief_complaint || undefined,
          status: visit.status || undefined,
          data: visit,
        });
      });

      // Fetch consultations
      const { data: consultations } = await supabase
        .from("consultations")
        .select("*")
        .eq("patient_id", patientId)
        .order("consultation_date", { ascending: false });

      consultations?.forEach((consultation) => {
        events.push({
          id: consultation.id,
          type: "consultation",
          date: consultation.consultation_date || consultation.created_at || "",
          title: "Consultation",
          description: consultation.diagnosis?.join(", ") || undefined,
          status: consultation.is_finalized ? "Finalized" : "Draft",
          data: consultation,
        });
      });

      // Fetch lab requests
      const { data: labRequests } = await supabase
        .from("lab_requests")
        .select("*")
        .eq("patient_id", patientId)
        .order("requested_at", { ascending: false });

      labRequests?.forEach((lab) => {
        events.push({
          id: lab.id,
          type: "lab",
          date: lab.requested_at || lab.created_at || "",
          title: "Lab Request",
          description: lab.clinical_notes || undefined,
          status: lab.status || undefined,
          data: lab,
        });
      });

      // Fetch prescriptions
      const { data: prescriptions } = await supabase
        .from("prescriptions")
        .select("*")
        .eq("patient_id", patientId)
        .order("prescription_date", { ascending: false });

      prescriptions?.forEach((prescription) => {
        events.push({
          id: prescription.id,
          type: "prescription",
          date: prescription.prescription_date || prescription.created_at || "",
          title: "Prescription",
          description: prescription.instructions || undefined,
          status: prescription.is_dispensed ? "Dispensed" : "Pending",
          data: prescription,
        });
      });

      // Fetch invoices
      const { data: invoices } = await supabase
        .from("invoices")
        .select("*")
        .eq("patient_id", patientId)
        .order("invoice_date", { ascending: false });

      invoices?.forEach((invoice) => {
        events.push({
          id: invoice.id,
          type: "invoice",
          date: invoice.invoice_date || invoice.created_at || "",
          title: `Invoice #${invoice.invoice_number}`,
          description: `₹${invoice.total_amount?.toFixed(2) || "0.00"}`,
          status: invoice.status || undefined,
          data: invoice,
        });
      });

      // Sort all events by date descending
      return events.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
    },
    enabled: !!patientId,
  });
}
