import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, AlertCircle, Thermometer, Activity } from "lucide-react";
import { format } from "date-fns";

interface LabAbnormalAlertsProps {
    doctorId: string;
}

interface LabAlert {
    id: string;
    test_name: string;
    result_value: string;
    normal_range: string;
    is_critical: boolean;
    created_at: string;
    patient: {
        first_name: string;
        last_name: string;
    };
}

export function LabAbnormalAlerts({ doctorId }: LabAbnormalAlertsProps) {
    const { data: alerts, isLoading } = useQuery({
        queryKey: ['lab-abnormal-alerts', doctorId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('lab_results')
                .select(`
          id,
          test_name,
          result_value,
          normal_range,
          is_abnormal,
          is_critical,
          created_at,
          patient:patients(first_name, last_name)
        `)
                .eq('doctor_id', doctorId)
                .eq('is_abnormal', true)
                .order('created_at', { ascending: false })
                .limit(10);

            if (error) throw error;
            return data as LabAlert[];
        }
    });

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-amber-600" />
                        Lab Abnormal Alerts
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-slate-500">Loading...</p>
                </CardContent>
            </Card>
        );
    }

    const criticalCount = alerts?.filter(a => a.is_critical).length || 0;
    const abnormalCount = alerts?.length || 0;

    return (
        <Card className={criticalCount > 0 ? 'border-red-200 bg-red-50/30' : ''}>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <AlertCircle className={criticalCount > 0 ? 'w-5 h-5 text-red-600' : 'w-5 h-5 text-amber-600'} />
                    Lab Abnormal Alerts
                    {criticalCount > 0 && (
                        <Badge variant="destructive" className="ml-auto">
                            {criticalCount} Critical
                        </Badge>
                    )}
                </CardTitle>
                <p className="text-sm text-slate-500">
                    {abnormalCount} abnormal result{abnormalCount !== 1 ? 's' : ''} requiring review
                </p>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    {alerts && alerts.length > 0 ? (
                        alerts.map(alert => (
                            <div
                                key={alert.id}
                                className={`p-3 rounded-lg border ${alert.is_critical
                                        ? 'border-red-200 bg-red-50'
                                        : 'border-amber-200 bg-amber-50'
                                    }`}
                            >
                                <div className="flex items-start justify-between mb-1">
                                    <p className="text-sm font-semibold text-slate-900">
                                        {alert.patient.first_name} {alert.patient.last_name}
                                    </p>
                                    {alert.is_critical && (
                                        <Badge variant="destructive" className="text-xs">
                                            CRITICAL
                                        </Badge>
                                    )}
                                </div>
                                <p className="text-sm text-slate-700 mb-1">
                                    <span className="font-medium">{alert.test_name}:</span>{' '}
                                    <span className="font-bold text-red-700">{alert.result_value}</span>
                                </p>
                                <p className="text-xs text-slate-600">
                                    Normal range: {alert.normal_range}
                                </p>
                                <p className="text-xs text-slate-500 mt-1">
                                    {format(new Date(alert.created_at), 'dd MMM yyyy, hh:mm a')}
                                </p>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-6">
                            <Activity className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
                            <p className="text-sm font-medium text-emerald-700">All lab results normal</p>
                            <p className="text-xs text-slate-500">No abnormal values to review</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
