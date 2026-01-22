import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Stethoscope,
    Users,
    Calendar,
    Clock,
    AlertCircle,
    ClipboardList
} from "lucide-react";
import { LabAbnormalAlerts } from "./LabAbnormalAlerts";
import { OPDQueueDetailed } from "./OPDQueueDetailed";
import { useAuthStore } from "@/stores/authStore";

export function DoctorDashboard({ stats }: { stats: any }) {
    return (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Clinical Portal</h2>
                    <p className="text-slate-500">Managed Care & Consultant Workflow</p>
                </div>
                <div className="flex gap-2">
                    <Badge className="bg-primary/10 text-primary border-primary/20">
                        <Clock className="w-3 h-3 mr-1" /> Shift: 09:00 AM - 05:00 PM
                    </Badge>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="medical-gradient border-none shadow-md">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-primary text-white">
                                <Users className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-600">OPD Queue</p>
                                <h3 className="text-3xl font-bold text-slate-900">{stats?.opd || '0'}</h3>
                            </div>
                        </div>
                        <p className="text-xs text-slate-500 mt-4 flex items-center">
                            <AlertCircle className="w-3 h-3 mr-1 text-amber-500" /> 2 patients waiting &gt; 30 mins
                        </p>
                    </CardContent>
                </Card>

                <Card className="medical-gradient border-none shadow-md">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-secondary text-white">
                                <Calendar className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-600">Appointments</p>
                                <h3 className="text-3xl font-bold text-slate-900">12</h3>
                            </div>
                        </div>
                        <p className="text-xs text-slate-500 mt-4">8 completed, 4 remaining</p>
                    </CardContent>
                </Card>

                <Card className="medical-gradient border-none shadow-md">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-indigo-500 text-white">
                                <Stethoscope className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-600">In-Patients (IPD)</p>
                                <h3 className="text-3xl font-bold text-slate-900">{stats?.ipd || '0'}</h3>
                            </div>
                        </div>
                        <p className="text-xs text-slate-500 mt-4">3 pending rounds</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 glass-card">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Upcoming Appointments</CardTitle>
                            <CardDescription>Scheduled for today, 21 Jan 2026</CardDescription>
                        </div>
                        <Button variant="outline" size="sm">View Full Schedule</Button>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {[
                                { time: '10:30 AM', patient: 'Rahul Sharma', age: '42', type: 'Follow-up', status: 'Ready' },
                                { time: '11:00 AM', patient: 'Priya Patel', age: '29', type: 'New Patient', status: 'Waiting' },
                                { time: '11:30 AM', patient: 'Amit Singh', age: '55', type: 'Follow-up', status: 'In-Transit' }
                            ].map((apt, i) => (
                                <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="text-sm font-bold text-primary w-20">{apt.time}</div>
                                        <div>
                                            <p className="font-semibold text-slate-900">{apt.patient}</p>
                                            <p className="text-xs text-slate-500">{apt.age}Y • {apt.type}</p>
                                        </div>
                                    </div>
                                    <Badge variant={apt.status === 'Ready' ? 'default' : 'secondary'} className="rounded-md">
                                        {apt.status}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-card">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ClipboardList className="w-5 h-5 text-primary" /> Recent Tasks
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-start gap-3">
                            <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                            <div className="text-sm">
                                <p className="font-medium text-slate-800">Sign Discharge Summary</p>
                                <p className="text-xs text-slate-500">Patient: Vikram Mehta (IPD-442)</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                            <div className="text-sm">
                                <p className="font-medium text-slate-800">Review Lab Results</p>
                                <p className="text-xs text-slate-500">CBC/Widal for Sneha Rao</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                            <div className="text-sm text-slate-400">
                                <p className="font-medium line-through">Consultation: Rajat Gupta</p>
                                <p className="text-xs italic">Completed at 10:15 AM</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Hospital-Grade Clinical Tools */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <OPDQueueDetailed doctorId={useAuthStore.getState().user?.id || ''} />
                <LabAbnormalAlerts doctorId={useAuthStore.getState().user?.id || ''} />
            </div>
        </div>
    );
}

// Dummy Button since I'm in a standalone file
import { Button } from "@/components/ui/button";
