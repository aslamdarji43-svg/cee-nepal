-- CEE Nepal - Advanced Learning Features Integration Migration
-- 1. Personal Mistake Notebook (auto-captured wrong MCQs + error categorization + improvement tracking)
-- 2. Smart Revision & Spaced Repetition (D1, D3, D7, D14, D30 flashcards & active recall logs)
-- 3. AI-Powered Adaptive Learning (saved gap analyses & personalized improvement plans)
-- 4. Realistic CEE Examination Simulator (extended attempt modes & percentile RPC)
-- 5. Smart Study Planner (exam date targets, daily/weekly schedules & missed-target rollover)

-- ============================================================================
-- 0. EXTEND exam_attempts FOR MISTAKE PRACTICE, ADAPTIVE PRACTICE & CEE SIMULATOR
-- ============================================================================

alter table public.exam_attempts
  drop constraint if exists exam_attempts_attempt_mode_check;

alter table public.exam_attempts
  add constraint exam_attempts_attempt_mode_check
  check (
    attempt_mode in (
      'custom_practice',
      'configured_exam',
      'mistake_practice',
      'adaptive_practice',
      'cee_simulator'
    )
  );

alter table public.exam_attempts
  add column if not exists simulator_tier text
    check (simulator_tier in ('full_200', 'half_100', 'sectional_50'));

-- ============================================================================
-- 1. PERSONAL MISTAKE NOTEBOOK
-- ============================================================================

create table if not exists public.mistake_notebook_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  pathway_id uuid not null references public.pathways (id) on delete cascade,
  subject_id uuid references public.subjects (id) on delete set null,
  chapter_id uuid references public.chapters (id) on delete set null,
  topic_id uuid references public.topics (id) on delete set null,
  last_attempt_id uuid references public.exam_attempts (id) on delete set null,
  last_selected_label text check (last_selected_label in ('A', 'B', 'C', 'D')),
  error_category text not null default 'uncategorized'
    check (
      error_category in (
        'uncategorized',
        'conceptual',
        'calculation',
        'silly',
        'forgotten_formula',
        'misreading'
      )
    ),
  student_note text not null default '' check (char_length(student_note) <= 1500),
  wrong_count integer not null default 1 check (wrong_count >= 1),
  correct_after_mistake_count integer not null default 0 check (correct_after_mistake_count >= 0),
  mastery_status text not null default 'unresolved'
    check (mastery_status in ('unresolved', 'improving', 'mastered')),
  last_wrong_at timestamptz not null default timezone('utc', now()),
  last_practiced_correct_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, question_id)
);

create index if not exists mistake_notebook_user_status_idx
  on public.mistake_notebook_entries (user_id, mastery_status, last_wrong_at desc);
create index if not exists mistake_notebook_user_subject_idx
  on public.mistake_notebook_entries (user_id, subject_id, chapter_id);

drop trigger if exists mistake_notebook_entries_set_updated_at on public.mistake_notebook_entries;
create trigger mistake_notebook_entries_set_updated_at
  before update on public.mistake_notebook_entries
  for each row
  execute function public.set_updated_at();

alter table public.mistake_notebook_entries enable row level security;

drop policy if exists "Students manage own mistake notebook" on public.mistake_notebook_entries;
create policy "Students manage own mistake notebook"
  on public.mistake_notebook_entries for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Backfill existing finalized wrong answers into mistake_notebook_entries safely
insert into public.mistake_notebook_entries (
  user_id,
  question_id,
  pathway_id,
  subject_id,
  chapter_id,
  topic_id,
  last_attempt_id,
  last_selected_label,
  wrong_count,
  last_wrong_at
)
select distinct on (ea.user_id, aa.question_id)
  ea.user_id,
  aa.question_id,
  q.pathway_id,
  q.subject_id,
  q.chapter_id,
  q.topic_id,
  ea.id,
  aa.selected_label,
  1,
  coalesce(ea.submitted_at, ea.created_at)
