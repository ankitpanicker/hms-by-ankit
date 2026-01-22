import { supabase } from "@/integrations/supabase/client";
import { Ward, BedWithWard } from "@/types/hms";

export const wardService = {
    async getWards() {
        const { data, error } = await supabase
            .from("wards")
            .select("*")
            .order("name");

        if (error) throw error;
        return data as Ward[];
    },

    async getBedsByWard(wardId: number) {
        const { data, error } = await supabase
            .from("beds")
            .select("*, ward:wards(*)") // Join with wards
            .eq("ward_id", wardId)
            .order("bed_number");

        if (error) throw error;
        return data as unknown as BedWithWard[];
    },

    async getAllBeds() {
        const { data, error } = await supabase
            .from("beds")
            .select("*, ward:wards(*)")
            .order("ward_id");

        if (error) throw error;
        return data as unknown as BedWithWard[];
    },

    async getAvailableBeds() {
        const { data, error } = await supabase
            .from("beds")
            .select("*, ward:wards(*)")
            .eq("status", "Available");

        if (error) throw error;
        return data as unknown as BedWithWard[];
    }
};
