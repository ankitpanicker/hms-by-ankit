import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FileText, Clock, CheckCircle, XCircle } from "lucide-react";
import { format, differenceInDays } from "date-fns";

interface InsuranceClaimsSummaryProps {
    branchId: string;
}

interface ClaimSummary {
    pending: number;
    approved: number;
    rejected: number;
    aging: {
        '0-7': number;
        '8-15': number;
        '16-30': number;
        '30+': number;
    };
}

export function InsuranceClaimsSummary({ branchId }: InsuranceClaimsSummaryProps) {
    const { data: claims, isLoading } = useQuery({
        queryKey: ['insurance-claims', branchId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('insurance_claims')
                .select('status, created_at, claim_amount')
                .eq('branch_id', branchId);

            if (error) throw error;

            const summary: ClaimSummary = {
                pending: 0,
                approved: 0,
                rejected: 0,
                aging: {
                    '0-7': 0,
                    '8-15': 0,
                    '16-30': 0,
                    '30+': 0
                }
            };

            // Count by status
            data.forEach(claim => {
                if (claim.status === 'pending') summary.pending++;
                else if (claim.status === 'approved') summary.approved++;
                else if (claim.status === 'rejected') summary.rejected++;
            });

            // Calculate aging for pending claims
            const now = new Date();
            data
                .filter(c => c.status === 'pending')
                .forEach(claim => {
                    const days = differenceInDays(now, new Date(claim.created_at));
                    if (days <= 7) summary.aging['0-7']++;
                    else if (days <= 15) summary.aging['8-15']++;
                    else if (days <= 30) summary.aging['16-30']++;
                    else summary.aging['30+']++;
                });

            return summary;
        }
    });

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        Insurance Claims
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-slate-500">Loading...</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Insurance Claims
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-3 rounded-lg bg-amber-50 border border-amber-200">
                        <Clock className="w-5 h-5 text-amber-600 mx-auto mb-1" />
                        <p className="text-2xl font-bold text-amber-600">{claims?.pending || 0}</p>
                        <p className="text-xs text-amber-700 font-medium">Pending</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                        <CheckCircle className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                        <p className="text-2xl font-bold text-emerald-600">{claims?.approved || 0}</p>
                        <p className="text-xs text-emerald-700 font-medium">Approved</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-red-50 border border-red-200">
                        <XCircle className="w-5 h-5 text-red-600 mx-auto mb-1" />
                        <p className="text-2xl font-bold text-red-600">{claims?.rejected || 0}</p>
                        <p className="text-xs text-red-700 font-medium">Rejected</p>
                    </div>
                </div>

                {claims && claims.pending > 0 && (
                    <>
                        <Separator className="my-4" />
                        <div>
                            <p className="text-xs font-semibold text-slate-600 mb-3">Aging Analysis (Pending Claims)</p>
                            <div className="space-y-2">
                                {Object.entries(claims.aging).map(([range, count]) => (
                                    <div key={range} className="flex items-center justify-between text-sm">
                                        <span className="text-slate-600">{range} days</span>
                                        <Badge
                                            variant={range === '30+' ? 'destructive' : 'outline'}
                                            className="min-w-[40px] justify-center"
                                        >
                                            {count}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}

                {claims && claims.pending === 0 && claims.approved === 0 && claims.rejected === 0 && (
                    <p className="text-sm text-slate-500 text-center py-4">No insurance claims data</p>
                )}
            </CardContent>
        </Card>
    );
}