from public.attempt_answers aa
join public.exam_attempts ea on ea.id = aa.attempt_id
join public.questions q on q.id = aa.question_id
where ea.status in ('submitted', 'expired')
  and aa.is_correct = false
  and aa.selected_label is not null
order by ea.user_id, aa.question_id, coalesce(ea.submitted_at, ea.created_at) desc
on conflict (user_id, question_id) do nothing;

-- ============================================================================
-- 2. SMART REVISION & SPACED REPETITION (D1, D3, D7, D14, D30)
-- ============================================================================

create table if not exists public.revision_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  pathway_id uuid references public.pathways (id) on delete set null,
  subject_id uuid references public.subjects (id) on delete set null,
  chapter_id uuid references public.chapters (id) on delete set null,
  topic_id uuid references public.topics (id) on delete set null,
  source_question_id uuid references public.questions (id) on delete set null,
  front_prompt text not null check (char_length(trim(front_prompt)) >= 3 and char_length(front_prompt) <= 2000),
  back_answer text not null check (char_length(trim(back_answer)) >= 2 and char_length(back_answer) <= 3000),
  formula_hint text not null default '' check (char_length(formula_hint) <= 500),
  interval_stage text not null default 'D1'
    check (interval_stage in ('D1', 'D3', 'D7', 'D14', 'D30', 'MASTERED')),
  interval_days integer not null default 1 check (interval_days >= 1 and interval_days <= 180),
  ease_factor numeric(4,2) not null default 2.50,
  review_count integer not null default 0 check (review_count >= 0),
  lapse_count integer not null default 0 check (lapse_count >= 0),
  last_rating text check (last_rating in ('forgot', 'hard', 'good', 'easy')),
  due_npt_date date not null default ((timezone('Asia/Kathmandu', now()))::date),
  due_at timestamptz not null default timezone('utc', now()),
  last_reviewed_at timestamptz,
  is_forgotten_flag boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists revision_cards_user_due_idx
  on public.revision_cards (user_id, due_npt_date asc, interval_stage);
create index if not exists revision_cards_user_question_idx
  on public.revision_cards (user_id, source_question_id);

drop trigger if exists revision_cards_set_updated_at on public.revision_cards;
create trigger revision_cards_set_updated_at
  before update on public.revision_cards
  for each row
  execute function public.set_updated_at();

