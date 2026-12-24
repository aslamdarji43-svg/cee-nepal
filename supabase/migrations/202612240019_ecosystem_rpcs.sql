-- CEE Nepal - Ecosystem Server-Side RPCs & Security Triggers
-- All sensitive scoring, achievement detection, QOTD answer checking,
-- private room joining, and normalized leaderboard ranking execute server-side.

-- ============================================================================
-- 1. ACHIEVEMENT EVALUATION ENGINE (23 BADGES, IDEMPOTENT, SERVER-VERIFIED)
-- ============================================================================

create or replace function public.compute_user_npt_streaks(p_user_id uuid)
returns table (
  current_streak integer,
  longest_streak integer,
  total_active_days integer
)
language sql
stable
security definer
set search_path = public
as $$
  with active_dates as (
    select distinct npt_date as d
    from public.study_sessions
    where user_id = p_user_id
    union
    select distinct (timezone('Asia/Kathmandu', coalesce(submitted_at, started_at)))::date as d
    from public.exam_attempts
    where user_id = p_user_id
      and status in ('submitted', 'expired')
    union
    select distinct (timezone('Asia/Kathmandu', last_accessed_at))::date as d
    from public.student_lesson_progress
    where user_id = p_user_id
      and status = 'completed'
    union
    select distinct npt_date as d
    from public.qotd_submissions
    where user_id = p_user_id
  ),
  numbered as (
    select
      d,
      (d - (row_number() over (order by d))::integer) as grp
    from active_dates
  ),
  islands as (
    select
      min(d) as start_d,
      max(d) as end_d,
      count(*)::integer as len
    from numbered
    group by grp
  ),
  npt_today as (
    select (timezone('Asia/Kathmandu', timezone('utc', now())))::date as today_d
  )
  select
    coalesce(
      (
        select i.len
        from islands i, npt_today t
        where i.end_d >= t.today_d - 1
        order by i.end_d desc
        limit 1
      ),
      0
    )::integer as current_streak,
    coalesce((select max(len) from islands), 0)::integer as longest_streak,
    coalesce((select count(*)::integer from active_dates), 0)::integer as total_active_days;
$$;

