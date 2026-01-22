import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function OPDList() {
    const navigate = useNavigate();

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">OPD Visits</h2>
                    <p className="text-muted-foreground">Manage outpatient visits and consultations.</p>
                </div>
                <Button onClick={() => navigate("/opd/new")}>
                    <Plus className="mr-2 h-4 w-4" /> New Registration
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Visits</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-10 text-muted-foreground">
                        No active visits found (Mock Mode). Click "New Registration" to add one.
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
