import { supabase } from "@/integrations/supabase/client";

export interface Medicine {
    id: number;
    name: string;
    batch_number: string;
    expiry_date: string;
    stock_quantity: number;
    unit_price: number;
}

export interface DispensingRecord {
    id: number;
    medicine_id: number;
    patient_id: string;
    quantity: number;
    dispensed_at: string;
    medicine?: {
        name: string;
    };
}

export const pharmacyService = {
    async getInventory() {
        const { data, error } = await supabase
            .from('pharmacy_medicines')
            .select('*')
            .order('name');

        if (error) throw error;
        return data as Medicine[];
    },

    async dispenseMedicine(record: Omit<DispensingRecord, 'id' | 'dispensed_at'>) {
        const { data: { user } } = await supabase.auth.getUser();

        const { data, error } = await supabase
            .from('pharmacy_dispensing')
            .insert({
                ...record,
                dispensed_by: user?.id,
                dispensed_at: new Date().toISOString()
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async updateStock(medicineId: number, quantity: number) {
        const { error } = await supabase
            .from('pharmacy_medicines')
            .update({ stock_quantity: quantity })
            .eq('id', medicineId);

        if (error) throw error;
    }
};
