import { useState } from "react";
import { MOCK_APPOINTMENTS } from "../data/mockAppointments";
import { BookAppointmentDialog } from "../components/BookAppointmentDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, Clock, User, ChevronRight } from "lucide-react";

export default function AppointmentPage() {
    const appointments = MOCK_APPOINTMENTS;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Appointments</h2>
                    <p className="text-muted-foreground">Manage OPD schedule and patient visits.</p>
                </div>
                <BookAppointmentDialog />
            </div>

            <div className="grid gap-4 md:grid-cols-1">
                <Card>
                    <CardHeader>
                        <CardTitle>Today's Schedule</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {appointments.map((apt) => (
                                <div key={apt.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="flex flex-col items-center bg-primary/10 p-2 rounded min-w-[60px]">
                                            <span className="text-xs font-bold text-primary uppercase">{apt.timeSlot.split(' ')[0]} {apt.timeSlot.split(' ')[1]}</span>
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-lg">{apt.patientName}</h4>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <User className="h-3 w-3" /> <span>{apt.doctorName}</span>
                                                <span>•</span>
                                                <Badge variant="outline">{apt.type}</Badge>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <Badge
                                            variant={apt.status === 'Confirmed' ? 'default' : 'secondary'}
                                            className={apt.status === 'Confirmed' ? 'bg-green-600' : ''}
                                        >
                                            {apt.status}
                                        </Badge>
                                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