create or replace function public.evaluate_achievements_for_user(p_user_id uuid)
returns table (
  newly_unlocked_slug text,
  total_points integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_longest_streak integer := 0;
  v_total_active_days integer := 0;
  v_study_sessions_count integer := 0;
  v_study_minutes integer := 0;
  v_answered_mcqs integer := 0;
  v_correct_mcqs integer := 0;
  v_mcq_accuracy numeric := 0;
  v_completed_tests integer := 0;
  v_best_mock_pct numeric := 0;
  v_discussion_posts integer := 0;
  v_helpful_votes integer := 0;
  v_accepted_solutions integer := 0;
  v_rec record;
  v_eligible boolean;
  v_total_points integer := 0;
  v_unlocked text[] := '{}'::text[];
begin
  if p_user_id is null then
    return;
  end if;

  select s.longest_streak, s.total_active_days
  into v_longest_streak, v_total_active_days
  from public.compute_user_npt_streaks(p_user_id) s;

  select count(*)::integer, coalesce(sum(duration_minutes), 0)::integer
  into v_study_sessions_count, v_study_minutes
  from public.study_sessions
  where user_id = p_user_id;

  select
    count(*) filter (where aa.selected_label is not null)::integer,
    count(*) filter (where aa.is_correct = true)::integer
  into v_answered_mcqs, v_correct_mcqs
  from public.attempt_answers aa
  join public.exam_attempts ea on ea.id = aa.attempt_id
  where ea.user_id = p_user_id
    and ea.status in ('submitted', 'expired');

  if v_answered_mcqs > 0 then
    v_mcq_accuracy := (v_correct_mcqs::numeric / v_answered_mcqs::numeric) * 100.0;
  end if;

  select
    count(*)::integer,
    coalesce(max(case when total_questions >= 10 then accuracy_percent else 0 end), 0)
  into v_completed_tests, v_best_mock_pct
  from public.exam_attempts
  where user_id = p_user_id
    and status in ('submitted', 'expired');

  select
    (select count(*)::integer from public.community_threads where user_id = p_user_id)
    + (select count(*)::integer from public.community_replies where user_id = p_user_id)
  into v_discussion_posts;

  select
    coalesce(sum(helpful_count), 0)::integer,
    count(*) filter (where is_accepted = true)::integer
  into v_helpful_votes, v_accepted_solutions
  from public.community_replies
  where user_id = p_user_id;

  for v_rec in
    select slug, points
    from public.achievement_definitions
    order by display_order asc
  loop
    v_eligible := case v_rec.slug
      when 'first-study-session' then (v_study_sessions_count >= 1 or v_completed_tests >= 1 or v_total_active_days >= 1)
      when 'streak-3-day' then v_longest_streak >= 3
      when 'streak-7-day' then v_longest_streak >= 7
      when 'streak-30-day' then v_longest_streak >= 30
      when 'streak-100-day' then v_longest_streak >= 100
      when 'mcq-100' then v_answered_mcqs >= 100
      when 'mcq-500' then v_answered_mcqs >= 500
      when 'mcq-1000' then v_answered_mcqs >= 1000
      when 'mcq-5000' then v_answered_mcqs >= 5000
      when 'mcq-10000' then v_answered_mcqs >= 10000
      when 'hours-10' then v_study_minutes >= 600
      when 'hours-50' then v_study_minutes >= 3000
      when 'hours-100' then v_study_minutes >= 6000
      when 'hours-500' then v_study_minutes >= 30000
      when 'accuracy-90-mcq' then (v_answered_mcqs >= 50 and v_mcq_accuracy >= 90.0)
      when 'first-mock-test' then v_completed_tests >= 1
      when 'mock-80-score' then v_best_mock_pct >= 80.0
      when 'mock-90-score' then v_best_mock_pct >= 90.0
      when 'perfect-test-score' then v_best_mock_pct >= 100.0
      when 'first-discussion' then v_discussion_posts >= 1
      when 'helpful-50' then v_helpful_votes >= 50
      when 'helpful-100' then v_helpful_votes >= 100
      when 'first-accepted-solution' then v_accepted_solutions >= 1
      else false
    end;

    if v_eligible then
      insert into public.student_achievements (user_id, achievement_slug, points_awarded)
      values (p_user_id, v_rec.slug, v_rec.points)
      on conflict (user_id, achievement_slug) do nothing;

      if found then
        v_unlocked := array_append(v_unlocked, v_rec.slug);
      end if;
    end if;
  end loop;

  select coalesce(sum(points_awarded), 0)::integer
  into v_total_points
  from public.student_achievements
  where user_id = p_user_id;

  update public.profiles
  set total_achievement_points = v_total_points
  where id = p_user_id
    and total_achievement_points is distinct from v_total_points;

  if array_length(v_unlocked, 1) is null then
    return query select null::text, v_total_points;
  else
    for i in 1..array_length(v_unlocked, 1) loop
      newly_unlocked_slug := v_unlocked[i];
      total_points := v_total_points;
      return next;
    end loop;
  end if;
end;
$$;

create or replace function public.evaluate_my_achievements()
returns table (
  newly_unlocked_slug text,
  total_points integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  return query
  select * from public.evaluate_achievements_for_user(v_uid);
end;
$$;

revoke all on function public.evaluate_achievements_for_user(uuid) from public, anon, authenticated;
grant execute on function public.evaluate_my_achievements() to authenticated;

-- Automatically evaluate achievements whenever an exam attempt is finalized
create or replace function public.finalize_exam_attempt(p_attempt_id uuid)
returns public.exam_attempts
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid;
  v_attempt public.exam_attempts;
  v_now timestamptz := timezone('utc', now());
  v_final_status text;
  v_time_taken integer;
  v_correct integer := 0;
  v_incorrect integer := 0;
  v_unanswered integer := 0;
  v_marks numeric(8,2) := 0;
  v_accuracy numeric(5,2) := 0;
  v_row record;
  v_is_right boolean;
  v_award numeric(6,2);
begin
  v_uid := (select auth.uid());
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  select *
  into v_attempt
  from public.exam_attempts
  where id = p_attempt_id
  for update;

  if not found then
    raise exception 'Examination attempt not found.';
  end if;

  if v_attempt.user_id <> v_uid and not public.is_admin() then
    raise exception 'Unauthorized access to examination attempt.';
  end if;

  if v_attempt.status in ('submitted', 'expired') then
    return v_attempt;
  end if;

  if v_now >= v_attempt.expires_at then
    v_final_status := 'expired';
  else
    v_final_status := 'submitted';
  end if;

  v_time_taken := least(
    v_attempt.duration_minutes * 60,
    greatest(0, floor(extract(epoch from (v_now - v_attempt.started_at)))::integer)
  );

  for v_row in
    select
      aa.id as answer_id,
      aa.selected_label,
      qs.correct_label
    from public.attempt_answers aa
    join public.question_solutions qs on qs.question_id = aa.question_id
    where aa.attempt_id = p_attempt_id
  loop
    if v_row.selected_label is null then
      v_is_right := null;
      v_award := 0;
      v_unanswered := v_unanswered + 1;
    elsif v_row.selected_label = v_row.correct_label then
      v_is_right := true;
      v_award := v_attempt.marks_per_correct;
      v_correct := v_correct + 1;
      v_marks := v_marks + v_award;
    else
      v_is_right := false;
      v_award := -v_attempt.negative_marks_per_wrong;
      v_incorrect := v_incorrect + 1;
      v_marks := v_marks + v_award;
    end if;

    update public.attempt_answers
    set
      is_correct = v_is_right,
      marks_awarded = v_award
    where id = v_row.answer_id;
  end loop;

  if v_attempt.total_questions > 0 then
    v_accuracy := round((v_correct::numeric / v_attempt.total_questions::numeric) * 100, 2);
  end if;

  update public.exam_attempts
  set
    status = v_final_status,
    submitted_at = v_now,
    time_taken_seconds = v_time_taken,
    marks_obtained = v_marks,
    correct_count = v_correct,
    incorrect_count = v_incorrect,
    unanswered_count = v_unanswered,
    accuracy_percent = v_accuracy
  where id = p_attempt_id
  returning * into v_attempt;

  perform public.evaluate_achievements_for_user(v_attempt.user_id);

  return v_attempt;
end;
$$;

grant execute on function public.finalize_exam_attempt(uuid) to authenticated;

-- ============================================================================
-- 2. QUESTION OF THE DAY RPCs (NO PRE-CLOSE ANSWER EXPOSURE)
-- ============================================================================

create or replace function public.record_qotd_view(p_daily_question_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  v_viewed_at timestamptz;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  insert into public.qotd_views (daily_question_id, user_id)
  values (p_daily_question_id, v_uid)
  on conflict (daily_question_id, user_id) do nothing;

  select first_viewed_at into v_viewed_at
  from public.qotd_views
  where daily_question_id = p_daily_question_id and user_id = v_uid;

  return v_viewed_at;
end;
$$;
grant execute on function public.record_qotd_view(uuid) to authenticated;

create or replace function public.submit_qotd_answer(
  p_daily_question_id uuid,
  p_selected_label text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  v_now timestamptz := timezone('utc', now());
  v_dq public.daily_questions;
  v_sol public.daily_question_solutions;
  v_viewed_at timestamptz;
  v_resp_secs integer;
  v_is_correct boolean;
  v_pts integer;
  v_existing public.qotd_submissions;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  if p_selected_label not in ('A', 'B', 'C', 'D') then
    raise exception 'Invalid option selected.';
  end if;

  select * into v_dq
  from public.daily_questions
  where id = p_daily_question_id
    and is_published = true;

  if not found then
    raise exception 'Daily question not found.';
  end if;

  if v_now < v_dq.opens_at then
    raise exception 'This daily question has not opened yet.';
  end if;

  if v_now >= v_dq.closes_at then
    raise exception 'This daily question has already closed.';
  end if;

  select * into v_existing
  from public.qotd_submissions
  where daily_question_id = p_daily_question_id and user_id = v_uid;

  if found then
    return jsonb_build_object(
      'alreadySubmitted', true,
      'selectedLabel', v_existing.selected_label,
      'submittedAt', v_existing.submitted_at,
      'responseSeconds', v_existing.response_seconds,
      'closed', false
    );
  end if;

  select * into v_sol
  from public.daily_question_solutions
  where daily_question_id = p_daily_question_id;

  if not found then
    raise exception 'Question solution is not configured yet.';
  end if;

  select first_viewed_at into v_viewed_at
  from public.qotd_views
  where daily_question_id = p_daily_question_id and user_id = v_uid;

  if v_viewed_at is null then
    v_resp_secs := 5;
  else
    v_resp_secs := greatest(1, least(86400, floor(extract(epoch from (v_now - v_viewed_at)))::integer));
  end if;

  v_is_correct := (p_selected_label = v_sol.correct_label);
  v_pts := case when v_is_correct then v_dq.points_reward else 5 end;

  insert into public.qotd_submissions (
    daily_question_id,
    user_id,
    pathway_id,
    selected_label,
    is_correct,
    points_awarded,
    response_seconds,
    submitted_at,
    npt_date
  ) values (
    p_daily_question_id,
    v_uid,
    v_dq.pathway_id,
    p_selected_label,
    v_is_correct,
    v_pts,
    v_resp_secs,
    v_now,
    (timezone('Asia/Kathmandu', v_now))::date
  )
  on conflict (daily_question_id, user_id) do nothing
  returning * into v_existing;

  perform public.evaluate_achievements_for_user(v_uid);

  -- CRITICAL: Never reveal correctness or explanation before v_dq.closes_at
  return jsonb_build_object(
    'alreadySubmitted', false,
    'selectedLabel', p_selected_label,
    'submittedAt', v_now,
    'responseSeconds', v_resp_secs,
    'closed', false
  );
end;
$$;
grant execute on function public.submit_qotd_answer(uuid, text) to authenticated;

create or replace function public.get_qotd_public_stats(p_daily_question_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  v_now timestamptz := timezone('utc', now());
  v_dq public.daily_questions;
  v_is_closed boolean;
  v_is_admin boolean;
  v_total_subs integer := 0;
  v_correct_subs integer := 0;
  v_incorrect_subs integer := 0;
  v_eligible_students integer := 0;
  v_participation_pct numeric := 0;
  v_fastest jsonb := '[]'::jsonb;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  select * into v_dq from public.daily_questions where id = p_daily_question_id;
  if not found then
    return '{}'::jsonb;
  end if;

  v_is_admin := public.is_admin();
  v_is_closed := (v_now >= v_dq.closes_at) or v_is_admin;

  select count(*)::integer into v_total_subs
  from public.qotd_submissions
  where daily_question_id = p_daily_question_id;

  select count(*)::integer into v_eligible_students
  from public.student_public_cards c
  join public.pathways p on p.slug = c.learning_pathway
  where p.id = v_dq.pathway_id;

  if v_eligible_students > 0 then
    v_participation_pct := round(least(100.0, (v_total_subs::numeric / v_eligible_students::numeric) * 100.0), 1);
  end if;

  if v_is_closed then
    select
      count(*) filter (where is_correct = true)::integer,
      count(*) filter (where is_correct = false)::integer
    into v_correct_subs, v_incorrect_subs
    from public.qotd_submissions
    where daily_question_id = p_daily_question_id;

    select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb)
    into v_fastest
    from (
      select
        coalesce(c.display_handle, 'Student') as display_handle,
        c.avatar_url,
        qs.response_seconds,
        qs.points_awarded
      from public.qotd_submissions qs
      left join public.student_public_cards c on c.user_id = qs.user_id
      where qs.daily_question_id = p_daily_question_id
        and qs.is_correct = true
      order by qs.response_seconds asc, qs.submitted_at asc
      limit 5
    ) t;
  end if;

  return jsonb_build_object(
    'closed', v_is_closed,
    'totalSubmissions', v_total_subs,
    'eligibleStudents', v_eligible_students,
    'participationPercent', v_participation_pct,
    'correctCount', case when v_is_closed then v_correct_subs else null end,
    'incorrectCount', case when v_is_closed then v_incorrect_subs else null end,
    'fastestCorrect', v_fastest
  );
end;
$$;
grant execute on function public.get_qotd_public_stats(uuid) to authenticated;

create or replace function public.get_qotd_weekly_rankings(p_pathway_id uuid)
returns table (
  rank integer,
  user_id uuid,
  display_handle text,
  avatar_url text,
  total_points integer,
  correct_answers integer,
  attempts integer,
  avg_response_seconds integer
)
language sql
stable
security definer
set search_path = public
as $$
  with week_bounds as (
    select
      (date_trunc('week', timezone('Asia/Kathmandu', timezone('utc', now()))) at time zone 'Asia/Kathmandu') as week_start,
      timezone('utc', now()) as now_utc
  ),
  agg as (
    select
      qs.user_id,
      sum(
        case
          when dq.closes_at <= wb.now_utc then qs.points_awarded
          else 5
        end
      )::integer as total_points,
      count(*) filter (where dq.closes_at <= wb.now_utc and qs.is_correct = true)::integer as correct_answers,
      count(*)::integer as attempts,
      round(avg(qs.response_seconds))::integer as avg_response_seconds
    from public.qotd_submissions qs
    join public.daily_questions dq on dq.id = qs.daily_question_id
    cross join week_bounds wb
    where qs.pathway_id = p_pathway_id
      and qs.submitted_at >= wb.week_start
    group by qs.user_id
  )
  select
    row_number() over (order by a.total_points desc, a.correct_answers desc, a.avg_response_seconds asc)::integer as rank,
    a.user_id,
    coalesce(c.display_handle, 'Student') as display_handle,
    c.avatar_url,
    a.total_points,
    a.correct_answers,
    a.attempts,
    a.avg_response_seconds
  from agg a
  join public.student_public_cards c on c.user_id = a.user_id
  where c.show_on_leaderboard = true
  order by rank asc
  limit 25;
$$;
grant execute on function public.get_qotd_weekly_rankings(uuid) to authenticated;

-- ============================================================================
-- 3. NATIONAL STUDENT LEADERBOARD RPC (FAIR NORMALIZED WEIGHTED ALGORITHM)
-- ============================================================================
-- Weights:
--   MCQ Performance:     35% (max 350 pts) - difficulty-weighted accuracy + confidence curve (prevents farming 5 easy Qs)
--   Mock Test Avg:       35% (max 350 pts) - weighted test score % * confidence curve
--   Study Consistency:   20% (max 200 pts) - active NPT days + streak + completed goals
--   Achievement Points:  10% (max 100 pts) - verified badge points
-- Periods:
--   'weekly'   -> Monday 00:00:00 Asia/Kathmandu to now
--   'monthly'  -> 1st day of month 00:00:00 Asia/Kathmandu to now
--   'all_time' -> all verified records

create or replace function public.get_pathway_leaderboard(
  p_scope text,
  p_period text default 'weekly',
  p_history_key text default null
)
returns table (
  rank integer,
  user_id uuid,
  display_handle text,
  avatar_url text,
  learning_pathway text,
  neb_level text,
  showcased_badge_slugs text[],
  total_points numeric(8,2),
  mcq_score numeric(6,2),
  mock_score numeric(6,2),
  consistency_score numeric(6,2),
  achievement_score numeric(6,2),
  mcq_accuracy numeric(5,2),
  mcq_attempted integer,
  mock_average numeric(5,2),
  consistency_days integer,
  completed_goals integer,
  achievement_points integer,
  achievements_count integer,
  is_current_user boolean,
  is_hidden_opt_out boolean
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  v_now_utc timestamptz := timezone('utc', now());
  v_now_npt timestamp := timezone('Asia/Kathmandu', v_now_utc);
  v_period_start timestamptz;
  v_period_end timestamptz := v_now_utc;
  v_day_target integer;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  if p_scope not in ('cee-mecee-bl', 'neb-11', 'neb-12', 'prc') then
    raise exception 'Invalid leaderboard scope.';
  end if;

  if p_period not in ('weekly', 'monthly', 'all_time') then
    raise exception 'Invalid leaderboard period.';
  end if;

  -- Historical snapshot lookup when requested
  if p_history_key is not null and p_period in ('weekly', 'monthly') then
    return query
    select
      ls.rank,
      ls.user_id,
      ls.display_handle,
      ls.avatar_url,
      p.learning_pathway,
      p.neb_level,
      coalesce(c.showcased_badge_slugs, '{}'::text[]),
      ls.total_points,
      0::numeric(6,2) as mcq_score,
      0::numeric(6,2) as mock_score,
      0::numeric(6,2) as consistency_score,
      0::numeric(6,2) as achievement_score,
      ls.mcq_accuracy,
      0 as mcq_attempted,
      ls.mock_average,
      ls.consistency_days,
      0 as completed_goals,
      ls.achievement_points,
      (select count(*)::integer from public.student_achievements sa where sa.user_id = ls.user_id),
      (ls.user_id = v_uid) as is_current_user,
      false as is_hidden_opt_out
    from public.leaderboard_snapshots ls
    join public.profiles p on p.id = ls.user_id
    left join public.student_public_cards c on c.user_id = ls.user_id
    where ls.period_type = p_period
      and ls.period_key = p_history_key
      and ls.scope_key = p_scope
    order by ls.rank asc;
    return;
  end if;

  if p_period = 'weekly' then
    -- ISO week starts Monday 00:00:00 Asia/Kathmandu
    v_period_start := (date_trunc('week', v_now_npt)) at time zone 'Asia/Kathmandu';
    v_day_target := 7;
  elsif p_period = 'monthly' then
    v_period_start := (date_trunc('month', v_now_npt)) at time zone 'Asia/Kathmandu';
    v_day_target := 24;
  else
    v_period_start := '2020-01-01 00:00:00+00'::timestamptz;
    v_day_target := 60;
  end if;

  return query
  with scoped_students as (
    select
      c.user_id,
      c.display_handle,
      c.avatar_url,
      c.learning_pathway,
      c.neb_level,
      c.show_on_leaderboard,
      c.showcased_badge_slugs,
      c.total_achievement_points
    from public.student_public_cards c
    join public.profiles pr on pr.id = c.user_id
    where coalesce(pr.is_suspended, false) = false
      and pr.role = 'student'
      and (
        (p_scope = 'cee-mecee-bl' and c.learning_pathway = 'cee-mecee-bl')
        or (p_scope = 'prc' and c.learning_pathway = 'prc')
        or (p_scope = 'neb-11' and c.learning_pathway = 'neb-pcb' and coalesce(c.neb_level, 'class-11') = 'class-11')
        or (p_scope = 'neb-12' and c.learning_pathway = 'neb-pcb' and c.neb_level = 'class-12')
      )
  ),
  mcq_stats as (
    select
      ea.user_id,
      count(*) filter (where aa.selected_label is not null)::integer as attempted_cnt,
      count(*) filter (where aa.is_correct = true)::integer as correct_cnt,
      coalesce(sum(
        case
          when aa.selected_label is null then 0
          when q.difficulty = 'hard' then 1.25
          when q.difficulty = 'medium' then 1.00
          else 0.75
        end
      ), 0)::numeric as weighted_total,
      coalesce(sum(
        case
          when aa.is_correct = true and q.difficulty = 'hard' then 1.25
          when aa.is_correct = true and q.difficulty = 'medium' then 1.00
          when aa.is_correct = true then 0.75
          else 0
        end
      ), 0)::numeric as weighted_correct
    from public.exam_attempts ea
    join public.attempt_answers aa on aa.attempt_id = ea.id
    join public.questions q on q.id = aa.question_id
    join scoped_students ss on ss.user_id = ea.user_id
    where ea.status in ('submitted', 'expired')
      and coalesce(ea.submitted_at, ea.created_at) >= v_period_start
      and coalesce(ea.submitted_at, ea.created_at) <= v_period_end
    group by ea.user_id
  ),
  mock_stats as (
    select
      ea.user_id,
      coalesce(
        sum(ea.accuracy_percent * (case when ea.attempt_mode = 'configured_exam' then 1.5 else 1.0 end))
        / nullif(sum(case when ea.attempt_mode = 'configured_exam' then 1.5 else 1.0 end), 0),
        0
      )::numeric as weighted_mock_avg,
      coalesce(sum(case when ea.attempt_mode = 'configured_exam' then 1.5 else 1.0 end), 0)::numeric as weighted_tests
    from public.exam_attempts ea
    join scoped_students ss on ss.user_id = ea.user_id
    where ea.status in ('submitted', 'expired')
      and ea.total_questions >= 5
      and coalesce(ea.submitted_at, ea.created_at) >= v_period_start
      and coalesce(ea.submitted_at, ea.created_at) <= v_period_end
    group by ea.user_id
  ),
  activity_days as (
    select user_id, count(distinct d)::integer as active_days
    from (
      select user_id, npt_date as d
      from public.study_sessions
      where completed_at >= v_period_start and completed_at <= v_period_end
      union all
      select user_id, (timezone('Asia/Kathmandu', coalesce(submitted_at, started_at)))::date as d
      from public.exam_attempts
      where status in ('submitted', 'expired')
        and coalesce(submitted_at, started_at) >= v_period_start
        and coalesce(submitted_at, started_at) <= v_period_end
      union all
      select user_id, (timezone('Asia/Kathmandu', last_accessed_at))::date as d
      from public.student_lesson_progress
      where status = 'completed'
        and last_accessed_at >= v_period_start
        and last_accessed_at <= v_period_end
      union all
      select user_id, npt_date as d
      from public.qotd_submissions
      where submitted_at >= v_period_start and submitted_at <= v_period_end
    ) raw_days
    group by user_id
  ),
  goals_stats as (
    select
      user_id,
      count(*) filter (where is_completed = true and completed_at >= v_period_start)::integer as goals_done
    from public.study_goals
    group by user_id
  ),
  badge_counts as (
    select
      user_id,
      count(*)::integer as badge_cnt,
      coalesce(sum(points_awarded) filter (where unlocked_at >= v_period_start), 0)::integer as period_pts
    from public.student_achievements
    group by user_id
  ),
  scored as (
    select
      ss.user_id,
      ss.display_handle,
      ss.avatar_url,
      ss.learning_pathway,
      ss.neb_level,
      ss.show_on_leaderboard,
      ss.showcased_badge_slugs,
      coalesce(ms.attempted_cnt, 0) as mcq_attempted,
      case
        when coalesce(ms.attempted_cnt, 0) > 0
        then round((ms.correct_cnt::numeric / ms.attempted_cnt::numeric) * 100.0, 2)
        else 0::numeric(5,2)
      end as mcq_accuracy,
      round(coalesce(mks.weighted_mock_avg, 0), 2)::numeric(5,2) as mock_average,
      coalesce(ad.active_days, 0) as consistency_days,
      coalesce(gs.goals_done, 0) as completed_goals,
      case
        when p_period = 'all_time' then ss.total_achievement_points
        else coalesce(bc.period_pts, 0)
      end as period_achievement_pts,
      coalesce(bc.badge_cnt, 0) as achievements_count,

      -- 35% MCQ Performance (max 350)
      round(
        350.0 * (
          0.70 * (
            case when coalesce(ms.weighted_total, 0) > 0
              then (ms.weighted_correct / ms.weighted_total)
              else 0
            end
          ) * (1.0 - exp(-(coalesce(ms.attempted_cnt, 0))::numeric / 40.0))
          + 0.30 * least(1.0, ln(1.0 + coalesce(ms.weighted_correct, 0)) / ln(1.0 + 250.0))
        ),
        2
      )::numeric(6,2) as mcq_score,

      -- 35% Mock Test Performance (max 350)
      round(
        350.0 * (coalesce(mks.weighted_mock_avg, 0) / 100.0)
        * (1.0 - exp(-(coalesce(mks.weighted_tests, 0)) / 3.0)),
        2
      )::numeric(6,2) as mock_score,

      -- 20% Study Consistency + Completed Goals (max 200)
      round(
        200.0 * least(
          1.0,
          0.80 * least(1.0, coalesce(ad.active_days, 0)::numeric / v_day_target::numeric)
          + 0.20 * least(1.0, coalesce(gs.goals_done, 0)::numeric / 5.0)
        ),
        2
      )::numeric(6,2) as consistency_score,

      -- 10% Achievement Points (max 100)
      round(
        100.0 * least(
          1.0,
          (
            case
              when p_period = 'all_time' then ss.total_achievement_points
              else coalesce(bc.period_pts, 0)
            end
          )::numeric / (case when p_period = 'all_time' then 1500.0 else 400.0 end)
        ),
        2
      )::numeric(6,2) as achievement_score
    from scoped_students ss
    left join mcq_stats ms on ms.user_id = ss.user_id
    left join mock_stats mks on mks.user_id = ss.user_id
    left join activity_days ad on ad.user_id = ss.user_id
    left join goals_stats gs on gs.user_id = ss.user_id
    left join badge_counts bc on bc.user_id = ss.user_id
  ),
  ranked as (
    select
      row_number() over (
        order by
          (s.mcq_score + s.mock_score + s.consistency_score + s.achievement_score) desc,
          s.mcq_accuracy desc,
          s.consistency_days desc,
          s.user_id asc
      )::integer as rank,
      s.*
    from scored s
    where s.show_on_leaderboard = true
       or s.user_id = v_uid
  )
  select
    r.rank,
    r.user_id,
    case
      when r.show_on_leaderboard = false and r.user_id <> v_uid then 'Hidden Student'
      else r.display_handle
    end as display_handle,
    r.avatar_url,
    r.learning_pathway,
    r.neb_level,
    r.showcased_badge_slugs,
    round((r.mcq_score + r.mock_score + r.consistency_score + r.achievement_score), 2)::numeric(8,2) as total_points,
    r.mcq_score,
    r.mock_score,
    r.consistency_score,
    r.achievement_score,
    r.mcq_accuracy,
    r.mcq_attempted,
    r.mock_average,
    r.consistency_days,
    r.completed_goals,
    r.period_achievement_pts as achievement_points,
    r.achievements_count,
    (r.user_id = v_uid) as is_current_user,
    (not r.show_on_leaderboard) as is_hidden_opt_out
  from ranked r
  order by r.rank asc
  limit 100;
end;
$$;
grant execute on function public.get_pathway_leaderboard(text, text, text) to authenticated;

-- ============================================================================
-- 4. VIRTUAL STUDY ROOMS RPCs (INVITE JOIN & ANTI-SPAM TIMER COMPLETION)
-- ============================================================================

create or replace function public.join_study_room_by_invite(p_invite_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  v_room_id uuid;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  select id into v_room_id
  from public.study_rooms
  where upper(trim(invite_code)) = upper(trim(p_invite_code))
    and is_active = true;

  if v_room_id is null then
    raise exception 'Invalid or expired study room invite code.';
  end if;

  insert into public.study_room_members (room_id, user_id, role)
  values (v_room_id, v_uid, 'member')
  on conflict (room_id, user_id) do update
  set last_seen_at = timezone('utc', now());

  return v_room_id;
end;
$$;
grant execute on function public.join_study_room_by_invite(text) to authenticated;

create or replace function public.complete_study_room_timer(p_room_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  v_now timestamptz := timezone('utc', now());
  v_room public.study_rooms;
  v_member public.study_room_members;
  v_elapsed_mins integer;
  v_log_mins integer;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  select * into v_room from public.study_rooms where id = p_room_id and is_active = true;
  if not found then
    raise exception 'Study room not found.';
  end if;

  select * into v_member
  from public.study_room_members
  where room_id = p_room_id and user_id = v_uid;

  if not found then
    raise exception 'You must join this study room first.';
  end if;

  if v_room.timer_started_at is null or v_room.timer_ends_at is null then
    raise exception 'No active room timer to complete.';
  end if;

  v_elapsed_mins := greatest(1, floor(extract(epoch from (least(v_now, v_room.timer_ends_at) - v_room.timer_started_at)) / 60.0)::integer);
  v_log_mins := least(v_room.timer_duration_minutes, v_elapsed_mins);

  -- Deduplicate per active timer cycle (at least 1 minute after timer_started_at)
  if exists (
    select 1 from public.study_sessions
    where user_id = v_uid
      and room_id = p_room_id
      and completed_at >= v_room.timer_started_at
  ) then
    return jsonb_build_object('alreadyLogged', true, 'minutesLogged', 0);
  end if;

  insert into public.study_sessions (
    user_id,
    pathway_id,
    room_id,
    session_type,
    duration_minutes,
    notes,
    completed_at
  ) values (
    v_uid,
    v_room.pathway_id,
    p_room_id,
    'pomodoro',
    v_log_mins,
    'Room session: ' || left(v_room.title, 80),
    v_now
  );

  update public.study_room_members
  set
    completed_sessions = completed_sessions + 1,
    personal_progress_percent = least(100, personal_progress_percent + 25),
    last_seen_at = v_now
  where id = v_member.id;

  perform public.evaluate_achievements_for_user(v_uid);

  return jsonb_build_object(
    'alreadyLogged', false,
    'minutesLogged', v_log_mins,
    'completedSessions', v_member.completed_sessions + 1
  );
end;
$$;
grant execute on function public.complete_study_room_timer(uuid) to authenticated;


create or replace function public.capture_previous_leaderboard_snapshot(
  p_scope text,
  p_period text default 'weekly'
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  v_now_utc timestamptz := timezone('utc', now());
  v_now_npt timestamp := timezone('Asia/Kathmandu', v_now_utc);
  v_prev_start timestamptz;
  v_prev_end timestamptz;
  v_period_key text;
  v_day_target integer;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  if p_scope not in ('cee-mecee-bl', 'neb-11', 'neb-12', 'prc') then
    raise exception 'Invalid leaderboard scope.';
  end if;

  if p_period not in ('weekly', 'monthly') then
    raise exception 'Snapshot period must be weekly or monthly.';
  end if;

  if p_period = 'weekly' then
    v_prev_end := (date_trunc('week', v_now_npt)) at time zone 'Asia/Kathmandu';
    v_prev_start := ((date_trunc('week', v_now_npt) - interval '7 days')) at time zone 'Asia/Kathmandu';
    v_period_key := to_char((date_trunc('week', v_now_npt) - interval '7 days')::date, 'IYYY-"W"IW');
    v_day_target := 7;
  else
    v_prev_end := (date_trunc('month', v_now_npt)) at time zone 'Asia/Kathmandu';
    v_prev_start := ((date_trunc('month', v_now_npt) - interval '1 month')) at time zone 'Asia/Kathmandu';
    v_period_key := to_char((date_trunc('month', v_now_npt) - interval '1 month')::date, 'YYYY-MM');
    v_day_target := 24;
  end if;

  if exists (
    select 1 from public.leaderboard_snapshots
    where period_type = p_period and period_key = v_period_key and scope_key = p_scope
    limit 1
  ) then
    return v_period_key;
  end if;

  with scoped_students as (
    select
      c.user_id,
      c.display_handle,
      c.avatar_url,
      c.show_on_leaderboard
    from public.student_public_cards c
    join public.profiles pr on pr.id = c.user_id
    where coalesce(pr.is_suspended, false) = false
      and pr.role = 'student'
      and c.show_on_leaderboard = true
      and (
        (p_scope = 'cee-mecee-bl' and c.learning_pathway = 'cee-mecee-bl')
        or (p_scope = 'prc' and c.learning_pathway = 'prc')
        or (p_scope = 'neb-11' and c.learning_pathway = 'neb-pcb' and coalesce(c.neb_level, 'class-11') = 'class-11')
        or (p_scope = 'neb-12' and c.learning_pathway = 'neb-pcb' and c.neb_level = 'class-12')
      )
  ),
  mcq_stats as (
    select
      ea.user_id,
      count(*) filter (where aa.selected_label is not null)::integer as attempted_cnt,
      count(*) filter (where aa.is_correct = true)::integer as correct_cnt,
      coalesce(sum(case when aa.selected_label is null then 0 when q.difficulty = 'hard' then 1.25 when q.difficulty = 'medium' then 1.00 else 0.75 end), 0)::numeric as weighted_total,
      coalesce(sum(case when aa.is_correct = true and q.difficulty = 'hard' then 1.25 when aa.is_correct = true and q.difficulty = 'medium' then 1.00 when aa.is_correct = true then 0.75 else 0 end), 0)::numeric as weighted_correct
    from public.exam_attempts ea
    join public.attempt_answers aa on aa.attempt_id = ea.id
    join public.questions q on q.id = aa.question_id
    join scoped_students ss on ss.user_id = ea.user_id
    where ea.status in ('submitted', 'expired')
      and coalesce(ea.submitted_at, ea.created_at) >= v_prev_start
      and coalesce(ea.submitted_at, ea.created_at) < v_prev_end
    group by ea.user_id
  ),
  mock_stats as (
    select
      ea.user_id,
      coalesce(sum(ea.accuracy_percent * (case when ea.attempt_mode = 'configured_exam' then 1.5 else 1.0 end)) / nullif(sum(case when ea.attempt_mode = 'configured_exam' then 1.5 else 1.0 end), 0), 0)::numeric as weighted_mock_avg,
      coalesce(sum(case when ea.attempt_mode = 'configured_exam' then 1.5 else 1.0 end), 0)::numeric as weighted_tests
    from public.exam_attempts ea
    join scoped_students ss on ss.user_id = ea.user_id
    where ea.status in ('submitted', 'expired')
      and ea.total_questions >= 5
      and coalesce(ea.submitted_at, ea.created_at) >= v_prev_start
      and coalesce(ea.submitted_at, ea.created_at) < v_prev_end
    group by ea.user_id
  ),
  activity_days as (
    select user_id, count(distinct d)::integer as active_days
    from (
      select user_id, npt_date as d from public.study_sessions where completed_at >= v_prev_start and completed_at < v_prev_end
      union all
      select user_id, (timezone('Asia/Kathmandu', coalesce(submitted_at, started_at)))::date as d from public.exam_attempts where status in ('submitted', 'expired') and coalesce(submitted_at, started_at) >= v_prev_start and coalesce(submitted_at, started_at) < v_prev_end
      union all
      select user_id, (timezone('Asia/Kathmandu', last_accessed_at))::date as d from public.student_lesson_progress where status = 'completed' and last_accessed_at >= v_prev_start and last_accessed_at < v_prev_end
      union all
      select user_id, npt_date as d from public.qotd_submissions where submitted_at >= v_prev_start and submitted_at < v_prev_end
    ) raw_days
    group by user_id
  ),
  goals_stats as (
    select user_id, count(*) filter (where is_completed = true and completed_at >= v_prev_start and completed_at < v_prev_end)::integer as goals_done
    from public.study_goals group by user_id
  ),
  badge_stats as (
    select user_id, coalesce(sum(points_awarded) filter (where unlocked_at >= v_prev_start and unlocked_at < v_prev_end), 0)::integer as period_pts
    from public.student_achievements group by user_id
  ),
  scored as (
    select
      ss.user_id,
      ss.display_handle,
      ss.avatar_url,
      case when coalesce(ms.attempted_cnt, 0) > 0 then round((ms.correct_cnt::numeric / ms.attempted_cnt::numeric) * 100.0, 2) else 0::numeric(5,2) end as mcq_accuracy,
      round(coalesce(mks.weighted_mock_avg, 0), 2)::numeric(5,2) as mock_average,
      coalesce(ad.active_days, 0) as consistency_days,
      coalesce(bs.period_pts, 0) as achievement_points,
      round(
        350.0 * (0.70 * (case when coalesce(ms.weighted_total, 0) > 0 then (ms.weighted_correct / ms.weighted_total) else 0 end) * (1.0 - exp(-(coalesce(ms.attempted_cnt, 0))::numeric / 40.0)) + 0.30 * least(1.0, ln(1.0 + coalesce(ms.weighted_correct, 0)) / ln(1.0 + 250.0)))
        + 350.0 * (coalesce(mks.weighted_mock_avg, 0) / 100.0) * (1.0 - exp(-(coalesce(mks.weighted_tests, 0)) / 3.0))
        + 200.0 * least(1.0, 0.80 * least(1.0, coalesce(ad.active_days, 0)::numeric / v_day_target::numeric) + 0.20 * least(1.0, coalesce(gs.goals_done, 0)::numeric / 5.0))
        + 100.0 * least(1.0, coalesce(bs.period_pts, 0)::numeric / 400.0),
        2
      )::numeric(8,2) as total_points
    from scoped_students ss
    left join mcq_stats ms on ms.user_id = ss.user_id
    left join mock_stats mks on mks.user_id = ss.user_id
    left join activity_days ad on ad.user_id = ss.user_id
    left join goals_stats gs on gs.user_id = ss.user_id
    left join badge_stats bs on bs.user_id = ss.user_id
  ),
  ranked as (
    select
      row_number() over (order by total_points desc, mcq_accuracy desc, consistency_days desc, user_id asc)::integer as rnk,
      *
    from scored
    where total_points > 0
  )
  insert into public.leaderboard_snapshots (
    period_type, period_key, scope_key, user_id, display_handle, avatar_url,
    rank, total_points, mcq_accuracy, mock_average, consistency_days, achievement_points
  )
  select
    p_period, v_period_key, p_scope, user_id, display_handle, avatar_url,
    rnk, total_points, mcq_accuracy, mock_average, consistency_days, achievement_points
  from ranked
  on conflict (period_type, period_key, scope_key, user_id) do nothing;

  return v_period_key;
end;
$$;
grant execute on function public.capture_previous_leaderboard_snapshot(text, text) to authenticated;

-- ============================================================================
-- 5. NON-RECURSIVE STUDY ROOM RLS HELPERS & POLICIES
-- ============================================================================

create or replace function public.is_study_room_member(p_room_id uuid, p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.study_room_members
    where room_id = p_room_id and user_id = p_user_id
  );
$$;

create or replace function public.is_study_room_moderator(p_room_id uuid, p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.study_room_members
    where room_id = p_room_id and user_id = p_user_id and role = 'moderator'
  );
$$;

create or replace function public.can_access_study_room(p_room_id uuid, p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.study_rooms r
    where r.id = p_room_id
      and (
        (r.is_active = true and r.is_private = false)
        or r.created_by = p_user_id
        or public.is_study_room_member(r.id, p_user_id)
      )
  );
$$;

revoke all on function public.is_study_room_member(uuid, uuid) from public;
grant execute on function public.is_study_room_member(uuid, uuid) to authenticated;
revoke all on function public.is_study_room_moderator(uuid, uuid) from public;
grant execute on function public.is_study_room_moderator(uuid, uuid) to authenticated;
revoke all on function public.can_access_study_room(uuid, uuid) from public;
grant execute on function public.can_access_study_room(uuid, uuid) to authenticated;

drop policy if exists "Students read public or joined study rooms" on public.study_rooms;
create policy "Students read public or joined study rooms"
  on public.study_rooms for select to authenticated
  using (
    (is_active = true and is_private = false)
    or created_by = (select auth.uid())
    or (select public.is_admin())
    or public.is_study_room_member(id, (select auth.uid()))
  );

drop policy if exists "Room creators moderators or admins update room" on public.study_rooms;
create policy "Room creators moderators or admins update room"
  on public.study_rooms for update to authenticated
  using (
    created_by = (select auth.uid())
    or (select public.is_admin())
    or public.is_study_room_moderator(id, (select auth.uid()))
  )
  with check (
    created_by = (select auth.uid())
    or (select public.is_admin())
    or public.is_study_room_moderator(id, (select auth.uid()))
  );

drop policy if exists "Members read room participants" on public.study_room_members;
create policy "Members read room participants"
  on public.study_room_members for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.is_admin())
    or public.can_access_study_room(room_id, (select auth.uid()))
  );

drop policy if exists "Members update own presence or moderators manage" on public.study_room_members;
create policy "Members update own presence or moderators manage"
  on public.study_room_members for update to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.is_admin())
    or public.is_study_room_moderator(room_id, (select auth.uid()))
  )
  with check (
    user_id = (select auth.uid())
    or (select public.is_admin())
    or public.is_study_room_moderator(room_id, (select auth.uid()))
  );

drop policy if exists "Members leave room" on public.study_room_members;
create policy "Members leave room"
  on public.study_room_members for delete to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.is_admin())
    or public.is_study_room_moderator(room_id, (select auth.uid()))
  );

drop policy if exists "Room participants read messages" on public.study_room_messages;
create policy "Room participants read messages"
  on public.study_room_messages for select to authenticated
  using (
    is_deleted = false
    and (
      (select public.is_admin())
      or public.can_access_study_room(room_id, (select auth.uid()))
    )
  );

drop policy if exists "Authors moderators or admins soft-delete messages" on public.study_room_messages;
create policy "Authors moderators or admins soft-delete messages"
  on public.study_room_messages for update to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.is_admin())
    or public.is_study_room_moderator(room_id, (select auth.uid()))
  )
  with check (is_deleted = true or user_id = (select auth.uid()) or (select public.is_admin()));

