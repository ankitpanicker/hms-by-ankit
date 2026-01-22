import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function AssignmentHistory() {
    const { data: assignments, isLoading } = useQuery({
        queryKey: ['assignment_history'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('assignment_history')
                .select(`
                    *,
                    doctor:entity_id(full_name)
                `)
                .order('start_time', { ascending: false });

            if (error) throw error;
            return data;
        }
    });

    if (isLoading) return <div className="p-8">Loading history...</div>;

    return (
        <div className="container mx-auto p-6 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Staff Assignment History</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Entity</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Assigned To</TableHead>
                                <TableHead>Start Time</TableHead>
                                <TableHead>End Time</TableHead>
                                <TableHead>Duration</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {assignments?.map((record: any) => (
                                <TableRow key={record.id}>
                                    <TableCell className="font-medium">
                                        {record.doctor?.full_name || record.entity_id}
                                    </TableCell>
                                    <TableCell className="capitalize">{record.entity_type}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">
                                            {record.assigned_to_type}: {record.assigned_to_id.slice(0, 8)}...
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{format(new Date(record.start_time), 'PP p')}</TableCell>
                                    <TableCell>
                                        {record.end_time ? format(new Date(record.end_time), 'PP p') : '-'}
                                    </TableCell>
                                    <TableCell>
                                        {record.duration_days ? `${Number(record.duration_days).toFixed(2)} days` : 'Active'}
                                    </TableCell>
                                    <TableCell>
                                        {record.end_time ?
                                            <Badge variant="secondary">Completed</Badge> :
                                            <Badge variant="default" className="bg-green-500">Active</Badge>
                                        }
                                    </TableCell>
                                </TableRow>
                            ))}
                            {assignments?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                        No assignment history found.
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
