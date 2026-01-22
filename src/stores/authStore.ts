import { create } from 'zustand';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { auditService } from '@/services/auditService';
import type { Session } from '@supabase/supabase-js';
import { User } from '@/types/auth.types';
import type { UserRole } from '@/types/auth.types';


/* ======================================================
   STORE SHAPE
   ====================================================== */
interface AuthState {
  user: User | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginAttempts: number;

  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

/* ======================================================
   ROLE GUARD (STRICT)
   ====================================================== */
const ALLOWED_ROLES = [
  'superadmin',
  'admin',
  'doctor',
  'nurse',
  'reception',
  'lab',
  'pharmacy',
  'accounts',
] as const;


function isUserRole(role: string): role is UserRole {
  return [
    'superadmin',
    'admin',
    'doctor',
    'nurse',
    'reception',
    'lab',
    'pharmacy',
    'accounts',
  ].includes(role);
}

/* ======================================================
   CENTRAL USER RESOLVER
   ====================================================== */
async function resolveUser(session: Session): Promise<User> {
  const supaUser = session.user;
  if (!supaUser) throw new Error('Session missing user');

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('full_name, department, branch_id, is_doctor, is_staff, is_active')
    .eq('id', supaUser.id)
    .single();

  if (profileError || !profile) {
    throw profileError ?? new Error('Profile not found');
  }

  const { data: roleRows, error: roleError } = await supabase
    .from('user_roles' as any)
    .select('role')
    .eq('user_id', supaUser.id);

  if (roleError) throw roleError;

  const roleList: UserRole[] = (roleRows ?? [])
    .map((r: { role: string }) => r.role)
    .filter(isUserRole);


  return {
    id: supaUser.id,
    email: supaUser.email ?? '',
    name: profile.full_name ?? 'User',
    roles: roleList,
    department: profile.department ?? undefined,
    branch_id: profile.branch_id ?? undefined,
    is_doctor: profile.is_doctor ?? false,
    is_staff: profile.is_staff ?? false,
    isAdmin: roleList.some(
      r => r === 'admin' || r === 'superadmin'
    ),
    avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${supaUser.id}`,
  };


}


/* ======================================================
   AUTH STORE
   ====================================================== */
export const useAuthStore = create<AuthState>((set, get) => {
  let authSubscription: { unsubscribe: () => void } | null = null;

  return {
    user: null,
    session: null,
    isAuthenticated: false,
    isLoading: true,
    loginAttempts: 0,

    initialize: async () => {
      if (!authSubscription) {
        const { data } = supabase.auth.onAuthStateChange(
          async (_event, session) => {
            try {
              if (!session) {
                set({
                  user: null,
                  session: null,
                  isAuthenticated: false,
                  isLoading: false,
                });
                return;
              }

              const user = await resolveUser(session);
              set({
                user,
                session,
                isAuthenticated: true,
                isLoading: false,
              });
            } catch (err) {
              console.error('Auth listener error:', err);
              set({
                user: null,
                session: null,
                isAuthenticated: false,
                isLoading: false,
              });
            }
          }
        );

        authSubscription = data.subscription;
      }

      try {
        set({ isLoading: true });

        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;

        if (!data.session) {
          set({
            user: null,
            session: null,
            isAuthenticated: false,
            isLoading: false,
          });
          return;
        }

        const user = await resolveUser(data.session);
        set({
          user,
          session: data.session,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch (err) {
        console.error('Auth initialize failed:', err);
        set({
          user: null,
          session: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    },

    login: async (email, password) => {
      const { loginAttempts } = get();

      if (loginAttempts > 0) {
        const waitTime = Math.min(
          Math.pow(2, loginAttempts - 1) * 1000,
          30000
        );
        await new Promise(res => setTimeout(res, waitTime));
      }

      set({ isLoading: true });

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.session) {
        set({
          loginAttempts: loginAttempts + 1,
          isLoading: false,
        });

        toast({
          variant: "destructive",
          title: "Login Failed",
          description: error?.message ?? "Unable to sign in",
        });

        throw error;
      }

      try {
        const user = await resolveUser(data.session);

        set({
          user,
          session: data.session,
          isAuthenticated: true,
          isLoading: false,
          loginAttempts: 0,
        });
      } catch (err) {
        set({ isLoading: false });

        toast({
          variant: "destructive",
          title: "Account Error",
          description:
            "Your account is not fully configured. Please contact admin.",
        });

        throw err;
      }
    },

    logout: async () => {
      set({ isLoading: true });

      const { error } = await supabase.auth.signOut();

      if (!error) {
        auditService.log({
          action: 'LOGOUT',
          table_name: 'auth',
          new_values: { reason: 'user_initiated' },
        } as any);
      }

      set({
        user: null,
        session: null,
        isAuthenticated: false,
        isLoading: false,
      });
    },
  };
});
