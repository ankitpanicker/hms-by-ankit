import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
    TrendingUp,
    ShieldCheck,
    AlertTriangle,
    Building,
    CreditCard,
    Activity,
    Users,
    BarChart3,
    CalendarDays
} from "lucide-react";
import { BedOccupancyBreakdown } from "./BedOccupancyBreakdown";
import { InsuranceClaimsSummary } from "./InsuranceClaimsSummary";
import { ComplianceMetrics } from "./ComplianceMetrics";
import { useAuthStore } from "@/stores/authStore";

export function AdminDashboard({ stats }: { stats: any }) {
    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Executive Summary Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16" />
                <div className="relative z-10">
                    <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">Command Center</h2>
                    <p className="text-slate-500 font-medium">Enterprise Governance & Financial Oversight</p>
                </div>
                <div className="flex items-center gap-3 relative z-10">
                    <div className="text-right hidden sm:block">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">System Pulse</p>
                        <div className="flex items-center gap-1.5 justify-end">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <p className="text-sm font-bold text-slate-700">Operational</p>
                        </div>
                    </div>
                    <Separator orientation="vertical" className="h-10 mx-2" />
                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                        <CalendarDays className="w-5 h-5 text-slate-400" />
                    </div>
                </div>
            </div>

            {/* Primary KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Total Revenue', value: '₹12.4M', trend: '+14%', icon: CreditCard, color: 'sky' },
                    { label: 'Audit Compliance', value: '99.2%', trend: 'Optimal', icon: ShieldCheck, color: 'emerald' },
                    { label: 'Active Admissions', value: stats?.ipd || '142', trend: '82% Occupancy', icon: Activity, color: 'indigo' },
                    { label: 'Patient Satisfaction', value: '4.8/5', trend: 'High', icon: Users, color: 'amber' }
                ].map((kpi) => (
                    <Card key={kpi.label} className="group hover:shadow-xl transition-all duration-300 border-none bg-white shadow-md rounded-2xl overflow-hidden">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">{kpi.label}</span>
                            <div className={`p-2 rounded-xl group-hover:scale-110 transition-transform bg-slate-50`}>
                                <kpi.icon className="w-4 h-4 text-slate-600" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black text-slate-900 tracking-tight">{kpi.value}</div>
                            <p className={`text-xs font-semibold mt-2 flex items-center ${kpi.trend.includes('+') || kpi.trend === 'Optimal' ? 'text-emerald-500' : 'text-slate-400'}`}>
                                {kpi.trend.includes('+') && <TrendingUp className="w-3 h-3 mr-1" />}
                                {kpi.trend}
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Financial & Operational Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Revenue Analytics */}
                <Card className="lg:col-span-2 border-none shadow-md overflow-hidden bg-white rounded-2xl">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-lg">Revenue Distribution</CardTitle>
                            <CardDescription>Departmental performance vs budgets</CardDescription>
                        </div>
                        <BarChart3 className="w-5 h-5 text-slate-300" />
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="space-y-6">
                            {[
                                { dept: 'Pharmacy', value: 85, color: 'bg-primary' },
                                { dept: 'OPD Consultations', value: 62, color: 'bg-indigo-500' },
                                { dept: 'Lab Services', value: 45, color: 'bg-emerald-500' },
                                { dept: 'In-Patient Care', value: 92, color: 'bg-rose-500' }
                            ].map(item => (
                                <div key={item.dept} className="space-y-2">
                                    <div className="flex justify-between text-xs font-bold text-slate-600 uppercase tracking-tighter">
                                        <span>{item.dept}</span>
                                        <span>{item.value}%</span>
                                    </div>
                                    <div className="w-full h-2.5 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                                        <div className={`h-full ${item.color} rounded-full transition-all duration-1000`} style={{ width: `${item.value}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Audit Compliance Ticker */}
                <Card className="border-none shadow-md bg-white rounded-2xl">
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5 text-emerald-500" /> Immutable Registry
                        </CardTitle>
                        <CardDescription>Real-time regulatory tracking</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-5">
                            {[
                                { user: 'Admin', action: 'Modified Invoice', time: '2m ago', status: 'Verifed' },
                                { user: 'Dr. Rahul', action: 'Signed Case Paper', time: '14m ago', status: 'Immutably Logged' },
                                { user: 'Reception', action: 'New Patient UHID-442', time: '28m ago', status: 'Secured' }
                            ].map((log, i) => (
                                <div key={i} className="flex gap-4 group">
                                    <div className="w-1.5 h-auto bg-slate-100 rounded-full relative">
                                        <div className="absolute top-0 left-0 w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1" />
                                    </div>
                                    <div className="flex-1 pb-4">
                                        <p className="text-sm font-bold text-slate-800">{log.action}</p>
                                        <p className="text-xs text-slate-500">{log.user} • {log.time}</p>
                                        <Badge variant="outline" className="mt-2 text-xs h-5 border-slate-100 bg-slate-50 text-slate-400 font-semibold uppercase py-0.5">
                                            {log.status}
                                        </Badge>
                                    </div>
                                </div>
                            ))}
                            <Button variant="ghost" className="w-full text-xs font-bold text-primary hover:bg-primary/5">View Full Audit Trail</Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Hospital-Grade Operational Metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <BedOccupancyBreakdown branchId={useAuthStore.getState().user?.branch_id || ''} />
                <InsuranceClaimsSummary branchId={useAuthStore.getState().user?.branch_id || ''} />
                <ComplianceMetrics branchId={useAuthStore.getState().user?.branch_id || ''} />
            </div>

            {/* Multi-Branch Cost Centers */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { name: 'Cost Center - West', location: 'Mumbai HQ', margin: '22%' },
                    { name: 'Cost Center - North', location: 'Delhi Ops', margin: '18%' },
                    { name: 'Cost Center - South', location: 'Bangalore Clinic', margin: '31%' }
                ].map(center => (
                    <div key={center.name} className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:border-primary/30 transition-all group">
                        <Building className="w-8 h-8 text-slate-200 mb-4 group-hover:text-primary transition-colors" />
                        <h4 className="text-sm font-bold text-slate-800">{center.name}</h4>
                        <p className="text-xs text-slate-500 mb-6">{center.location}</p>
                        <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Op. Margin</span>
                            <span className="text-base font-black text-emerald-600">{center.margin}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
