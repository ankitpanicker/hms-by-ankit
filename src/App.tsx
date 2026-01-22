import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ErrorBoundary } from "@/components/ErrorBoundary";

import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import PatientPage from "./features/patients/pages/PatientPage";
import PatientRegistrationPage from "./features/patients/pages/PatientRegistrationPage";
import AppointmentPage from "./features/appointments/pages/AppointmentsPage";
import DashboardLayout from "./components/layout/DashboardLayout";
import NotFound from "./pages/NotFound";
import OPDList from "./features/opd/pages/OPDList";
import OPDRegistration from "./features/opd/pages/OPDRegistration";
import IPDList from "./features/ipd/pages/IPDList";
import IPDAdmission from "./features/ipd/pages/IPDAdmission";
import DischargeSummary from "./features/ipd/pages/DischargeSummary";
import AssignmentHistory from "./pages/AssignmentHistory";
import BillingDashboard from "./features/billing/pages/BillingDashboard";
import NewInvoice from "./features/billing/pages/NewInvoice";
import LabDashboard from "./features/laboratory/pages/LabDashboard";
import PharmacyDashboard from "./features/pharmacy/pages/PharmacyDashboard";

import { useAuthStore } from "@/stores/authStore";
import { useEffect } from "react";

const queryClient = new QueryClient();

/* ======================================================
   APP CONTENT (AUTH BOOTSTRAP HERE)
   ====================================================== */
const AppContent = () => {
  const { initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <BrowserRouter>
      <Routes>
        {/* ---------- PUBLIC ---------- */}
        <Route path="/auth" element={<Auth />} />

        {/* ---------- PROTECTED LAYOUT ---------- */}
        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="admin/dashboard" element={<Dashboard />} />
          <Route path="doctor/dashboard" element={<Dashboard />} />
          <Route path="reception/dashboard" element={<Dashboard />} />

          {/* MODULE 1: PATIENT MASTER */}
          <Route path="patients">
            <Route index element={<PatientPage />} />
            <Route path="new" element={<PatientRegistrationPage />} />
          </Route>

          {/* MODULE 2: APPOINTMENTS */}
          <Route path="appointments" element={<AppointmentPage />} />

          {/* MODULE 3: OPD */}
          <Route path="opd">
            <Route index element={<OPDList />} />
            <Route path="new" element={<OPDRegistration />} />
          </Route>

          {/* MODULE 4: IPD */}
          <Route path="ipd">
            <Route index element={<IPDList />} />
            <Route path="new" element={<IPDAdmission />} />
            <Route path="discharge" element={<DischargeSummary />} />
          </Route>

          <Route path="lab" element={<LabDashboard />} />
          <Route path="pharmacy" element={<PharmacyDashboard />} />

          {/* MODULE 5: BILLING */}
          <Route path="billing">
            <Route index element={<BillingDashboard />} />
            <Route path="new" element={<NewInvoice />} />
          </Route>

          <Route path="insurance" element={<div>Ayushman Bharat Module</div>} />
          <Route path="reports" element={<div>Reports & Audit Module</div>} />
          <Route path="staff" element={<AssignmentHistory />} />
          <Route path="admin" element={<AssignmentHistory />} />
        </Route>

        {/* ---------- FALLBACK ---------- */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

/* ======================================================
   APP ROOT
   ====================================================== */
const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ErrorBoundary fallbackTitle="Care Connect HMS Error">
        <Toaster />
        <Sonner />
        <AppContent />
      </ErrorBoundary>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
