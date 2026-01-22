import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { auditService } from "@/services/auditService";

const opdFormSchema = z.object({
    patient_id: z.string().min(1, "Patient ID/UHID is required"),
    doctor_id: z.string().min(1, "Consulting Doctor is required"),
    visit_type: z.enum(["New", "Follow-up"]),
    department: z.string().min(1, "Department is required"),
    chief_complaint: z.string().optional(),
    consultation_fee: z.string().refine((val) => !isNaN(Number(val)), { message: "Must be a number" }),
    payment_mode: z.enum(["Cash", "Card", "UPI", "Insurance"]),
});

export default function OPDRegistration() {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);

    // 1. Define your form.
    const form = useForm<z.infer<typeof opdFormSchema>>({
        resolver: zodResolver(opdFormSchema),
        defaultValues: {
            patient_id: "",
            doctor_id: "",
            visit_type: "New",
            department: "General Medicine",
            chief_complaint: "",
            consultation_fee: "500",
            payment_mode: "Cash",
        },
    });

    // 2. Define a submit handler.
    async function onSubmit(values: z.infer<typeof opdFormSchema>) {
        setIsSubmitting(true);

        try {
            const { data, error } = await supabase.from('opd_admissions').insert({
                patient_id: values.patient_id, // Assuming this is a UUID. If entered as text, might need lookup. But for now using raw input.
                doctor_id: values.doctor_id,   // Assuming this is a UUID.
                visit_type: values.visit_type,
                department: values.department,
                chief_complaint: values.chief_complaint,
                consultation_fee: parseFloat(values.consultation_fee),
                payment_mode: values.payment_mode,
                status: 'Registered'
            }).select().single();

            if (error) throw error;

            console.log("OPD Registration Saved:", data);

            // Audit Log
            await auditService.log({
                action: 'CREATE',
                entity_type: 'opd_admission',
                entity_id: data.opd_id,
                details: {
                    patient_id: values.patient_id,
                    department: values.department,
                    amount: values.consultation_fee
                }
            });

            toast({
                title: "OPD Registration Successful",
                description: `Patient registered with Token ID: ${data.opd_id}`,
            });

            navigate("/opd");

        } catch (error: any) {
            console.error("Error submitting OPD:", error);
            toast({
                variant: "destructive",
                title: "Registration Failed",
                description: error.message || "Could not save to database."
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="container mx-auto py-10 max-w-2xl">
            <Card>
                <CardHeader>
                    <CardTitle>OPD Registration</CardTitle>
                    <CardDescription>Register a new patient visit.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="patient_id"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Patient UHID / ID</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Enter UHID..." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="visit_type"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Visit Type</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select type" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="New">New Visit</SelectItem>
                                                    <SelectItem value="Follow-up">Follow-up</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="department"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Department</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select Department" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="General Medicine">General Medicine</SelectItem>
                                                    <SelectItem value="Cardiology">Cardiology</SelectItem>
                                                    <SelectItem value="Orthopedics">Orthopedics</SelectItem>
                                                    <SelectItem value="Pediatrics">Pediatrics</SelectItem>
                                                    <SelectItem value="ENT">ENT</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="doctor_id"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Consulting Doctor</FormLabel>
                                            {/* In real app, this would be a combobox searching profiles where is_doctor=true */}
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select Doctor" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="doc-1">Dr. Rajesh (Gen Med)</SelectItem>
                                                    <SelectItem value="doc-2">Dr. Priya (Cardio)</SelectItem>
                                                    <SelectItem value="doc-3">Dr. Amit (Ortho)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <FormField
                                control={form.control}
                                name="chief_complaint"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Chief Complaint</FormLabel>
                                        <FormControl>
                                            <Textarea placeholder="Patient's symptoms..." {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="consultation_fee"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Consultation Fee (₹)</FormLabel>
                                            <FormControl>
                                                <Input type="number" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="payment_mode"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Payment Mode</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select Mode" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Cash">Cash</SelectItem>
                                                    <SelectItem value="UPI">UPI</SelectItem>
                                                    <SelectItem value="Card">Card</SelectItem>
                                                    <SelectItem value="Insurance">Insurance</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="flex justify-end space-x-4">
                                <Button variant="outline" type="button" onClick={() => navigate('/opd')}>Cancel</Button>
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? "Registering..." : "Register Patient"}
                                </Button>
                            </div>

                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}
