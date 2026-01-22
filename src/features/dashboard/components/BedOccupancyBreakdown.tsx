import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BedDouble } from "lucide-react";

interface BedOccupancyBreakdownProps {
    branchId: string;
}

interface WardOccupancy {
    name: string;
    occupied: number;
    total: number;
    occupancy_rate: number;
}

export function BedOccupancyBreakdown({ branchId }: BedOccupancyBreakdownProps) {
    const { data: occupancy, isLoading } = useQuery({
        queryKey: ['bed-occupancy', branchId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('beds')
                .select('ward_name, status, is_active')
                .eq('branch_id', branchId)
                .eq('is_active', true);

            if (error) throw error;

            // Group by ward
            const wardOccupancy = data.reduce((acc, bed) => {
                const wardName = bed.ward_name || 'General Ward';
                if (!acc[wardName]) {
                    acc[wardName] = { occupied: 0, total: 0 };
                }
                acc[wardName].total++;
                if (bed.status === 'occupied') {
                    acc[wardName].occupied++;
                }
                return acc;
            }, {} as Record<string, { occupied: number, total: number }>);

            return Object.entries(wardOccupancy).map(([name, stats]) => ({
                name,
                ...stats,
                occupancy_rate: stats.total > 0 ? ((stats.occupied / stats.total) * 100) : 0
            }));
        }
    });

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BedDouble className="w-5 h-5" />
                        Bed Occupancy by Ward
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-slate-500">Loading...</p>
                </CardContent>
            </Card>
        );
    }

    const totalOccupied = occupancy?.reduce((sum, ward) => sum + ward.occupied, 0) || 0;
    const totalBeds = occupancy?.reduce((sum, ward) => sum + ward.total, 0) || 0;
    const overallOccupancy = totalBeds > 0 ? ((totalOccupied / totalBeds) * 100).toFixed(1) : '0';

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <BedDouble className="w-5 h-5" />
                    Bed Occupancy by Ward
                </CardTitle>
                <p className="text-sm text-slate-500">
                    Overall: {totalOccupied}/{totalBeds} beds ({overallOccupancy}%)
                </p>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {occupancy && occupancy.length > 0 ? (
                        occupancy.map(ward => (
                            <div key={ward.name} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors">
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-slate-900">{ward.name}</p>
                                    <p className="text-xs text-slate-500">{ward.occupied} occupied, {ward.total - ward.occupied} available</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-sm font-medium text-slate-600">{ward.occupied}/{ward.total}</span>
                                    <Badge
                                        variant={
                                            ward.occupancy_rate >= 90 ? 'destructive' :
                                                ward.occupancy_rate >= 75 ? 'default' :
                                                    'secondary'
                                        }
                                        className="min-w-[60px] justify-center"
                                    >
                                        {ward.occupancy_rate.toFixed(0)}%
                                    </Badge>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-slate-500 text-center py-4">No bed data available</p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
