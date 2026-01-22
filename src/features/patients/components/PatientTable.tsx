import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Edit } from "lucide-react";
import { Patient } from "../types/patient.types";

interface PatientTableProps {
    data: Patient[];
    onView: (id: string) => void;
}

export function PatientTable({ data, onView }: PatientTableProps) {
    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>UHID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Age/Gender</TableHead>
                        <TableHead>Mobile</TableHead>
                        <TableHead>Last Visit</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.map((patient) => (
                        <TableRow key={patient.id}>
                            <TableCell className="font-medium">{patient.id}</TableCell>
                            <TableCell>{patient.fullName}</TableCell>
                            <TableCell>{patient.age} / {patient.gender}</TableCell>
                            <TableCell>{patient.mobileNumber}</TableCell>
                            <TableCell>{patient.lastVisitDate ? patient.lastVisitDate.toLocaleDateString() : 'N/A'}</TableCell>
                            <TableCell>
                                <Badge variant={patient.status === 'Active' ? 'default' : 'secondary'}>
                                    {patient.status}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                    <Button variant="ghost" size="icon" onClick={() => onView(patient.id)}>
                                        <Eye className="h-4 w-4" />
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
