-- Fix NPT date calculation: now() is timestamptz; timezone('Asia/Kathmandu', now())
-- yields Asia/Kathmandu wall-clock time without double-shifting UTC offset.

alter table public.study_sessions
  alter column npt_date set default ((timezone('Asia/Kathmandu', now()))::date);

alter table public.study_goals
  alter column npt_date set default ((timezone('Asia/Kathmandu', now()))::date);

alter table public.qotd_submissions
  alter column npt_date set default ((timezone('Asia/Kathmandu', now()))::date);

alter table public.ai_usage_logs
  alter column npt_date set default ((timezone('Asia/Kathmandu', now()))::date);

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
    select (timezone('Asia/Kathmandu', now()))::date as today_d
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

revoke all on function public.compute_user_npt_streaks(uuid) from public, anon;
grant execute on function public.compute_user_npt_streaks(uuid) to authenticated;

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
      (date_trunc('week', timezone('Asia/Kathmandu', now())) at time zone 'Asia/Kathmandu') as week_start,
      now() as now_utc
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

revoke all on function public.get_qotd_weekly_rankings(uuid) from public, anon;
grant execute on function public.get_qotd_weekly_rankings(uuid) to authenticated;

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
  v_now_utc timestamptz := now();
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
      round(
        350.0 * (coalesce(mks.weighted_mock_avg, 0) / 100.0)
        * (1.0 - exp(-(coalesce(mks.weighted_tests, 0)) / 3.0)),
        2
      )::numeric(6,2) as mock_score,
      round(
        200.0 * least(
          1.0,
          0.80 * least(1.0, coalesce(ad.active_days, 0)::numeric / v_day_target::numeric)
          + 0.20 * least(1.0, coalesce(gs.goals_done, 0)::numeric / 5.0)
        ),
        2
      )::numeric(6,2) as consistency_score,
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

revoke all on function public.get_pathway_leaderboard(text, text, text) from public, anon;
grant execute on function public.get_pathway_leaderboard(text, text, text) to authenticated;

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
  v_now_utc timestamptz := now();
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
    left join badge_counts bs on bs.user_id = ss.user_id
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

revoke all on function public.capture_previous_leaderboard_snapshot(text, text) from public, anon;
grant execute on function public.capture_previous_leaderboard_snapshot(text, text) to authenticated;
