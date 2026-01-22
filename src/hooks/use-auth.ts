import { useState, useEffect, useCallback } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Profile, AppRole } from "@/types/hms";`nimport type { UserRole } from "@/types/auth.types";

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  roles: AppRole[];
  isLoading: boolean;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    session: null,
    profile: null,
    roles: [],
    isLoading: true,
  });

  // Fetch user profile
  const fetchProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error("Error fetching profile:", error);
      return null;
    }
    return data;
  }, []);

  // Fetch user roles
  const fetchRoles = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);

    if (error) {
      console.error("Error fetching roles:", error);
      return [];
    }
    return data?.map((r) => r.role) || [];
  }, []);

  useEffect(() => {
    // Set up auth state listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setAuthState((prev) => ({
        ...prev,
        session,
        user: session?.user ?? null,
      }));

      // Defer profile/roles fetch to avoid deadlock
      if (session?.user) {
        setTimeout(() => {
          Promise.all([
            fetchProfile(session.user.id),
            fetchRoles(session.user.id),
          ]).then(([profile, roles]) => {
            setAuthState((prev) => ({
              ...prev,
              profile,
              roles,
              isLoading: false,
            }));
          });
        }, 0);
      } else {
        setAuthState((prev) => ({
          ...prev,
          profile: null,
          roles: [],
          isLoading: false,
        }));
      }
    });

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setAuthState((prev) => ({
        ...prev,
        session,
        user: session?.user ?? null,
      }));

      if (session?.user) {
        Promise.all([
          fetchProfile(session.user.id),
          fetchRoles(session.user.id),
        ]).then(([profile, roles]) => {
          setAuthState((prev) => ({
            ...prev,
            profile,
            roles,
            isLoading: false,
          }));
        });
      } else {
        setAuthState((prev) => ({ ...prev, isLoading: false }));
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile, fetchRoles]);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signUp = async (email: string, password: string, fullName?: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: {
          full_name: fullName,
        },
      },
    });
    return { error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  };

  const hasRole = useCallback(
    (role: AppRole) => {
      return authState.roles.includes(role);
    },
    [authState.roles]
  );

  const hasAnyRole = useCallback(
    (roles: AppRole[]) => {
      return roles.some((role) => authState.roles.includes(role));
    },
    [authState.roles]
  );

  return {
    ...authState,
    signIn,
    signUp,
    signOut,
    hasRole,
    hasAnyRole,
  };
}
