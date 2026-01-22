import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { supabase } from "@/integrations/supabase/client";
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
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Checkbox } from "@/components/ui/checkbox";
import { useQuery } from "@tanstack/react-query";
import { wardService } from "@/services/wardService";
import { Ward, BedWithWard } from "@/types/hms";
import { auditService } from "@/services/auditService";

const ipdFormSchema = z.object({
    patient_id: z.string().min(1, "Patient ID is required"),
    admission_type: z.enum(["Emergency", "Elective"]),
    department: z.string().min(1, "Department is required"),
    attending_doctor_id: z.string().min(1, "Attending Doctor is required"),
    provisional_diagnosis: z.string().min(3, "Diagnosis is required"),

    ward_id: z.string().min(1, "Ward is required"),
    bed_id: z.string().min(1, "Bed is required"),

    insurance_type: z.enum(["Self", "Ayushman", "Private"]),
    insurance_company: z.string().optional(),
    policy_number: z.string().optional(),
    pre_auth_number: z.string().optional(),

    emergency_contact_name: z.string().min(1, "Name required"),
    emergency_contact_number: z.string().min(10, "Valid number required"),
    consent_signed: z.boolean().refine(val => val === true, {
        message: "Consent must be signed for admission"
    }),
    is_critical: z.boolean().default(false),
    requires_ventilator: z.boolean().default(false),
});

