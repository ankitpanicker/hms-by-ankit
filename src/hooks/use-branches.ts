import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Branch } from "@/types/hms";

const BRANCHES_QUERY_KEY = "branches";

export function useBranches() {
  return useQuery({
    queryKey: [BRANCHES_QUERY_KEY],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("branches")
        .select("*")
        .is("deleted_at", null)
        .eq("is_active", true)
        .order("name", { ascending: true });

      if (error) throw error;
      return data as Branch[];
    },
  });
}

export function useBranch(branchId: string | undefined) {
  return useQuery({
    queryKey: [BRANCHES_QUERY_KEY, branchId],
    queryFn: async () => {
      if (!branchId) return null;

      const { data, error } = await supabase
        .from("branches")
        .select("*")
        .eq("id", branchId)
        .maybeSingle();

      if (error) throw error;
      return data as Branch | null;
    },
    enabled: !!branchId,
  });
}
