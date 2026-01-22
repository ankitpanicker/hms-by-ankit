import { Appointment } from "../types/appointment.types";

export const MOCK_APPOINTMENTS: Appointment[] = [
    {
        id: 'APT-2024-0001',
        patientId: 'P-2024-0001',
        patientName: 'Rajesh Kumar',
        doctorId: 'DOC-001',
        doctorName: 'Dr. Rajesh Koothrappali',
        department: 'Cardiology',
        type: 'OPD Consultation',
        date: new Date(), // Today
        timeSlot: '10:00 AM - 10:15 AM',
        status: 'Confirmed',
        reason: 'Chest pain mild'
    },
    {
        id: 'APT-2024-0002',
        patientId: 'P-2024-0002',
        patientName: 'Priya Sharma',
        doctorId: 'DOC-002',
        doctorName: 'Dr. Sheldon Cooper',
        department: 'Neurology',
        type: 'Follow-up',
        date: new Date(),
        timeSlot: '11:00 AM - 11:15 AM',
        status: 'Checked-In',
        reason: 'Migraine follow up'
    },
    {
        id: 'APT-2024-0003',
        patientId: 'P-2024-0003',
        patientName: 'Abdul Rahim',
        doctorId: 'DOC-001',
        doctorName: 'Dr. Rajesh Koothrappali',
        department: 'Cardiology',
        type: 'OPD Consultation',
        date: new Date(new Date().setDate(new Date().getDate() + 1)), // Tomorrow
        timeSlot: '09:00 AM - 09:15 AM',
        status: 'Requested',
        reason: 'Routine Checkup'
    }
];
