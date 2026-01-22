import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAuthStore } from "@/stores/authStore";
import { Activity, Loader2, Lock, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";

/* ===============================
   VALIDATION
   =============================== */
const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function AuthPage() {
  const { user, login, isLoading } = useAuthStore();
  const navigate = useNavigate();

  /* ===============================
     ROLE-BASED REDIRECT
     =============================== */
  useEffect(() => {
    if (!user) return;

    const adminDepts = ["ADMIN", "IT", "MANAGEMENT", "ACCOUNTS"];
    const isAdmin =
      adminDepts.includes(user.department || "") ||
      user.isAdmin === true;

    let destination = "/";

    if (isAdmin) {
      destination = "/admin/dashboard";
    } else if (user.is_doctor) {
      destination = "/doctor/dashboard";
    } else if (user.is_staff) {
      destination = "/reception/dashboard";
    }

    navigate(destination, { replace: true });
  }, [user, navigate]);

  /* ===============================
     FORM
     =============================== */
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    await login(data.email, data.password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-sky-50">
      <Card className="w-full max-w-md shadow-xl border-t-4 border-t-primary bg-white">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
            <Activity className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">
            Care Connect HMS
          </CardTitle>
          <CardDescription>
            Secure Portal Login
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4"
            >
              {/* ================= EMAIL ================= */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel htmlFor="email">Email Address</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          autoComplete="email"
                          className="pl-10"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />


              {/* ================= PASSWORD ================= */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel htmlFor="password">Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Lock className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                        <Input
                          id="password"
                          type="password"
                          autoComplete="current-password"
                          className="pl-10"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />


              <Button
                type="submit"
                className="w-full h-11 text-lg"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>

        <CardFooter className="text-center text-xs text-muted-foreground border-t py-4">
          Protected by Supabase Auth & RLS. All access logged.
        </CardFooter>
      </Card>
    </div>
  );
}
