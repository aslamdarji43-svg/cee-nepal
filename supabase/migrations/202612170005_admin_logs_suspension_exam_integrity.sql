-- CEE Nepal - Milestone 6 Migration: Admin Activity Logs, Account Suspension & Exam Versioning
-- Run after migrations 0001, 0002, 0003, and 0004.

-- 1. Add safe account suspension columns to public.profiles
alter table public.profiles
  add column if not exists is_suspended boolean not null default false,
  add column if not exists suspended_at timestamptz,
  add column if not exists suspension_reason text;

create index if not exists profiles_role_created_idx
  on public.profiles (role, created_at desc);

-- Upgrade privilege escalation trigger so students cannot modify role OR suspension status
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
as $$
begin
  if coalesce(current_setting('request.jwt.claim.role', true), '') in ('authenticated', 'anon')
     and current_user <> 'postgres' then
    if new.role is distinct from old.role then
      raise exception 'Role cannot be changed through client requests.';
    end if;

    if (
      new.is_suspended is distinct from old.is_suspended
      or new.suspended_at is distinct from old.suspended_at
      or new.suspension_reason is distinct from old.suspension_reason
    ) and not public.is_admin() then
      raise exception 'Only administrators can change account suspension status.';
    end if;
  end if;
  return new;
end;
$$;

drop policy if exists "Admins can update student suspension status" on public.profiles;
create policy "Admins can update student suspension status"
  on public.profiles
  for update
  to authenticated
  using ((select public.is_admin()))
  with check (
    (select public.is_admin())
    and role = (select p.role from public.profiles p where p.id = profiles.id)
  );

-- 2. Add exam versioning for integrity across active/completed attempts
alter table public.exams
  add column if not exists version integer not null default 1 check (version >= 1);

alter table public.exam_attempts
  add column if not exists exam_version integer not null default 1 check (exam_version >= 1);

-- 3. Admin Activity Logs (audit trail without secrets)
create table if not exists public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles (id) on delete cascade,
  action text not null check (char_length(trim(action)) >= 2),
  resource_type text not null check (char_length(trim(resource_type)) >= 2),
  resource_id text,
  summary text not null check (char_length(trim(summary)) >= 2),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists admin_activity_logs_created_idx
  on public.admin_activity_logs (created_at desc);

create index if not exists admin_activity_logs_admin_idx
  on public.admin_activity_logs (admin_id, created_at desc);

alter table public.admin_activity_logs enable row level security;

drop policy if exists "Admins can read activity logs" on public.admin_activity_logs;
create policy "Admins can read activity logs"
  on public.admin_activity_logs
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert own activity logs" on public.admin_activity_logs;
create policy "Admins can insert own activity logs"
  on public.admin_activity_logs
  for insert
  to authenticated
  with check (
    (select public.is_admin())
    and (select auth.uid()) = admin_id
  );
