import { supabase } from "@/integrations/supabase/client";
import { Json } from "@/integrations/supabase/types";

export interface LabRequest {
    id: string;
    request_number: string;
    patient_id: string;
    ordered_by: string;
    status: 'requested' | 'sample_collected' | 'processing' | 'completed' | 'cancelled';
    tests: Json;
    clinical_notes?: string;
    priority: 'routine' | 'urgent' | 'stat';
    requested_at: string;
    patient?: {
        first_name: string;
        last_name: string;
        uhid: string;
    };
}

export const labService = {
    async getRequests() {
        const { data, error } = await supabase
            .from('lab_requests')
            .select('*, patient:patients(first_name, last_name, uhid)')
            .order('requested_at', { ascending: false });

        if (error) throw error;
        return data as unknown as LabRequest[];
    },

    async updateStatus(requestId: string, status: LabRequest['status']) {
        const { error } = await supabase
            .from('lab_requests')
            .update({ status, updated_at: new Date().toISOString() })
            .eq('id', requestId);

        if (error) throw error;
    },

    async submitResult(requestId: string, results: { test_name: string, value: string, unit: string }[]) {
        // In a real app, this would insert into lab_results table
        // For simplicity in MVP, we might update the request status to completed
        // and log the results in a JSON field if the schema allows, 
        // but here we'll follow the requested flow: Result locked after verification.

        const { error: reqError } = await supabase
            .from('lab_requests')
            .update({ status: 'completed', updated_at: new Date().toISOString() })
            .eq('id', requestId);

        if (reqError) throw reqError;

        // Insert individual results
        const { data: { user } } = await supabase.auth.getUser();
        const resultsToInsert = results.map(r => ({
            lab_request_id: requestId,
            patient_id: 'pending', // Would fetch patient_id linked to request
            branch_id: 'HQ', // Default
            test_name: r.test_name,
            result_value: r.value,
            unit: r.unit,
            performed_by: user?.id,
            verified_by: user?.id,
            verified_at: new Date().toISOString()
        }));

        // We need to fetch patient_id and branch_id from the request first
        const { data: request } = await supabase
            .from('lab_requests')
            .select('patient_id, branch_id')
            .eq('id', requestId)
            .single();

        if (request) {
            const finalResults = resultsToInsert.map(r => ({
                ...r,
                patient_id: request.patient_id,
                branch_id: request.branch_id
            }));

            const { error: resError } = await supabase.from('lab_results').insert(finalResults);
            if (resError) throw resError;
        }
    }
};
