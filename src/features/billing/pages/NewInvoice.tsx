import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { auditService } from "@/services/auditService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2, Plus } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const invoiceSchema = z.object({
    patient_id: z.string().min(1, "Patient ID is required"),
    items: z.array(z.object({
        description: z.string().min(1, "Description required"),
        quantity: z.number().min(1),
        unit_price: z.number().min(0)
    })).min(1, "Add at least one item")
});

type InvoiceFormValues = z.infer<typeof invoiceSchema>;

export default function NewInvoice() {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<InvoiceFormValues>({
        resolver: zodResolver(invoiceSchema),
        defaultValues: {
            patient_id: "",
            items: [{ description: "Consultation Fee", quantity: 1, unit_price: 500 }]
        }
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "items"
    });

    const calculateTotal = (items: any[]) => {
        return items.reduce((acc, item) => acc + (item.quantity * item.unit_price), 0);
    };

    const onSubmit = async (values: InvoiceFormValues) => {
        setIsSubmitting(true);
        try {
            // 1. Create Invoice
            const total = calculateTotal(values.items);
            const { data: invoice, error: invError } = await supabase
                .from('billing_invoices')
                .insert({
                    patient_id: values.patient_id,
                    total_amount: total,
                    status: 'Final',
                    payment_status: 'Unpaid'
                })
                .select()
                .single();

            if (invError) throw invError;

            // 2. Create Items
            const itemsToInsert = values.items.map(item => ({
                invoice_id: invoice.id,
                description: item.description,
                quantity: item.quantity,
                unit_price: item.unit_price,
                total: item.quantity * item.unit_price
            }));

            const { error: itemsError } = await supabase
                .from('billing_items')
                .insert(itemsToInsert);

            if (itemsError) throw itemsError;

            // 3. Audit
            await auditService.log({
                action: 'CREATE',
                entity_type: 'invoice',
                entity_id: invoice.id,
                details: { amount: total, patient: values.patient_id }
            });

            toast({ title: "Invoice Created", description: `Invoice #${invoice.id} generated successfully.` });
            navigate('/billing');

        } catch (error: any) {
            console.error(error);
            toast({ variant: "destructive", title: "Error", description: error.message });
        } finally {
            setIsSubmitting(false);
        }
    };

    const currentItems = form.watch("items");
    const totalAmount = calculateTotal(currentItems);

    return (
        <div className="container mx-auto p-6 max-w-4xl">
            <Card>
                <CardHeader>
                    <CardTitle>Create New Invoice</CardTitle>
                    <CardDescription>Generate a bill for patient services.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <FormField
                                control={form.control}
                                name="patient_id"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Patient UHID</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Enter Patient ID..." {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="border rounded-md p-4 bg-slate-50">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-semibold">Line Items</h3>
                                    <Button type="button" variant="outline" size="sm" onClick={() => append({ description: "", quantity: 1, unit_price: 0 })}>
                                        <Plus className="h-4 w-4 mr-2" /> Add Item
                                    </Button>
                                </div>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-[40%]">Description</TableHead>
                                            <TableHead className="w-[20%]">Qty</TableHead>
                                            <TableHead className="w-[20%]">Price</TableHead>
                                            <TableHead className="w-[10%]">Total</TableHead>
                                            <TableHead className="w-[10%]"></TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {fields.map((field, index) => (
                                            <TableRow key={field.id}>
                                                <TableCell>
                                                    <Input {...form.register(`items.${index}.description`)} placeholder="Item name" />
                                                </TableCell>
                                                <TableCell>
                                                    <Input type="number" {...form.register(`items.${index}.quantity`, { valueAsNumber: true })} />
                                                </TableCell>
                                                <TableCell>
                                                    <Input type="number" {...form.register(`items.${index}.unit_price`, { valueAsNumber: true })} />
                                                </TableCell>
                                                <TableCell>
                                                    ₹{currentItems[index]?.quantity * currentItems[index]?.unit_price || 0}
                                                </TableCell>
                                                <TableCell>
                                                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                                                        <Trash2 className="h-4 w-4 text-red-500" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            <div className="flex justify-between items-center bg-slate-100 p-4 rounded-md">
                                <span className="font-bold text-lg">Total Amount</span>
                                <span className="font-bold text-2xl text-primary">₹{totalAmount.toFixed(2)}</span>
                            </div>

                            <div className="flex justify-end space-x-4">
                                <Button type="button" variant="outline" onClick={() => navigate('/billing')}>Cancel</Button>
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? "Generating..." : "Generate Invoice"}
                                </Button>
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}
