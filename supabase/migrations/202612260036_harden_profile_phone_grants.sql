-- Harden search_path and explicit anon/public execute grants on auth profile helper functions.
alter function public.prevent_profile_role_escalation()
  set search_path = public;

revoke all on function public.save_optional_profile_phone(text) from public, anon;
grant execute on function public.save_optional_profile_phone(text) to authenticated;

revoke all on function public.sync_profile_auth_verification() from public, anon, authenticated;
