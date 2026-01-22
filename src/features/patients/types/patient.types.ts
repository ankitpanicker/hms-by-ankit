export type Gender = 'Male' | 'Female' | 'Other';
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export type PatientStatus = 'Active' | 'Inactive' | 'Deceased';

export interface Patient {
    id: string; // UHID: Starts with P-YYYY-XXXX (e.g. P-2024-0042)
    fullName: string;
    gender: Gender;
    dateOfBirth: Date;
    age: number; // Computed or manually entered if DOB unknown
    mobileNumber: string;
    alternateContactNumber?: string;
    email?: string;

    // Indian Compliance Fields
    aadhaarNumber?: string; // Masked in UI usually
    abhaId?: string; // Ayushman Bharat Health Account ID

    address: {
        street: string;
        city: string;
        district: string;
        state: string;
        pincode: string;
    };

    emergencyContact: {
        name: string;
        relation: string;
        phoneNumber: string;
    };

    bloodGroup?: BloodGroup;
    allergies: string[]; // ['Penicillin', 'Peanuts']
    chronicConditions: string[]; // ['Hypertension', 'Diabetes Type 2']

    registrationDate: Date;
    lastVisitDate?: Date;
    status: PatientStatus;
}
