import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    BedDouble,
    Activity,
    ClipboardCheck,
    AlertCircle,
    Thermometer,
    Droplets,
    Bell
} from "lucide-react";

export function NursingDashboard({ stats }: { stats: any }) {
    return (
        <div className="space-y-8 animate-in zoom-in-95 duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Ward Management</h2>
                    <p className="text-slate-500">In-Patient Care & Active Monitoring</p>
                </div>
                <div className="flex gap-2">
                    <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">
                        <Activity className="w-3 h-3 mr-1" /> All Vitals Synchronized
                    </Badge>
                    <Button variant="ghost" size="icon" className="relative text-slate-400">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full" />
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="glass-card border-none bg-blue-500 text-white">
                    <CardContent className="pt-6">
                        <p className="text-xs font-bold uppercase text-blue-100 mb-1">Ward Occupancy</p>
                        <h3 className="text-3xl font-bold">88%</h3>
                        <p className="text-xs mt-2 text-blue-100 flex items-center">
                            <BedDouble className="w-3 h-3 mr-1" /> 22/25 Beds Occupied
                        </p>
                    </CardContent>
                </Card>

                <Card className="glass-card shadow-sm border-slate-200">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold text-slate-500">Critical Alerts</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">02</div>
                        <p className="text-xs text-slate-400 mt-1">Bed 12-A, ICU-4</p>
                    </CardContent>
                </Card>

                <Card className="glass-card shadow-sm border-slate-200">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold text-slate-500">Medications Due</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-indigo-600">08</div>
                        <p className="text-xs text-slate-400 mt-1">Next round: 12:00 PM</p>
                    </CardContent>
                </Card>

                <Card className="glass-card shadow-sm border-slate-200">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold text-slate-500">New Admissions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-emerald-600">03</div>
                        <p className="text-xs text-slate-400 mt-1">In-Transit from OPD</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 glass-card">
                    <CardHeader>
                        <CardTitle>Active Ward: General Ward A</CardTitle>
                        <CardDescription>Real-time patient status overview</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {[
                                { bed: '101-A', name: 'Vikram Singh', vitals: 'Stable', pulse: '72', temp: '98.6', status: 'Routine' },
                                { bed: '101-B', name: 'Priya Reddy', vitals: 'Monitoring', pulse: '98', temp: '101.2', status: 'Critical' },
                                { bed: '102-A', name: 'Amitabh J.', vitals: 'Stable', pulse: '65', temp: '97.4', status: 'Discharge' },
                                { bed: '102-B', name: 'Zoya K.', vitals: 'Stable', pulse: '80', temp: '98.2', status: 'Routine' }
                            ].map((p) => (
                                <div key={p.bed} className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border border-slate-100 hover:border-primary/20 transition-all">
                                    <div className="flex items-center gap-4">
                                        <div className="px-3 py-1 bg-slate-100 rounded text-xs font-bold text-slate-500">{p.bed}</div>
                                        <div>
                                            <p className="font-bold text-slate-900">{p.name}</p>
                                            <div className="flex items-center gap-3 mt-1">
                                                <span className="text-xs flex items-center text-slate-400"><Activity className="w-2 h-2 mr-1" /> {p.pulse} BPM</span>
                                                <span className="text-xs flex items-center text-slate-400"><Thermometer className="w-2 h-2 mr-1" /> {p.temp} F</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <Badge variant="outline" className={p.status === 'Critical' ? 'border-red-200 text-red-700 bg-red-50 px-2' : 'px-2'}>
                                            {p.status}
                                        </Badge>
                                        <Button size="sm" variant="ghost" className="text-primary h-8 w-8 p-0">
                                            <ClipboardCheck className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-card h-fit">
                    <CardHeader>
                        <CardTitle className="text-lg">Shift Handover</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100">
                            <p className="text-xs font-bold text-indigo-700 mb-1">Nursing Note</p>
                            <p className="text-xs text-indigo-900 leading-relaxed italic">
                                "Bed 101-B requires IV paracetamol if temp rises above 101F. Vitals checked at 11:30 AM."
                            </p>
                        </div>
                        <Button className="w-full bg-indigo-600 hover:bg-indigo-700">Add Handover Note</Button>
                        <Separator />
                        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                            <span>Current Nurse</span>
                            <span>Sr. Martha G.</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
