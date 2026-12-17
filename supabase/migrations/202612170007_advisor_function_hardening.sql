-- CEE Nepal - Milestone 8 Advisor Hardening: Immutable search_path & Restricted RPC Execution

-- 1. Set explicit search_path = public on remaining functions
alter function public.set_updated_at() set search_path = public;
alter function public.prevent_profile_role_escalation() set search_path = public;
alter function public.is_lesson_published(uuid) set search_path = public;
alter function public.prevent_client_answer_grading() set search_path = public;

-- 2. Trigger functions should never be directly callable via PostgREST RPC
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.enforce_exam_attempt_integrity() from public, anon, authenticated;

-- 3. Restrict finalize_exam_attempt to authenticated users only (never anon)
revoke all on function public.finalize_exam_attempt(uuid) from public, anon;
grant execute on function public.finalize_exam_attempt(uuid) to authenticated;

-- 4. Prevent anonymous callers from probing role-check helpers via RPC
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

revoke all on function public.current_user_role() from public, anon;
grant execute on function public.current_user_role() to authenticated;
