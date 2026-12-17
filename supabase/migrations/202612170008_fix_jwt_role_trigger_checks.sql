-- CEE Nepal - Milestone 8 Live QA Security Fix:
-- Fixes trigger role detection in PostgREST (where current_user is 'authenticated'/'anon'
-- rather than legacy request.jwt.claim.role GUC) so students cannot modify role, suspension
-- fields, or answer grading fields directly.

create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user in ('authenticated', 'anon') then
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

create or replace function public.prevent_client_answer_grading()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user in ('authenticated', 'anon') then
    if new.is_correct is distinct from old.is_correct
       or new.marks_awarded is distinct from old.marks_awarded then
      raise exception 'Scoring fields cannot be modified directly by clients.';
    end if;
  end if;
  return new;
end;
$$;
