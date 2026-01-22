import { Sidebar } from "./Sidebar";
import { Outlet, Navigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";

export default function DashboardLayout() {
  const { isAuthenticated, isLoading } = useAuthStore();

  /* ---------------------------------
     1️⃣ AUTH STILL LOADING
     --------------------------------- */
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  /* ---------------------------------
     2️⃣ NOT AUTHENTICATED
     --------------------------------- */
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  /* ---------------------------------
     3️⃣ AUTHENTICATED UI
     --------------------------------- */
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <main className="flex-1 flex flex-col min-h-screen overflow-y-auto">
        <div className="flex-1 container mx-auto p-8">
          <Outlet />
        </div>

        <footer className="border-t py-4 px-8 bg-card text-center text-sm text-muted-foreground">
          <p>© Care Connect HMS | Developed by Ankit Panicker</p>
        </footer>
      </main>
    </div>
  );
}
