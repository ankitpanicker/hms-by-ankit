import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { labService, LabRequest } from "@/services/labService";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FlaskConical, Beaker, CheckCircle2, Clock, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";

export default function LabDashboard() {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState("");

    const { data: requests, isLoading } = useQuery({
        queryKey: ['lab_requests'],
        queryFn: labService.getRequests
    });

    const statusMutation = useMutation({
        mutationFn: ({ id, status }: { id: string, status: LabRequest['status'] }) =>
            labService.updateStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['lab_requests'] });
            toast({ title: "Status Updated", description: "Request status has been updated successfully." });
        }
    });

    const filteredRequests = requests?.filter(r =>
        r.patient?.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.patient?.uhid.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.request_number.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'requested': return <Badge variant="secondary" className="bg-blue-100 text-blue-700">Requested</Badge>;
            case 'sample_collected': return <Badge variant="secondary" className="bg-amber-100 text-amber-700">Sample Collected</Badge>;
            case 'processing': return <Badge variant="secondary" className="bg-purple-100 text-purple-700">Processing</Badge>;
            case 'completed': return <Badge variant="secondary" className="bg-green-100 text-green-700">Completed</Badge>;
            case 'cancelled': return <Badge variant="destructive">Cancelled</Badge>;
            default: return <Badge variant="outline">{status}</Badge>;
        }
    };

    if (isLoading) {
        return <div className="p-8 text-center text-muted-foreground">Loading lab requests...</div>;
    }

    return (
        <div className="container mx-auto py-8 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Laboratory Dashboard</h1>
                    <p className="text-slate-500">Manage patient test requests and results.</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="Search UHID, Name, or Ref #"
                            className="pl-9 w-[300px]"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="grid md:grid-cols-4 gap-4">
                <Card className="bg-blue-50/50 border-blue-100">
                    <CardHeader className="py-4">
                        <CardDescription className="text-blue-600 font-medium">Requested</CardDescription>
                        <CardTitle className="text-2xl">{requests?.filter(r => r.status === 'requested').length}</CardTitle>
                    </CardHeader>
                </Card>
                <Card className="bg-amber-50/50 border-amber-100">
                    <CardHeader className="py-4">
                        <CardDescription className="text-amber-600 font-medium">Processing</CardDescription>
                        <CardTitle className="text-2xl">{requests?.filter(r => r.status === 'processing' || r.status === 'sample_collected').length}</CardTitle>
                    </CardHeader>
                </Card>
                <Card className="bg-green-50/50 border-green-100">
                    <CardHeader className="py-4">
                        <CardDescription className="text-green-600 font-medium">Completed Today</CardDescription>
                        <CardTitle className="text-2xl">{requests?.filter(r => r.status === 'completed').length}</CardTitle>
                    </CardHeader>
                </Card>
                <Card className="bg-slate-50/50 border-slate-100">
                    <CardHeader className="py-4">
                        <CardDescription className="text-slate-600 font-medium">Quick Stats</CardDescription>
                        <CardTitle className="text-sm">98% TAT Compliance</CardTitle>
                    </CardHeader>
                </Card>
            </div>

            <Card className="shadow-sm">
                <CardHeader>
                    <CardTitle className="text-lg">Recent Requests</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50">
                                <TableHead>Request #</TableHead>
                                <TableHead>Patient</TableHead>
                                <TableHead>Tests</TableHead>
                                <TableHead>Priority</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredRequests?.map((req) => (
                                <TableRow key={req.id}>
                                    <TableCell className="font-medium">{req.request_number}</TableCell>
                                    <TableCell>
                                        <div className="font-medium text-slate-800">{req.patient?.first_name} {req.patient?.last_name}</div>
                                        <div className="text-xs text-slate-500">{req.patient?.uhid}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm truncate max-w-[200px]">
                                            {Array.isArray(req.tests) ? req.tests.map((t: any) => t.name || t).join(", ") : "View Details"}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={`capitalize ${req.priority === 'stat' ? 'border-red-500 text-red-600' : ''}`}>
                                            {req.priority}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{getStatusBadge(req.status)}</TableCell>
                                    <TableCell className="text-right space-x-2">
                                        {req.status === 'requested' && (
                                            <Button size="sm" variant="outline" className="border-amber-200 text-amber-700 hover:bg-amber-50"
                                                onClick={() => statusMutation.mutate({ id: req.id, status: 'sample_collected' })}
                                            >
                                                Collect Sample
                                            </Button>
                                        )}
                                        {req.status === 'sample_collected' && (
                                            <Button size="sm" variant="outline" className="border-purple-200 text-purple-700 hover:bg-purple-50"
                                                onClick={() => statusMutation.mutate({ id: req.id, status: 'processing' })}
                                            >
                                                Start Processing
                                            </Button>
                                        )}
                                        {req.status === 'processing' && (
                                            <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700"
                                                onClick={() => toast({ title: "Result Entry", description: "Navigating to result entry for " + req.request_number })}
                                            >
                                                Enter Results
                                            </Button>
                                        )}
                                        {req.status === 'completed' && (
                                            <Button size="sm" variant="ghost" className="text-green-600 hover:text-green-700 hover:bg-green-50">
                                                <CheckCircle2 className="h-4 w-4 mr-1" /> View Result
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filteredRequests?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center text-slate-500">
                                        No matching requests found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