create table if not exists public.revision_review_logs (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.revision_cards (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  rating text not null check (rating in ('forgot', 'hard', 'good', 'easy')),
  recall_correct boolean not null default true,
  previous_stage text not null,
  new_stage text not null,
  npt_date date not null default ((timezone('Asia/Kathmandu', now()))::date),
  reviewed_at timestamptz not null default timezone('utc', now())
);

create index if not exists revision_review_logs_user_date_idx
  on public.revision_review_logs (user_id, npt_date desc);

alter table public.revision_cards enable row level security;
alter table public.revision_review_logs enable row level security;

drop policy if exists "Students manage own revision cards" on public.revision_cards;
create policy "Students manage own revision cards"
  on public.revision_cards for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students manage own revision review logs" on public.revision_review_logs;
create policy "Students manage own revision review logs"
  on public.revision_review_logs for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ============================================================================
-- 3. AI-POWERED ADAPTIVE LEARNING PLANS
-- ============================================================================

create table if not exists public.adaptive_learning_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  pathway_id uuid references public.pathways (id) on delete set null,
  recommended_difficulty text not null default 'medium'
    check (recommended_difficulty in ('easy', 'medium', 'hard')),
  weak_subject_names text[] not null default '{}'::text[],
  weak_chapter_ids uuid[] not null default '{}'::uuid[],
  plan_markdown text not null,
  model_used text,
  npt_date date not null default ((timezone('Asia/Kathmandu', now()))::date),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists adaptive_learning_plans_user_idx
  on public.adaptive_learning_plans (user_id, created_at desc);

alter table public.adaptive_learning_plans enable row level security;

drop policy if exists "Students manage own adaptive plans" on public.adaptive_learning_plans;
create policy "Students manage own adaptive plans"
  on public.adaptive_learning_plans for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ============================================================================
-- 4. SMART STUDY PLANNER (PREFERENCES & DAILY/WEEKLY TASKS WITH AUTO-ROLLOVER)
-- ============================================================================

create table if not exists public.study_plan_settings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  pathway_id uuid references public.pathways (id) on delete set null,
  target_exam_date date,
  daily_study_hours numeric(4,2) not null default 4.00
    check (daily_study_hours >= 0.5 and daily_study_hours <= 16.0),
  preferred_focus text not null default 'balanced'
    check (preferred_focus in ('balanced', 'weak_first', 'mock_intensive', 'revision_heavy')),
  include_spaced_revisions boolean not null default true,
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists study_plan_settings_set_updated_at on public.study_plan_settings;
create trigger study_plan_settings_set_updated_at
  before update on public.study_plan_settings
  for each row
  execute function public.set_updated_at();

create table if not exists public.study_plan_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  pathway_id uuid references public.pathways (id) on delete set null,
  subject_id uuid references public.subjects (id) on delete set null,
  chapter_id uuid references public.chapters (id) on delete set null,
  scheduled_npt_date date not null default ((timezone('Asia/Kathmandu', now()))::date),
  task_type text not null
    check (
      task_type in (
        'weak_topic_drill',
        'spaced_revision',
        'syllabus_lesson',
        'mock_simulator',
        'mistake_review'
      )
    ),
  title text not null check (char_length(trim(title)) >= 2 and char_length(title) <= 200),
  description text not null default '' check (char_length(description) <= 600),
  estimated_minutes integer not null default 30 check (estimated_minutes >= 5 and estimated_minutes <= 360),
  priority_score integer not null default 50,
  is_completed boolean not null default false,
  completed_at timestamptz,
  was_rescheduled boolean not null default false,
  rescheduled_from_date date,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists study_plan_tasks_user_date_idx
  on public.study_plan_tasks (user_id, scheduled_npt_date asc, is_completed, priority_score desc);

drop trigger if exists study_plan_tasks_set_updated_at on public.study_plan_tasks;
create trigger study_plan_tasks_set_updated_at
  before update on public.study_plan_tasks
  for each row
  execute function public.set_updated_at();

alter table public.study_plan_settings enable row level security;
alter table public.study_plan_tasks enable row level security;

drop policy if exists "Students manage own study plan settings" on public.study_plan_settings;
create policy "Students manage own study plan settings"
  on public.study_plan_settings for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students manage own study plan tasks" on public.study_plan_tasks;
create policy "Students manage own study plan tasks"
  on public.study_plan_tasks for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ============================================================================
-- 5. SERVER-SIDE RPCs: MISTAKE SYNC, D1-D30 SPACED REPETITION, PERCENTILE
-- ============================================================================

-- Update finalize_exam_attempt to ALSO auto-save wrong MCQs into mistake_notebook_entries
-- AND track improvement/mastery when previously wrong MCQs are answered correctly.
create or replace function public.finalize_exam_attempt(p_attempt_id uuid)
returns public.exam_attempts
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid;
  v_attempt public.exam_attempts;
  v_now timestamptz := now();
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
      aa.question_id,
      aa.selected_label,
      qs.correct_label,
      q.pathway_id as q_pathway_id,
      q.subject_id as q_subject_id,
      q.chapter_id as q_chapter_id,
      q.topic_id as q_topic_id
    from public.attempt_answers aa
    join public.question_solutions qs on qs.question_id = aa.question_id
    join public.questions q on q.id = aa.question_id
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

      -- Track improvement if this question was previously in student's mistake notebook
      update public.mistake_notebook_entries
      set
        correct_after_mistake_count = correct_after_mistake_count + 1,
        mastery_status = case
          when correct_after_mistake_count + 1 >= 2 then 'mastered'
          else 'improving'
        end,
        last_practiced_correct_at = v_now
      where user_id = v_attempt.user_id
        and question_id = v_row.question_id;
    else
      v_is_right := false;
      v_award := -v_attempt.negative_marks_per_wrong;
      v_incorrect := v_incorrect + 1;
      v_marks := v_marks + v_award;

      -- Automatically capture wrong MCQ into Personal Mistake Notebook
      insert into public.mistake_notebook_entries (
        user_id,
        question_id,
        pathway_id,
        subject_id,
        chapter_id,
        topic_id,
        last_attempt_id,
        last_selected_label,
        wrong_count,
        correct_after_mistake_count,
        mastery_status,
        last_wrong_at
      ) values (
        v_attempt.user_id,
        v_row.question_id,
        v_row.q_pathway_id,
        v_row.q_subject_id,
        v_row.q_chapter_id,
        v_row.q_topic_id,
        v_attempt.id,
        v_row.selected_label,
        1,
        0,
        'unresolved',
        v_now
      )
      on conflict (user_id, question_id) do update set
        last_attempt_id = excluded.last_attempt_id,
        last_selected_label = excluded.last_selected_label,
        wrong_count = public.mistake_notebook_entries.wrong_count + 1,
        correct_after_mistake_count = 0,
        mastery_status = 'unresolved',
        last_wrong_at = v_now;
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

revoke all on function public.finalize_exam_attempt(uuid) from public, anon;
grant execute on function public.finalize_exam_attempt(uuid) to authenticated;

-- Spaced Repetition RPC (D1 -> D3 -> D7 -> D14 -> D30 -> MASTERED)
create or replace function public.review_revision_card(
  p_card_id uuid,
  p_rating text,
  p_recall_correct boolean default true
)
returns public.revision_cards
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  v_card public.revision_cards;
  v_now timestamptz := now();
  v_today_npt date := (timezone('Asia/Kathmandu', v_now))::date;
  v_prev_stage text;
  v_next_stage text;
  v_next_days integer;
  v_next_ease numeric(4,2);
  v_lapses integer;
  v_forgotten boolean;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  if p_rating not in ('forgot', 'hard', 'good', 'easy') then
    raise exception 'Invalid recall rating.';
  end if;

  select * into v_card
  from public.revision_cards
  where id = p_card_id and user_id = v_uid
  for update;

  if not found then
    raise exception 'Revision card not found.';
  end if;

  v_prev_stage := v_card.interval_stage;
  v_lapses := v_card.lapse_count;
  v_next_ease := v_card.ease_factor;
  v_forgotten := v_card.is_forgotten_flag;

  if p_rating = 'forgot' or not p_recall_correct then
    v_next_stage := 'D1';
    v_next_days := 1;
    v_lapses := v_lapses + 1;
    v_next_ease := greatest(1.30, v_card.ease_factor - 0.25);
    v_forgotten := true;
  elsif p_rating = 'hard' then
    v_next_stage := case v_prev_stage
      when 'MASTERED' then 'D14'
      else v_prev_stage
    end;
    v_next_days := case v_next_stage
      when 'D1' then 1
      when 'D3' then 3
      when 'D7' then 7
      when 'D14' then 14
      else 30
    end;
    v_next_ease := greatest(1.40, v_card.ease_factor - 0.10);
    v_forgotten := false;
  elsif p_rating = 'good' then
    v_next_stage := case v_prev_stage
      when 'D1' then 'D3'
      when 'D3' then 'D7'
      when 'D7' then 'D14'
      when 'D14' then 'D30'
      else 'MASTERED'
    end;
    v_next_days := case v_next_stage
      when 'D3' then 3
      when 'D7' then 7
      when 'D14' then 14
      when 'D30' then 30
      else 60
    end;
    v_forgotten := false;
  else
    -- 'easy': accelerates interval cleanly
    v_next_stage := case v_prev_stage
      when 'D1' then 'D7'
      when 'D3' then 'D14'
      when 'D7' then 'D30'
      else 'MASTERED'
    end;
    v_next_days := case v_next_stage
      when 'D7' then 7
      when 'D14' then 14
      when 'D30' then 30
      else 60
    end;
    v_next_ease := least(3.00, v_card.ease_factor + 0.15);
    v_forgotten := false;
  end if;

  update public.revision_cards
  set
    interval_stage = v_next_stage,
    interval_days = v_next_days,
    ease_factor = v_next_ease,
    review_count = review_count + 1,
    lapse_count = v_lapses,
    last_rating = p_rating,
    due_npt_date = v_today_npt + v_next_days,
    due_at = (((v_today_npt + v_next_days)::timestamp) at time zone 'Asia/Kathmandu'),
    last_reviewed_at = v_now,
    is_forgotten_flag = v_forgotten
  where id = p_card_id
  returning * into v_card;

  insert into public.revision_review_logs (
    card_id, user_id, rating, recall_correct, previous_stage, new_stage, npt_date, reviewed_at
  ) values (
    p_card_id, v_uid, p_rating, p_recall_correct, v_prev_stage, v_next_stage, v_today_npt, v_now
  );

  return v_card;
end;
$$;

revoke all on function public.review_revision_card(uuid, text, boolean) from public, anon;
grant execute on function public.review_revision_card(uuid, text, boolean) to authenticated;

-- Percentile comparison RPC based strictly on real submitted/expired attempts on the platform
create or replace function public.get_attempt_percentile(p_attempt_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  v_attempt public.exam_attempts;
  v_my_pct numeric;
  v_total integer := 0;
  v_below integer := 0;
  v_rank integer := 1;
  v_avg_pct numeric := 0;
  v_top_pct numeric := 0;
  v_percentile numeric := 100.0;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  select * into v_attempt from public.exam_attempts where id = p_attempt_id;
  if not found then
    return '{}'::jsonb;
  end if;

  if v_attempt.user_id <> v_uid and not public.is_admin() then
    raise exception 'Unauthorized access to attempt percentile.';
  end if;

  if v_attempt.status not in ('submitted', 'expired') then
    return jsonb_build_object('available', false);
  end if;

  v_my_pct := case
    when v_attempt.max_marks > 0 then (v_attempt.marks_obtained / v_attempt.max_marks) * 100.0
    else 0
  end;

  with cohort as (
    select
      ea.id,
      case when ea.max_marks > 0 then (ea.marks_obtained / ea.max_marks) * 100.0 else 0 end as score_pct
    from public.exam_attempts ea
    where ea.status in ('submitted', 'expired')
      and ea.pathway_id = v_attempt.pathway_id
      and (
        (v_attempt.exam_id is not null and ea.exam_id = v_attempt.exam_id)
        or (
          v_attempt.exam_id is null
          and ea.attempt_mode = v_attempt.attempt_mode
          and ea.total_questions >= 10
        )
      )
  )
  select
    count(*)::integer,
    count(*) filter (where score_pct < v_my_pct)::integer,
    (count(*) filter (where score_pct > v_my_pct) + 1)::integer,
    coalesce(round(avg(score_pct), 1), 0),
    coalesce(round(max(score_pct), 1), 0)
  into v_total, v_below, v_rank, v_avg_pct, v_top_pct
  from cohort;

  if v_total <= 1 then
    v_percentile := 100.0;
  else
    v_percentile := round(((v_below::numeric / (v_total - 1)::numeric) * 100.0), 1);
  end if;

  return jsonb_build_object(
    'available', true,
    'totalParticipants', v_total,
    'rankPosition', v_rank,
    'percentile', v_percentile,
    'averageScorePercent', v_avg_pct,
    'topScorePercent', v_top_pct
  );
end;
$$;

revoke all on function public.get_attempt_percentile(uuid) from public, anon;
grant execute on function public.get_attempt_percentile(uuid) to authenticated;
