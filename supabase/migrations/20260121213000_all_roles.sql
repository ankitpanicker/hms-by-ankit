DO $$
DECLARE
  v_branch uuid := 'aed1ab04-942f-48fa-8d21-941f81c98d6b';
BEGIN

  -- ============================
  -- ADMIN / SUPERADMIN
  -- ============================
  update public.profiles
  set branch_id = v_branch, department = 'ADMIN'
  where email = 'admin@careconnect.in';

  insert into public.user_roles (user_id, role)
  select u.id, r.app_role
  from auth.users u
  cross join unnest(array['admin','superadmin']::app_role[]) AS r(app_role)
  where u.email = 'admin@careconnect.in'
  and not exists (
    select 1
    from public.user_roles ur
    where ur.user_id = u.id
      and ur.role = r.app_role
  );

  -- ============================
  -- DOCTOR
  -- ============================
  update public.profiles
  set branch_id = v_branch, department = 'DOCTOR'
  where email = 'doctor@careconnect.in';

  insert into public.user_roles (user_id, role)
  select u.id, 'doctor'
  from auth.users u
  where u.email = 'doctor@careconnect.in'
  and not exists (
    select 1 from public.user_roles ur
    where ur.user_id = u.id and ur.role = 'doctor'
  );

  -- ============================
  -- NURSE
  -- ============================
  update public.profiles
  set branch_id = v_branch, department = 'NURSE'
  where email = 'nurse@careconnect.in';

  insert into public.user_roles (user_id, role)
  select u.id, 'nurse'
  from auth.users u
  where u.email = 'nurse@careconnect.in'
  and not exists (
    select 1 from public.user_roles ur
    where ur.user_id = u.id and ur.role = 'nurse'
  );

  -- ============================
  -- RECEPTION
  -- ============================
  update public.profiles
  set branch_id = v_branch, department = 'RECEPTION'
  where email = 'reception@careconnect.in';

  insert into public.user_roles (user_id, role)
  select u.id, 'reception'
  from auth.users u
  where u.email = 'reception@careconnect.in'
  and not exists (
    select 1 from public.user_roles ur
    where ur.user_id = u.id and ur.role = 'reception'
  );

  -- ============================
  -- LAB
  -- ============================
  update public.profiles
  set branch_id = v_branch, department = 'LAB'
  where email = 'lab@careconnect.in';

  insert into public.user_roles (user_id, role)
  select u.id, 'lab'
  from auth.users u
  where u.email = 'lab@careconnect.in'
  and not exists (
    select 1 from public.user_roles ur
    where ur.user_id = u.id and ur.role = 'lab'
  );

  -- ============================
  -- PHARMACY
  -- ============================
  update public.profiles
  set branch_id = v_branch, department = 'PHARMACY'
  where email = 'pharmacy@careconnect.in';

  insert into public.user_roles (user_id, role)
  select u.id, 'pharmacy'
  from auth.users u
  where u.email = 'pharmacy@careconnect.in'
  and not exists (
    select 1 from public.user_roles ur
    where ur.user_id = u.id and ur.role = 'pharmacy'
  );

  -- ============================
  -- BILLING
  -- ============================
  update public.profiles
  set branch_id = v_branch, department = 'BILLING'
  where email = 'billing@careconnect.in';

  insert into public.user_roles (user_id, role)
  select u.id, 'billing'
  from auth.users u
  where u.email = 'billing@careconnect.in'
  and not exists (
    select 1 from public.user_roles ur
    where ur.user_id = u.id and ur.role = 'billing'
  );

  -- ============================
  -- ACCOUNTS
  -- ============================
  update public.profiles
  set branch_id = v_branch, department = 'ACCOUNTS'
  where email = 'accounts@careconnect.in';

  insert into public.user_roles (user_id, role)
  select u.id, 'accounts'
  from auth.users u
  where u.email = 'accounts@careconnect.in'
  and not exists (
    select 1 from public.user_roles ur
    where ur.user_id = u.id and ur.role = 'accounts'
  );

END $$;
