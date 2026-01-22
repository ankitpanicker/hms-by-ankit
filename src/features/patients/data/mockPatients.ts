import { Patient } from "../types/patient.types";

export const MOCK_PATIENTS: Patient[] = [
    {
        id: 'P-2024-0001',
        fullName: 'Rajesh Kumar',
        gender: 'Male',
        dateOfBirth: new Date('1985-04-12'),
        age: 39,
        mobileNumber: '9876543210',
        aadhaarNumber: 'XXXX-XXXX-1234',
        abhaId: '12-3456-7890-1234',
        address: {
            street: '12, Gandhi Road',
            city: 'Pune',
            district: 'Pune',
            state: 'Maharashtra',
            pincode: '411001'
        },
        emergencyContact: {
            name: 'Suresh Kumar',
            relation: 'Brother',
            phoneNumber: '9988776655'
        },
        bloodGroup: 'B+',
        allergies: ['Dust'],
        chronicConditions: ['Hypertension'],
        registrationDate: new Date('2024-01-15'),
        lastVisitDate: new Date('2024-03-20'),
        status: 'Active'
    },
    {
        id: 'P-2024-0002',
        fullName: 'Priya Sharma',
        gender: 'Female',
        dateOfBirth: new Date('1992-08-25'),
        age: 31,
        mobileNumber: '9123456789',
        address: {
            street: 'Flat 402, Sunshine Apts',
            city: 'Mumbai',
            district: 'Mumbai Suburban',
            state: 'Maharashtra',
            pincode: '400053'
        },
        emergencyContact: {
            name: 'Amit Sharma',
            relation: 'Spouse',
            phoneNumber: '9876509876'
        },
        bloodGroup: 'O+',
        allergies: ['Penicillin', 'Sulfa Drugs'],
        chronicConditions: [],
        registrationDate: new Date('2024-02-10'),
        status: 'Active'
    },
    {
        id: 'P-2024-0003',
        fullName: 'Abdul Rahim',
        gender: 'Male',
        dateOfBirth: new Date('1958-11-30'),
        age: 65,
        mobileNumber: '8899776655',
        abhaId: '98-7654-3210-9876',
        address: {
            street: 'Unknown',
            city: 'Nashik',
            district: 'Nashik',
            state: 'Maharashtra',
            pincode: '422001'
        },
        emergencyContact: {
            name: 'Salim Rahim',
            relation: 'Son',
            phoneNumber: '8877665544'
        },
        bloodGroup: 'AB-',
        allergies: [],
        chronicConditions: ['Diabetes Type 2', 'COPD'],
        registrationDate: new Date('2024-01-05'),
        lastVisitDate: new Date('2024-01-05'),
        status: 'Active'
    }
];
