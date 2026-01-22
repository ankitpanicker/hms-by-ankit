import { z } from "zod";

export const patientSchema = z.object({
    fullName: z.string().min(2, "Name must be at least 2 characters"),
    gender: z.enum(["Male", "Female", "Other"]),
    dateOfBirth: z.date({
        required_error: "Date of birth is required",
    }),
    mobileNumber: z.string().regex(/^[6-9]\d{9}$/, "Invalid Indian mobile number"),
    email: z.string().email().optional().or(z.literal("")),
    aadhaarNumber: z.string().regex(/^\d{12}$/, "Aadhaar must be 12 digits").optional().or(z.literal("")),
    address: z.object({
        street: z.string().min(5, "Address too short"),
        city: z.string().min(2, "City required"),
        state: z.string().min(2, "State required"),
        pincode: z.string().regex(/^\d{6}$/, "Invalid PIN code"),
    }),
    emergencyContact: z.object({
        name: z.string().min(2, "Contact name required"),
        relation: z.string().min(2, "Relation required"),
        phoneNumber: z.string().regex(/^[6-9]\d{9}$/, "Invalid mobile number"),
    }),
});

export type PatientFormValues = z.infer<typeof patientSchema>;
