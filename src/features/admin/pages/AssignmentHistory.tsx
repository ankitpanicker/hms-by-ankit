import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const mockAssignments = [
    { id: 1, type: "Doctor", name: "Dr. Rajesh", assigned_to: "Ward A", start: "2026-01-20 08:00", end: "2026-01-20 16:00", status: "Completed" },
    { id: 2, type: "Nurse", name: "Nurse Sarah", assigned_to: "ICU Bed 4", start: "2026-01-21 08:00", end: null, status: "Active" },
    { id: 3, type: "Staff", name: "John Doe", assigned_to: "Cleaning Floor 2", start: "2026-01-21 09:00", end: null, status: "Active" },
];

export default function AssignmentHistory() {
    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Assignment History</h2>
                <p className="text-muted-foreground">Immutable audit log of all staff assignments.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Assignments</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Entity Type</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Assigned To</TableHead>
                                <TableHead>Start Time</TableHead>
                                <TableHead>End Time</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {mockAssignments.map((assignment) => (
                                <TableRow key={assignment.id}>
                                    <TableCell className="font-medium">{assignment.type}</TableCell>
                                    <TableCell>{assignment.name}</TableCell>
                                    <TableCell>{assignment.assigned_to}</TableCell>
                                    <TableCell>{assignment.start}</TableCell>
                                    <TableCell>{assignment.end || "-"}</TableCell>
                                    <TableCell>
                                        <Badge variant={assignment.status === "Active" ? "default" : "secondary"}>
                                            {assignment.status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
