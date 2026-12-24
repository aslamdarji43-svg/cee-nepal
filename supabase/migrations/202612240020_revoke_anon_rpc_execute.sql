-- Revoke PUBLIC/anon execute on SECURITY DEFINER functions (Supabase linter 0028)
-- Trigger functions do not need authenticated execute either.

revoke all on function public.accept_community_solution(uuid, uuid) from public, anon;
grant execute on function public.accept_community_solution(uuid, uuid) to authenticated;

revoke all on function public.capture_previous_leaderboard_snapshot(text, text) from public, anon;
grant execute on function public.capture_previous_leaderboard_snapshot(text, text) to authenticated;

revoke all on function public.complete_study_room_timer(uuid) from public, anon;
grant execute on function public.complete_study_room_timer(uuid) to authenticated;

revoke all on function public.compute_user_npt_streaks(uuid) from public, anon;
grant execute on function public.compute_user_npt_streaks(uuid) to authenticated;

revoke all on function public.evaluate_my_achievements() from public, anon;
grant execute on function public.evaluate_my_achievements() to authenticated;

revoke all on function public.get_pathway_leaderboard(text, text, text) from public, anon;
grant execute on function public.get_pathway_leaderboard(text, text, text) to authenticated;

revoke all on function public.get_qotd_public_stats(uuid) from public, anon;
grant execute on function public.get_qotd_public_stats(uuid) to authenticated;

revoke all on function public.get_qotd_weekly_rankings(uuid) from public, anon;
grant execute on function public.get_qotd_weekly_rankings(uuid) to authenticated;

revoke all on function public.join_study_room_by_invite(text) from public, anon;
grant execute on function public.join_study_room_by_invite(text) to authenticated;

revoke all on function public.record_qotd_view(uuid) from public, anon;
grant execute on function public.record_qotd_view(uuid) to authenticated;

revoke all on function public.submit_qotd_answer(uuid, text) from public, anon;
grant execute on function public.submit_qotd_answer(uuid, text) to authenticated;

revoke all on function public.is_study_room_member(uuid, uuid) from public, anon;
grant execute on function public.is_study_room_member(uuid, uuid) to authenticated;

revoke all on function public.is_study_room_moderator(uuid, uuid) from public, anon;
grant execute on function public.is_study_room_moderator(uuid, uuid) to authenticated;

revoke all on function public.can_access_study_room(uuid, uuid) from public, anon;
grant execute on function public.can_access_study_room(uuid, uuid) to authenticated;

revoke all on function public.sync_reply_helpful_count() from public, anon, authenticated;
revoke all on function public.sync_student_public_card() from public, anon, authenticated;
revoke all on function public.trigger_eval_achievements_on_activity() from public, anon, authenticated;
