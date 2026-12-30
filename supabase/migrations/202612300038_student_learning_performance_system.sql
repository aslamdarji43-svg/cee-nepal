-- CEE Nepal - Integrated Student Learning & Performance System Migration
-- Extends existing tables cleanly without breaking backward compatibility:
--   1. study_plan_settings: target exam name, daily MCQ target, weekly study hours, study days, subject priorities
--   2. study_plan_tasks: support 'pyq_practice' task type cleanly
--   3. revision_cards: source_lesson_id + unique partial indexes preventing duplicate scheduling
--   4. community_threads & community_reports: chapter_id, discussion category, peer moderation reporting

-- ============================================================================
-- 1. EXTEND STUDY PLAN SETTINGS & TASKS
-- ============================================================================

alter table public.study_plan_settings
  add column if not exists target_exam_name text not null default 'MECEE-BL MBBS/BDS',
  add column if not exists daily_mcq_target integer not null default 40,
  add column if not exists weekly_study_hours numeric(5,2) not null default 28.00,
  add column if not exists study_days integer[] not null default '{0,1,2,3,4,5,6}'::integer[],
  add column if not exists subject_priorities jsonb not null default '{}'::jsonb;

alter table public.study_plan_settings
  drop constraint if exists study_plan_settings_daily_mcq_target_check;
alter table public.study_plan_settings
  add constraint study_plan_settings_daily_mcq_target_check
  check (daily_mcq_target >= 5 and daily_mcq_target <= 300);

alter table public.study_plan_settings
  drop constraint if exists study_plan_settings_weekly_study_hours_check;
alter table public.study_plan_settings
  add constraint study_plan_settings_weekly_study_hours_check
  check (weekly_study_hours >= 1 and weekly_study_hours <= 112);

alter table public.study_plan_settings
  drop constraint if exists study_plan_settings_exam_name_check;
alter table public.study_plan_settings
  add constraint study_plan_settings_exam_name_check
  check (char_length(trim(target_exam_name)) >= 2 and char_length(target_exam_name) <= 120);

alter table public.study_plan_tasks
  drop constraint if exists study_plan_tasks_task_type_check;
alter table public.study_plan_tasks
  add constraint study_plan_tasks_task_type_check
  check (
    task_type in (
      'weak_topic_drill',
      'spaced_revision',
      'syllabus_lesson',
      'mock_simulator',
      'mistake_review',
      'pyq_practice'
    )
  );

-- ============================================================================
-- 2. PREVENT DUPLICATE REVISION SCHEDULING & LINK STUDIED LESSONS
-- ============================================================================

alter table public.revision_cards
  add column if not exists source_lesson_id uuid references public.lessons (id) on delete set null;

create unique index if not exists revision_cards_user_lesson_uidx
  on public.revision_cards (user_id, source_lesson_id)
  where source_lesson_id is not null;

create unique index if not exists revision_cards_user_question_uidx
  on public.revision_cards (user_id, source_question_id)
  where source_question_id is not null;

-- ============================================================================
-- 3. CONNECT COMMUNITY WITH CHAPTERS, PARTNERS & MODERATION REPORTS
-- ============================================================================

alter table public.community_threads
  add column if not exists chapter_id uuid references public.chapters (id) on delete set null,
  add column if not exists thread_category text not null default 'chapter_doubt';

alter table public.community_threads
  drop constraint if exists community_threads_category_check;
alter table public.community_threads
  add constraint community_threads_category_check
  check (
    thread_category in (
      'chapter_doubt',
      'subject_discussion',
      'study_partner',
      'daily_question'
    )
  );

create index if not exists community_threads_chapter_cat_idx
  on public.community_threads (chapter_id, thread_category, created_at desc);

create table if not exists public.community_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  thread_id uuid references public.community_threads (id) on delete cascade,
  reply_id uuid references public.community_replies (id) on delete cascade,
  reason text not null check (char_length(trim(reason)) >= 5 and char_length(reason) <= 600),
  status text not null default 'open' check (status in ('open', 'reviewed', 'dismissed')),
  created_at timestamptz not null default timezone('utc', now()),
  constraint community_reports_target_check check (thread_id is not null or reply_id is not null)
);

create index if not exists community_reports_status_idx
  on public.community_reports (status, created_at desc);
create index if not exists community_reports_reporter_idx
  on public.community_reports (reporter_id);

alter table public.community_reports enable row level security;

drop policy if exists "Students submit community reports" on public.community_reports;
create policy "Students submit community reports"
  on public.community_reports
  for insert
  to authenticated
  with check ((select auth.uid()) = reporter_id);

drop policy if exists "Reporters and admins read community reports" on public.community_reports;
create policy "Reporters and admins read community reports"
  on public.community_reports
  for select
  to authenticated
  using ((select auth.uid()) = reporter_id or (select public.is_admin()));

drop policy if exists "Admins update community reports" on public.community_reports;
create policy "Admins update community reports"
  on public.community_reports
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
