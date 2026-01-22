import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { pharmacyService, Medicine } from "@/services/pharmacyService";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pill, Package, AlertTriangle, Search, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";

export default function PharmacyDashboard() {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState("");

    const { data: inventory, isLoading } = useQuery({
        queryKey: ['pharmacy_inventory'],
        queryFn: pharmacyService.getInventory
    });

    const filteredInventory = inventory?.filter(m =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.batch_number.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStockBadge = (quantity: number) => {
        if (quantity === 0) return <Badge variant="destructive">Out of Stock</Badge>;
        if (quantity < 50) return <Badge variant="secondary" className="bg-amber-100 text-amber-700">Low Stock</Badge>;
        return <Badge variant="secondary" className="bg-green-100 text-green-700">In Stock</Badge>;
    };

    if (isLoading) {
        return <div className="p-8 text-center text-muted-foreground">Loading pharmacy inventory...</div>;
    }

    return (
        <div className="container mx-auto py-8 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Pharmacy & Inventory</h1>
                    <p className="text-slate-500">Manage medicine stock and dispensing.</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="Search medicine or batch..."
                            className="pl-9 w-[300px]"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="grid md:grid-cols-4 gap-4">
                <Card className="bg-slate-50/50">
                    <CardHeader className="py-4">
                        <CardDescription className="text-slate-600 font-medium">Total Items</CardDescription>
                        <CardTitle className="text-2xl">{inventory?.length || 0}</CardTitle>
                    </CardHeader>
                </Card>
                <Card className="bg-red-50/50 border-red-100">
                    <CardHeader className="py-4">
                        <CardDescription className="text-red-600 font-medium">Out of Stock</CardDescription>
                        <CardTitle className="text-2xl">{inventory?.filter(m => m.stock_quantity === 0).length}</CardTitle>
                    </CardHeader>
                </Card>
                <Card className="bg-amber-50/50 border-amber-100">
                    <CardHeader className="py-4">
                        <CardDescription className="text-amber-600 font-medium">Low Stock</CardDescription>
                        <CardTitle className="text-2xl">{inventory?.filter(m => m.stock_quantity > 0 && m.stock_quantity < 50).length}</CardTitle>
                    </CardHeader>
                </Card>
                <Card className="bg-blue-50/50 border-blue-100">
                    <CardHeader className="py-4">
                        <CardDescription className="text-blue-600 font-medium">Expiring Soon</CardDescription>
                        <CardTitle className="text-2xl">12 Items</CardTitle>
                    </CardHeader>
                </Card>
            </div>

            <Card className="shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg">Inventory List</CardTitle>
                    <Button size="sm" className="bg-primary hover:bg-primary/90">
                        <Plus className="h-4 w-4 mr-1" /> Add Medicine
                    </Button>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50">
                                <TableHead>Medicine Name</TableHead>
                                <TableHead>Batch #</TableHead>
                                <TableHead>Expiry</TableHead>
                                <TableHead>Stock</TableHead>
                                <TableHead>Unit Price</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredInventory?.map((med) => (
                                <TableRow key={med.id}>
                                    <TableCell className="font-medium text-slate-800">{med.name}</TableCell>
                                    <TableCell className="font-mono text-xs">{med.batch_number}</TableCell>
                                    <TableCell>
                                        <div className="text-sm">
                                            {new Date(med.expiry_date).toLocaleDateString()}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col gap-1">
                                            <span className="font-medium">{med.stock_quantity} units</span>
                                            {getStockBadge(med.stock_quantity)}
                                        </div>
                                    </TableCell>
                                    <TableCell>₹{med.unit_price}</TableCell>
                                    <TableCell className="text-right space-x-2">
                                        <Button size="sm" variant="outline" className="border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                                            onClick={() => toast({ title: "Dispense", description: "Navigating to dispensing for " + med.name })}
                                        >
                                            Dispense
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filteredInventory?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center text-slate-500">
                                        No matching medicines found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
