import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Clock, AlertCircle } from "lucide-react";
import { format, differenceInMinutes } from "date-fns";

interface OPDQueueDetailedProps {
    doctorId: string;
}

interface QueuePatient {
    id: string;
    token_number: string;
    patient: {
        first_name: string;
        last_name: string;
        date_of_birth: string;
    };
    visit_date: string;
    status: string;
    chief_complaint: string;
    is_follow_up: boolean;
    created_at: string;
}

export function OPDQueueDetailed({ doctorId }: OPDQueueDetailedProps) {
    const today = format(new Date(), 'yyyy-MM-dd');

    const { data: queue, isLoading } = useQuery({
        queryKey: ['opd-queue', doctorId, today],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('opd_admissions')
                .select(`
          id,
          token_number,
          visit_date,
          status,
          chief_complaint,
          is_follow_up,
          created_at,
          patient:patients(first_name, last_name, date_of_birth)
        `)
                .eq('doctor_id', doctorId)
                .eq('visit_date', today)
                .in('status', ['Waiting', 'In-Progress'])
                .order('token_number', { ascending: true });

            if (error) throw error;
            return data as QueuePatient[];
        }
    });

    const calculateAge = (dob: string) => {
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    const calculateWaitTime = (createdAt: string) => {
        return differenceInMinutes(new Date(), new Date(createdAt));
    };

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        OPD Queue
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-slate-500">Loading...</p>
                </CardContent>
            </Card>
        );
    }

    const waitingCount = queue?.filter(p => p.status === 'Waiting').length || 0;
    const inProgressCount = queue?.filter(p => p.status === 'In-Progress').length || 0;
    const longWaitCount = queue?.filter(p => calculateWaitTime(p.created_at) > 30).length || 0;

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        OPD Queue
                    </CardTitle>
                    <div className="flex gap-2">
                        <Badge variant="secondary">{waitingCount} Waiting</Badge>
                        {longWaitCount > 0 && (
                            <Badge variant="destructive" className="flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" />
                                {longWaitCount} &gt;30 min
                            </Badge>
                        )}
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    {queue && queue.length > 0 ? (
                        queue.map(patient => {
                            const waitTime = calculateWaitTime(patient.created_at);
                            const isLongWait = waitTime > 30;

                            return (
                                <div
                                    key={patient.id}
                                    className={`p-3 rounded-lg border ${isLongWait ? 'border-red-200 bg-red-50' :
                                            patient.status === 'In-Progress' ? 'border-primary bg-primary/5' :
                                                'border-slate-200 hover:bg-slate-50'
                                        } transition-colors`}
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex items-center gap-3">
                                            <div className="px-2 py-1 bg-primary text-white rounded text-sm font-bold">
                                                #{patient.token_number}
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900">
                                                    {patient.patient.first_name} {patient.patient.last_name}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {calculateAge(patient.patient.date_of_birth)}Y • {patient.is_follow_up ? 'Follow-up' : 'New Patient'}
                                                </p>
                                            </div>
                                        </div>
                                        <Badge variant={patient.status === 'In-Progress' ? 'default' : 'secondary'}>
                                            {patient.status}
                                        </Badge>
                                    </div>

                                    {patient.chief_complaint && (
                                        <p className="text-xs text-slate-600 mb-2">
                                            <span className="font-medium">Chief Complaint:</span> {patient.chief_complaint}
                                        </p>
                                    )}

                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <Clock className="w-3 h-3" />
                                        <span className={isLongWait ? 'text-red-600 font-semibold' : ''}>
                                            Waiting: {waitTime} min
                                        </span>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="text-center py-6">
                            <Users className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                            <p className="text-sm font-medium text-slate-500">No patients in queue</p>
                            <p className="text-xs text-slate-400">All consultations completed</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