-- ============================================================================
-- 6. AUTO-ACHIEVEMENT TRIGGERS FOR STUDY SESSIONS & COMMUNITY ACTIVITY
-- ============================================================================

create or replace function public.trigger_eval_achievements_on_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_target_user uuid;
begin
  if tg_table_name = 'community_helpful_votes' then
    select user_id into v_target_user
    from public.community_replies
    where id = new.reply_id;
  else
    v_target_user := new.user_id;
  end if;

  if v_target_user is not null then
    perform public.evaluate_achievements_for_user(v_target_user);
  end if;

  return new;
end;
$$;

drop trigger if exists study_sessions_eval_achievements on public.study_sessions;
create trigger study_sessions_eval_achievements
  after insert on public.study_sessions
  for each row
  execute function public.trigger_eval_achievements_on_activity();

drop trigger if exists community_threads_eval_achievements on public.community_threads;
create trigger community_threads_eval_achievements
  after insert on public.community_threads
  for each row
  execute function public.trigger_eval_achievements_on_activity();

drop trigger if exists community_replies_eval_achievements on public.community_replies;
create trigger community_replies_eval_achievements
  after insert on public.community_replies
  for each row
  execute function public.trigger_eval_achievements_on_activity();

drop trigger if exists community_helpful_votes_eval_achievements on public.community_helpful_votes;
create trigger community_helpful_votes_eval_achievements
  after insert on public.community_helpful_votes
  for each row
  execute function public.trigger_eval_achievements_on_activity();

create or replace function public.accept_community_solution(p_thread_id uuid, p_reply_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  v_owner uuid;
  v_reply_author uuid;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;
  select user_id into v_owner from public.community_threads where id = p_thread_id;
  if v_owner is null then
    raise exception 'Discussion thread not found.';
  end if;
  if v_owner <> v_uid and not public.is_admin() then
    raise exception 'Only the question author can accept a solution.';
  end if;
  select user_id into v_reply_author
  from public.community_replies
  where id = p_reply_id and thread_id = p_thread_id;
  if v_reply_author is null then
    raise exception 'Reply does not belong to this thread.';
  end if;

  update public.community_replies set is_accepted = false where thread_id = p_thread_id;
  update public.community_replies set is_accepted = true where id = p_reply_id;
  update public.community_threads set accepted_reply_id = p_reply_id where id = p_thread_id;

  perform public.evaluate_achievements_for_user(v_reply_author);
end;
$$;
grant execute on function public.accept_community_solution(uuid, uuid) to authenticated;