export default function IPDAdmission() {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Fetch Wards
    const { data: wards, isLoading: loadingWards } = useQuery({
        queryKey: ['wards'],
        queryFn: wardService.getWards
    });

    // Fetch Beds (All available) -> In real app might want to fetch by Ward on demand, but for < 1000 beds, fetching all avail is OK or fetch on selection
    const [selectedWardId, setSelectedWardId] = useState<string | null>(null);

    const { data: availableBeds, isLoading: loadingBeds } = useQuery({
        queryKey: ['beds', selectedWardId],
        queryFn: () => selectedWardId ? wardService.getBedsByWard(parseInt(selectedWardId)) : Promise.resolve([]),
        enabled: !!selectedWardId
    });

    const form = useForm<z.infer<typeof ipdFormSchema>>({
        resolver: zodResolver(ipdFormSchema),
        defaultValues: {
            admission_type: "Emergency",
            insurance_type: "Self",
            consent_signed: false,
        },
    });

    async function onSubmit(values: z.infer<typeof ipdFormSchema>) {
        setIsSubmitting(true);
        console.log("Submitting IPD Admission:", values);

        try {
            const { data, error } = await supabase.from('ipd_admissions').insert({
                patient_id: values.patient_id,
                admission_type: values.admission_type,
                department: values.department,
                attending_doctor_id: values.attending_doctor_id,
                provisional_diagnosis: values.provisional_diagnosis,
                ward_id: parseInt(values.ward_id),
                bed_id: values.bed_id,
                insurance_type: values.insurance_type,
                insurance_company: values.insurance_company,
                policy_number: values.policy_number,
                pre_auth_number: values.pre_auth_number,
                emergency_contact_name: values.emergency_contact_name,
                emergency_contact_number: values.emergency_contact_number,
                is_consent_signed: values.consent_signed,
                status: 'Admitted',
                clinical_metadata: {
                    is_critical: values.is_critical,
                    requires_ventilator: values.requires_ventilator,
                    admitted_at: new Date().toISOString()
                }
            }).select().single();

            if (error) throw error;

            toast({
                title: "Patient Admitted",
                description: `Patient admitted to Bed ID ${values.bed_id}.`,
            });

            await auditService.log({
                action: 'CREATE',
                entity_type: 'ipd_admission',
                entity_id: data.ipd_id,
                details: {
                    patient_id: values.patient_id,
                    ward_id: values.ward_id,
                    bed_id: values.bed_id
                }
            });

            navigate("/ipd");

        } catch (error: any) {
            console.error("IPD Admission Error:", error);
            toast({
                variant: "destructive",
                title: "Admission Failed",
                description: error.message || "Failed to save admission to database."
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    // Filter available beds
    const filteredBeds = availableBeds?.filter(b => b.status === 'Available') || [];

    return (
        <div className="container mx-auto py-10 max-w-3xl">
            <Card>
                <CardHeader>
                    <CardTitle>IPD Admission</CardTitle>
                    <CardDescription>Admit a patient for inpatient care.</CardDescription>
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
                                            <FormLabel>Patient UHID</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Enter UHID..." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="admission_type"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Admission Type</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select Type" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Emergency">Emergency</SelectItem>
                                                    <SelectItem value="Elective">Elective / Planned</SelectItem>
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
                                                        <SelectValue placeholder="Select Dept" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="General">General Medicine</SelectItem>
                                                    <SelectItem value="Surgery">Surgery</SelectItem>
                                                    <SelectItem value="Ortho">Orthopedics</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="attending_doctor_id"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Attending Doctor</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select Doctor" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="doc-1">Dr. Rajesh</SelectItem>
                                                    <SelectItem value="doc-2">Dr. Priya</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <FormField
                                control={form.control}
                                name="provisional_diagnosis"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Provisional Diagnosis</FormLabel>
                                        <FormControl>
                                            <Textarea placeholder="Initial diagnosis..." {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="border border-indigo-100 p-4 rounded-md bg-indigo-50/50">
                                <h4 className="mb-4 font-medium text-indigo-900">Bed Allocation</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="ward_id"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Select Ward</FormLabel>
                                                <Select
                                                    onValueChange={(val) => {
                                                        field.onChange(val);
                                                        setSelectedWardId(val);
                                                        form.setValue("bed_id", ""); // Reset bed
                                                    }}
                                                    defaultValue={field.value}
                                                >
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder={loadingWards ? "Loading..." : "Select Ward"} />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {wards?.map((ward: any) => ( // Using any to bypass strict type for migration
                                                            <SelectItem key={ward.id} value={ward.id.toString()}>
                                                                {ward.name} ({ward.type})
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="bed_id"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Select Available Bed</FormLabel>
                                                <Select
                                                    onValueChange={field.onChange}
                                                    defaultValue={field.value}
                                                    disabled={!selectedWardId || loadingBeds}
                                                >
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select Bed" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {filteredBeds.map((bed: any) => (
                                                            <SelectItem key={bed.id} value={bed.id.toString()}>
                                                                Bed {bed.bed_number} ({bed.status})
                                                            </SelectItem>
                                                        ))}
                                                        {filteredBeds.length === 0 && selectedWardId && (
                                                            <SelectItem value="none" disabled>No Available Beds</SelectItem>
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border p-4 rounded-md">
                                <div className="space-y-4">
                                    <h4 className="font-medium">Insurance Details</h4>
                                    <FormField
                                        control={form.control}
                                        name="insurance_type"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Type</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="Self">Self Pay</SelectItem>
                                                        <SelectItem value="Ayushman">Ayushman Bharat</SelectItem>
                                                        <SelectItem value="Private">Private Insurance</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="insurance_company"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Company / TPA</FormLabel>
                                                <FormControl><Input {...field} /></FormControl>
                                            </FormItem>
                                        )}
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <FormField
                                            control={form.control}
                                            name="policy_number"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Policy #</FormLabel>
                                                    <FormControl><Input {...field} /></FormControl>
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="pre_auth_number"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Pre-Auth #</FormLabel>
                                                    <FormControl><Input {...field} /></FormControl>
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <h4 className="font-medium">Emergency Contact</h4>
                                    <FormField
                                        control={form.control}
                                        name="emergency_contact_name"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Contact Name</FormLabel>
                                                <FormControl><Input placeholder="Person Name" {...field} /></FormControl>
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="emergency_contact_number"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Contact Number</FormLabel>
                                                <FormControl><Input placeholder="10-digit number" {...field} /></FormControl>
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </div>

                            <FormField
                                control={form.control}
                                name="consent_signed"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                        <FormControl>
                                            <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                        </FormControl>
                                        <div className="space-y-1 leading-none">
                                            <FormLabel>
                                                Medio-Legal Consent
                                            </FormLabel>
                                            <FormDescription>
                                                I confirm that admission consent has been signed by the patient or relative.
                                            </FormDescription>
                                        </div>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="flex justify-end space-x-4">
                                <Button variant="outline" type="button" onClick={() => navigate('/ipd')}>Cancel</Button>
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? "Admitting..." : "Admit Patient"}
                                </Button>
                            </div>

                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}
