import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";

import {
  Building2,
  LogOut,
  Activity,
  Loader2,
} from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { useAuthStore } from "@/stores/authStore";

import { AdminDashboard } from "@/features/dashboard/components/AdminDashboard";
import { DoctorDashboard } from "@/features/dashboard/components/DoctorDashboard";
import { ReceptionDashboard } from "@/features/dashboard/components/ReceptionDashboard";
import { NursingDashboard } from "@/features/dashboard/components/NursingDashboard";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore();

  /* ================================
     AUTH GUARD
     ================================ */
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/auth", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  /* ================================
     DASHBOARD STATS
     ================================ */
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const [
        { count: opdCount },
        { count: ipdCount },
        { count: patientCount },
        { count: labCount },
      ] = await Promise.all([
        supabase
          .from("opd_admissions")
          .select("*", { count: "exact", head: true })
          .eq("status", "Registered"),

        supabase
          .from("ipd_admissions")
          .select("*", { count: "exact", head: true })
          .eq("status", "Admitted"),

        supabase
          .from("patients")
          .select("*", { count: "exact", head: true }),

        supabase
          .from("lab_requests")
          .select("*", { count: "exact", head: true })
          .eq("status", "requested"),
      ]);

      return {
        opd: opdCount ?? 0,
        ipd: ipdCount ?? 0,
        patients: patientCount ?? 0,
        lab: labCount ?? 0,
      };
    },
    refetchInterval: 30_000,
  });

  /* ================================
     LOADING STATE
     ================================ */
  if (!user || statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  /* ================================
     ROLE RESOLUTION (STRICT)
     ================================ */
  const isAdmin =
    user.department === "ADMIN" ||
    user.roles.includes("admin") ||
    user.roles.includes("superadmin");

  const isDoctor = user.roles.includes("doctor");
  const isNurse = user.roles.includes("nurse");
  const isReception = user.roles.includes("reception");

  const primaryRoleLabel =
    isAdmin ? "Admin" :
    isDoctor ? "Doctor" :
    isNurse ? "Nurse" :
    isReception ? "Reception" :
    "Staff";

  /* ================================
     DASHBOARD SELECTOR
     ================================ */
  const renderDashboard = () => {
    if (isAdmin) {
      return <AdminDashboard stats={stats} />;
    }

    if (isDoctor) {
      return <DoctorDashboard stats={stats} />;
    }

    if (isNurse) {
      return <NursingDashboard stats={stats} />;
    }

    if (isReception) {
      return <ReceptionDashboard stats={stats} />;
    }

    return (
      <Card>
        <CardContent className="py-10 text-center">
          <Activity className="h-12 w-12 text-primary mx-auto mb-4" />
          <p className="text-slate-500">
            Your department dashboard is being configured.
          </p>
        </CardContent>
      </Card>
    );
  };

  /* ================================
     LOGOUT
     ================================ */
  const handleSignOut = async () => {
    await logout();
    toast({
      title: "Signed out",
      description: "You have been signed out successfully.",
    });
    navigate("/auth", { replace: true });
  };

  /* ================================
     RENDER
     ================================ */
  return (
    <div className="min-h-screen bg-sky-50/10">
      {/* HEADER */}
      <header className="border-b bg-white sticky top-0 z-40 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900">Care Connect HMS</h1>
              <p className="text-xs uppercase font-semibold text-slate-400">
                Enterprise Edition
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-800">
                {user.name}
              </p>
              <Badge
                variant="secondary"
                className="text-xs h-5 uppercase bg-slate-100 text-slate-600"
              >
                {primaryRoleLabel}
              </Badge>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={handleSignOut}
              className="text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="container mx-auto px-4 py-8">
        {renderDashboard()}
      </main>
    </div>
  );
}
