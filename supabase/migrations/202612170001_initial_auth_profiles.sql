-- CEE Nepal - Milestone 2 Migration: Profiles, Roles, and Row Level Security
-- Run this in Supabase SQL Editor or via `supabase db push`.

-- 1. Profiles table linked 1:1 to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  email text not null,
  avatar_url text,
  learning_pathway text not null default 'cee-mecee-bl'
    check (learning_pathway in ('cee-mecee-bl', 'neb-pcb', 'prc')),
  role text not null default 'student'
    check (role in ('student', 'admin')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 2. Keep updated_at current on every update
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- 3. Security helper: check whether the authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- 4. Security helper: return the caller's current persisted role
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.profiles
  where id = auth.uid();
$$;

-- 5. Prevent client-side role escalation even if someone calls PostgREST directly
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role
     and coalesce(current_setting('request.jwt.claim.role', true), '') in ('authenticated', 'anon') then
    raise exception 'Role cannot be changed through client requests.';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_role_escalation on public.profiles;
create trigger profiles_prevent_role_escalation
  before update on public.profiles
  for each row
  execute function public.prevent_profile_role_escalation();

-- 6. Automatically create a student profile when a new user registers
--    NOTE: role is ALWAYS hardcoded to 'student' regardless of signup metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_name text;
  requested_pathway text;
begin
  requested_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    split_part(coalesce(new.email, 'Student'), '@', 1)
  );

  requested_pathway := new.raw_user_meta_data ->> 'learning_pathway';
  if requested_pathway not in ('cee-mecee-bl', 'neb-pcb', 'prc') then
    requested_pathway := 'cee-mecee-bl';
  end if;

  insert into public.profiles (id, full_name, email, avatar_url, learning_pathway, role)
  values (
    new.id,
    requested_name,
    coalesce(new.email, ''),
    nullif(trim(new.raw_user_meta_data ->> 'avatar_url'), ''),
    requested_pathway,
    'student'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- 7. Enable Row Level Security
alter table public.profiles enable row level security;

-- Students can read only their own profile
drop policy if exists "Students can read own profile" on public.profiles;
create policy "Students can read own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

-- Admins can read all profiles
drop policy if exists "Admins can read all profiles" on public.profiles;
create policy "Admins can read all profiles"
  on public.profiles
  for select
  to authenticated
  using (public.is_admin());

-- Allow authenticated users to insert only their own 'student' profile (fallback if trigger didn't run)
drop policy if exists "Students can insert own student profile" on public.profiles;
create policy "Students can insert own student profile"
  on public.profiles
  for insert
  to authenticated
  with check (
    auth.uid() = id
    and role = 'student'
  );

-- Students can update ONLY their own profile and CANNOT alter their role
drop policy if exists "Students can update own profile" on public.profiles;
create policy "Students can update own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = public.current_user_role()
  );

-- 8. Optional public bucket for student profile photos scoped per user folder
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "Avatar images are publicly viewable" on storage.objects;
create policy "Avatar images are publicly viewable"
  on storage.objects
  for select
  using (bucket_id = 'avatars');

drop policy if exists "Users can upload their own avatar" on storage.objects;
create policy "Users can upload their own avatar"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update their own avatar" on storage.objects;
create policy "Users can update their own avatar"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete their own avatar" on storage.objects;
create policy "Users can delete their own avatar"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
