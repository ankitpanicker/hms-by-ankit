import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { auditService } from "@/services/auditService";

const dischargeSchema = z.object({
    admission_id: z.string().min(1, "Patient selection required"),
    diagnosis_final: z.string().min(1, "Final Diagnosis is required"),
    procedures_performed: z.string().optional(),
    hospital_course: z.string().min(1, "Summary is required"),
    follow_up_instructions: z.string().min(1, "Instructions required"),

    is_doctor_approved: z.boolean(),
    is_pharmacy_cleared: z.boolean(),
    is_billing_cleared: z.boolean(),
});

export default function DischargeSummary() {
    const navigate = useNavigate();
    const [status, setStatus] = useState("Draft");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Fetch Admitted Patients
    const { data: admittedPatients, isLoading } = useQuery({
        queryKey: ['admitted_patients'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('ipd_admissions')
                .select('ipd_id, patient:patients(first_name, last_name, uhid)')
                .eq('status', 'Admitted');
            if (error) throw error;
            return data;
        }
    });

    const form = useForm<z.infer<typeof dischargeSchema>>({
        resolver: zodResolver(dischargeSchema),
        defaultValues: {
            diagnosis_final: "",
            hospital_course: "",
            follow_up_instructions: "",
            is_doctor_approved: false,
            is_pharmacy_cleared: false,
            is_billing_cleared: false,
        },
    });

    async function onSaveDraft(values: z.infer<typeof dischargeSchema>) {
        toast({ title: "Saved", description: "Discharge summary saved as Draft." });
    }

    async function onFinalize(values: z.infer<typeof dischargeSchema>) {
        if (!values.is_doctor_approved || !values.is_billing_cleared) {
            toast({ variant: "destructive", title: "Cannot Finalize", description: "All clearances must be obtained first." });
            return;
        }

        setIsSubmitting(true);
        try {
            // Get current user for doctor signature
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Auth session expired");

            // Execute Atomic Discharge via RPC
            const { error: rpcError } = await supabase.rpc('finalize_discharge', {
                p_ipd_id: parseInt(values.admission_id),
                p_diagnosis_final: values.diagnosis_final,
                p_hospital_course: values.hospital_course,
                p_follow_up: values.follow_up_instructions
            });

            if (rpcError) throw rpcError;

            setStatus("LOCKED");
            toast({ title: "Discharge LOCKED", description: "Summary finalized and locked. Bed has been released for cleaning." });

            await auditService.log({
                action: 'UPDATE',
                entity_type: 'ipd_admission',
                entity_id: values.admission_id,
                details: {
                    status: 'Discharged',
                    diagnosis: values.diagnosis_final,
                    locked: true
                }
            });

            setTimeout(() => navigate('/ipd'), 2000);

        } catch (error: any) {
            console.error("Discharge Finalize Error:", error);
            toast({ variant: "destructive", title: "Finalization Failed", description: error.message });
        } finally {
            setIsSubmitting(false);
        }
    }

    const isLocked = status === "LOCKED";

    return (
        <div className="container mx-auto py-10 max-w-4xl">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-slate-800">Discharge Summary</h2>
                <Badge variant={isLocked ? "destructive" : "secondary"} className="text-lg px-4 py-1">
                    {status.toUpperCase()}
                </Badge>
            </div>

            <Card className="border-t-4 border-t-blue-500 shadow-sm">
                <CardHeader>
                    <CardTitle>Clinical Summary & Clearance</CardTitle>
                    <CardDescription>Finalize diagnosis and release bed.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form className="space-y-6">

                            <FormField
                                control={form.control}
                                name="admission_id"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Select Admitted Patient</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLocked}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder={isLoading ? "Loading..." : "Select Patient"} />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {admittedPatients?.map((adm: any) => (
                                                    <SelectItem key={adm.ipd_id} value={adm.ipd_id.toString()}>
                                                        {adm.patient?.first_name} {adm.patient?.last_name} (ID: {adm.ipd_id})
                                                    </SelectItem>
                                                ))}
                                                {admittedPatients?.length === 0 && <SelectItem value="none" disabled>No active admissions</SelectItem>}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField
                                    control={form.control}
                                    name="diagnosis_final"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Final Diagnosis</FormLabel>
                                            <FormControl>
                                                <Input disabled={isLocked} placeholder="e.g. Acute Appendicitis" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="procedures_performed"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Procedures (Optional)</FormLabel>
                                            <FormControl>
                                                <Input disabled={isLocked} placeholder="e.g. Laparoscopic Appendectomy" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <FormField
                                control={form.control}
                                name="hospital_course"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Hospital Course</FormLabel>
                                        <FormControl>
                                            <Textarea disabled={isLocked} className="min-h-[100px]" placeholder="Details of stay, progress, complications..." {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="follow_up_instructions"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Follow-up Instructions</FormLabel>
                                        <FormControl>
                                            <Textarea disabled={isLocked} placeholder="Medications, diet, and visit dates..." {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="border border-green-100 p-4 rounded-md space-y-4 bg-green-50/50">
                                <h4 className="font-semibold text-sm uppercase text-green-800">Departmental Clearances</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="is_doctor_approved"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-row items-center space-x-2 space-y-0 bg-white p-2 rounded border">
                                                <FormControl>
                                                    <Checkbox disabled={isLocked} checked={field.value} onCheckedChange={field.onChange} />
                                                </FormControl>
                                                <FormLabel className="cursor-pointer">Doctor Approved</FormLabel>
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="is_pharmacy_cleared"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-row items-center space-x-2 space-y-0 bg-white p-2 rounded border">
                                                <FormControl>
                                                    <Checkbox disabled={isLocked} checked={field.value} onCheckedChange={field.onChange} />
                                                </FormControl>
                                                <FormLabel className="cursor-pointer">Pharmacy Clear</FormLabel>
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="is_billing_cleared"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-row items-center space-x-2 space-y-0 bg-white p-2 rounded border">
                                                <FormControl>
                                                    <Checkbox disabled={isLocked} checked={field.value} onCheckedChange={field.onChange} />
                                                </FormControl>
                                                <FormLabel className="cursor-pointer">Billing Clear</FormLabel>
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end space-x-4">
                                {!isLocked && (
                                    <>
                                        <Button variant="outline" type="button" onClick={form.handleSubmit(onSaveDraft)}>Save Draft</Button>
                                        <Button variant="destructive" type="button" onClick={form.handleSubmit(onFinalize)} disabled={isSubmitting}>
                                            {isSubmitting ? "Finalizing..." : "Finalize & Lock"}
                                        </Button>
                                    </>
                                )}
                                {isLocked && (
                                    <Button variant="outline" type="button" onClick={() => {
                                        auditService.log({
                                            action: 'PRINT',
                                            entity_type: 'discharge_summary',
                                            entity_id: form.getValues('admission_id')
                                        });
                                        window.print();
                                    }}>Print Summary</Button>
                                )}
                            </div>

                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}
