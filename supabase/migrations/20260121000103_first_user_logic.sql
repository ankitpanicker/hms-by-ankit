-- =============================================
-- FIRST USER SUPERADMIN ASSIGNMENT
-- =============================================

-- Function to assign superadmin role to first user
CREATE OR REPLACE FUNCTION public.assign_first_user_superadmin()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_count INTEGER;
BEGIN
  -- Count existing users (excluding the one being created)
  SELECT COUNT(*) INTO user_count FROM auth.users WHERE id != NEW.id;
  
  -- If this is the first user, assign superadmin role
  IF user_count = 0 THEN
    INSERT INTO public.user_roles (user_id, role, granted_by)
    VALUES (NEW.id, 'superadmin', NEW.id);
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger to run after profile is created (which happens after user creation)
CREATE OR REPLACE FUNCTION public.check_and_assign_superadmin()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  profile_count INTEGER;
BEGIN
  -- Count existing profiles (excluding the one being created)
  SELECT COUNT(*) INTO profile_count FROM public.profiles WHERE id != NEW.id;
  
  -- If this is the first profile, assign superadmin role
  IF profile_count = 0 THEN
    INSERT INTO public.user_roles (user_id, role, granted_by)
    VALUES (NEW.id, 'superadmin', NEW.id);
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger on profile creation for first-user superadmin
CREATE TRIGGER on_first_profile_assign_superadmin
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.check_and_assign_superadmin();