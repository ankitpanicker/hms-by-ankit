import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Activity } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

export default function IPDList() {
    const navigate = useNavigate();

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Inpatient Department</h2>
                    <p className="text-muted-foreground">Manage admissions, bed allocation, and discharge.</p>
                </div>
                <Button onClick={() => navigate("/ipd/new")}>
                    <Plus className="mr-2 h-4 w-4" /> New Admission
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Occupied Beds</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">42</div>
                        <p className="text-xs text-muted-foreground">+3 from yesterday</p>
                    </CardContent>
                </Card>
                <Card className="border-l-4 border-l-red-500">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">ICU Patients</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">8</div>
                        <p className="text-xs text-muted-foreground">4 on Ventilators</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Available Beds</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">58</div>
                        <p className="text-xs text-muted-foreground">General: 20 | Private: 38</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Current Inpatients</CardTitle>
                    <div className="flex gap-2">
                        <Badge variant="outline" className="flex items-center gap-1">
                            <Activity className="h-3 w-3" /> Critical
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Patient</TableHead>
                                <TableHead>Ward/Bed</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Dr. Assigned</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {/* In real app, this would be iterated from useQuery data */}
                            <TableRow className="bg-red-50/30">
                                <TableCell className="font-medium">
                                    <div className="flex items-center gap-2">
                                        Ramesh Kumar
                                        <Badge variant="destructive" className="h-5 text-xs">CRITICAL</Badge>
                                    </div>
                                </TableCell>
                                <TableCell>ICU - B101 (Ventilator)</TableCell>
                                <TableCell><Badge>Admitted</Badge></TableCell>
                                <TableCell>Dr. Gupta</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="sm">View</Button>
                                </TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell className="font-medium">Sunita Devi</TableCell>
                                <TableCell>General - Ward 4</TableCell>
                                <TableCell><Badge variant="secondary">Admitted</Badge></TableCell>
                                <TableCell>Dr. Verma</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="sm">View</Button>
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
