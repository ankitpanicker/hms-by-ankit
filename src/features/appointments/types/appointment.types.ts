export type AppointmentStatus = 'Requested' | 'Confirmed' | 'Checked-In' | 'Completed' | 'Cancelled' | 'No-Show';
export type AppointmentType = 'OPD Consultation' | 'Follow-up' | 'Procedure' | 'Planned IPD' | 'Teleconsultation';

export interface Appointment {
    id: string; // APT-YYYY-XXXX (e.g. APT-2024-0012)
    patientId: string;
    patientName: string; // Denormalized for ease of display
    doctorId: string;
    doctorName: string;
    department: string;
    type: AppointmentType;
    date: Date;
    timeSlot: string; // "10:00 AM - 10:15 AM"
    status: AppointmentStatus;
    reason?: string;
    notes?: string;
}
