-- 20260706050341_onboarding_schools_policy_and_default_role_trigger.sql
--
-- STATUS: ALREADY APPLIED to vlaxxecrovvwitohmdab.
-- Recorded in supabase_migrations.schema_migrations as version 20260706050341.
-- This file is a backfill: the migration was applied via Supabase MCP from the
-- Web Hub Cloud repo before the tqi-website lineage was declared canonical.
-- Do not re-run. Present so repo and database agree.
--
-- Depends on: schema.sql (schools, profiles, user_roles, app_role).

-- Onboarding: a signed-in teacher may create the school row they are joining.
-- INTENTIONAL. Advisor flags this as permissive INSERT. Never "fix" it.
drop policy if exists "authenticated add schools" on public.schools;
create policy "authenticated add schools" on public.schools
  for insert to authenticated
  with check (auth.uid() is not null);

-- Belt-and-braces default role. handle_new_user() already does this on
-- auth.users insert; this covers profile rows created by any other path.
-- Idempotent by on-conflict.
create or replace function public.ensure_default_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_roles (user_id, role)
  values (new.id, 'teacher')
  on conflict (user_id, role) do nothing;
  return new;
end;
$$;

drop trigger if exists profiles_default_role on public.profiles;
create trigger profiles_default_role
  after insert on public.profiles
  for each row execute function public.ensure_default_role();
