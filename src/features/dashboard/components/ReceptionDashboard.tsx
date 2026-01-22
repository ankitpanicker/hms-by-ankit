import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    UserPlus,
    Receipt,
    Search,
    PhoneCall,
    Plus,
    ArrowRight,
    TrendingUp,
    Activity
} from "lucide-react";

export function ReceptionDashboard({ stats }: { stats: any }) {
    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Front Desk Operations</h2>
                    <p className="text-slate-500">Registration, Appointments & Daily Billing</p>
                </div>
                <div className="flex gap-3">
                    <Button className="shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90">
                        <Plus className="w-4 h-4 mr-2" /> New Registration
                    </Button>
                    <Button variant="outline" className="bg-white">
                        <Search className="w-4 h-4 mr-2" /> Search Patient
                    </Button>
                </div>
            </div>

            {/* Reception Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="glass-card bg-sky-50/50 border-none">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-sky-600">New Registrations</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-end justify-between">
                            <div className="text-3xl font-bold text-slate-900">{stats?.patients || '0'}</div>
                            <Badge className="mb-1 bg-emerald-100 text-emerald-700">Today</Badge>
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-card bg-amber-50/50 border-none">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-amber-600">Pending Billing</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-end justify-between">
                            <div className="text-3xl font-bold text-slate-900">14</div>
                            <Badge className="mb-1 bg-amber-100 text-amber-700">Action Required</Badge>
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-card bg-indigo-50/50 border-none">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-indigo-600">Appointments Today</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-end justify-between">
                            <div className="text-3xl font-bold text-slate-900">28</div>
                            <Badge className="mb-1 bg-indigo-100 text-indigo-700">65% Done</Badge>
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-card bg-emerald-50/50 border-none">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-emerald-600">Bed Availability</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-end justify-between">
                            <div className="text-3xl font-bold text-slate-900">142</div>
                            <Badge className="mb-1 bg-emerald-100 text-emerald-700">Ready</Badge>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="glass-card overflow-hidden">
                    <CardHeader className="bg-slate-50/50 border-b pb-4">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">Recent Registrations</CardTitle>
                            <Button variant="ghost" size="sm" className="text-primary">View All <ArrowRight className="w-3 h-3 ml-1" /></Button>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="divide-y">
                            {[
                                { name: 'Ananya Verma', uhid: 'UHID-2026-0012', time: '5 mins ago', type: 'OPD' },
                                { name: 'Sameer Khan', uhid: 'UHID-2026-0011', time: '12 mins ago', type: 'Emergency' },
                                { name: 'John Doe', uhid: 'UHID-2026-0010', time: '25 mins ago', type: 'IPD' }
                            ].map((p) => (
                                <div key={p.uhid} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                                            {p.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-slate-900">{p.name}</p>
                                            <p className="text-xs text-slate-500">{p.uhid}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <Badge variant="outline" className="mb-1 px-1.5 h-5 text-xs uppercase border-slate-200">{p.type}</Badge>
                                        <p className="text-xs text-slate-400">{p.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    <Card className="glass-card border-none bg-gradient-to-br from-primary to-indigo-600 text-white">
                        <CardContent className="pt-6">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="p-3 rounded-2xl bg-white/20 backdrop-blur-lg">
                                    <TrendingUp className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-white/80">Daily Collection</p>
                                    <h3 className="text-3xl font-bold text-white">₹42,150</h3>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-medium">
                                    <span>Target Collection</span>
                                    <span>₹50,000</span>
                                </div>
                                <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                                    <div className="h-full bg-white rounded-full" style={{ width: '84%' }} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="glass-card">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm flex items-center gap-2">
                                <PhoneCall className="w-4 h-4 text-primary" /> Enquiry Queue
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-slate-600">
                            <p className="mb-4">4 unanswered enquiries from website portal.</p>
                            <Button variant="secondary" className="w-full">Open Portal</Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
