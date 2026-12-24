-- CEE Nepal - Advanced Educational Ecosystem Upgrade
-- Adds support for:
--   1. Public student handles, NEB Class 11/12 level selection, privacy & AI consent
--   2. Study Tracker (sessions, goals, Asia/Kathmandu daily consistency)
--   3. Lightweight Community Doubts Q&A (helpful votes + accepted solutions)
--   4. Achievements & Rewards (23 badges across 5 categories, server-verified unlocks)
--   5. National Student Leaderboard (4 scopes, weekly Mon 00:00 NPT reset, snapshots)
--   6. Question of the Day (per-pathway NPT scheduling, protected solutions, views)
--   7. Virtual Study Rooms (10 categories, public/private invite codes, synced timer, chat, reports)
--   8. Gemini AI Assistant (conversations, messages, usage logs, support tickets)

-- ============================================================================
-- 1. PROFILES EXTENSIONS & SAFE PUBLIC PROJECTION
-- ============================================================================

alter table public.profiles
  add column if not exists username text,
  add column if not exists neb_level text check (neb_level in ('class-11', 'class-12')),
  add column if not exists show_on_leaderboard boolean not null default true,
  add column if not exists showcased_badge_slugs text[] not null default '{}'::text[],
  add column if not exists gemini_consent boolean not null default false,
  add column if not exists total_achievement_points integer not null default 0;

create unique index if not exists profiles_username_lower_uidx
  on public.profiles (lower(username))
  where username is not null and char_length(trim(username)) >= 3;

-- Public-safe student card table (NEVER contains email, suspension details, or private PII)
create table if not exists public.student_public_cards (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  display_handle text not null,
  avatar_url text,
  learning_pathway text not null check (learning_pathway in ('cee-mecee-bl', 'neb-pcb', 'prc')),
  neb_level text check (neb_level in ('class-11', 'class-12')),
  show_on_leaderboard boolean not null default true,
  showcased_badge_slugs text[] not null default '{}'::text[],
  total_achievement_points integer not null default 0,
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists student_public_cards_scope_idx
  on public.student_public_cards (learning_pathway, neb_level, show_on_leaderboard);

create or replace function public.derive_safe_handle(p_username text, p_full_name text, p_id uuid)
returns text
language plpgsql
immutable
set search_path = public
as $$
declare
  v_clean text;
begin
  v_clean := nullif(trim(coalesce(p_username, '')), '');
  if v_clean is not null then
    return left(v_clean, 32);
  end if;
  v_clean := split_part(trim(coalesce(p_full_name, 'Student')), ' ', 1);
  if char_length(v_clean) < 2 then
    v_clean := 'Student';
  end if;
  return left(v_clean, 20) || ' #' || upper(left(replace(p_id::text, '-', ''), 4));
end;
$$;

create or replace function public.sync_student_public_card()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.student_public_cards (
    user_id,
    display_handle,
    avatar_url,
    learning_pathway,
    neb_level,
    show_on_leaderboard,
    showcased_badge_slugs,
    total_achievement_points,
    updated_at
  )
  values (
    new.id,
    public.derive_safe_handle(new.username, new.full_name, new.id),
    new.avatar_url,
    new.learning_pathway,
    case when new.learning_pathway = 'neb-pcb' then coalesce(new.neb_level, 'class-11') else null end,
    coalesce(new.show_on_leaderboard, true),
    coalesce(new.showcased_badge_slugs[1:5], '{}'::text[]),
    coalesce(new.total_achievement_points, 0),
    timezone('utc', now())
  )
  on conflict (user_id) do update set
    display_handle = excluded.display_handle,
    avatar_url = excluded.avatar_url,
    learning_pathway = excluded.learning_pathway,
    neb_level = excluded.neb_level,
    show_on_leaderboard = excluded.show_on_leaderboard,
    showcased_badge_slugs = excluded.showcased_badge_slugs,
    total_achievement_points = excluded.total_achievement_points,
    updated_at = timezone('utc', now());

  return new;
end;
$$;

drop trigger if exists profiles_sync_public_card on public.profiles;
create trigger profiles_sync_public_card
  after insert or update of username, full_name, avatar_url, learning_pathway, neb_level, show_on_leaderboard, showcased_badge_slugs, total_achievement_points
  on public.profiles
  for each row
  execute function public.sync_student_public_card();

-- Backfill existing profiles into student_public_cards
insert into public.student_public_cards (
  user_id,
  display_handle,
  avatar_url,
  learning_pathway,
  neb_level,
  show_on_leaderboard,
  showcased_badge_slugs,
  total_achievement_points
)
select
  p.id,
  public.derive_safe_handle(p.username, p.full_name, p.id),
  p.avatar_url,
  p.learning_pathway,
  case when p.learning_pathway = 'neb-pcb' then coalesce(p.neb_level, 'class-11') else null end,
  coalesce(p.show_on_leaderboard, true),
  coalesce(p.showcased_badge_slugs[1:5], '{}'::text[]),
  coalesce(p.total_achievement_points, 0)
from public.profiles p
on conflict (user_id) do nothing;

alter table public.student_public_cards enable row level security;

drop policy if exists "Authenticated users can read public student cards" on public.student_public_cards;
create policy "Authenticated users can read public student cards"
  on public.student_public_cards
  for select
  to authenticated
  using (true);

-- Guard total_achievement_points on profiles from client tampering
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

    if new.total_achievement_points is distinct from old.total_achievement_points then
      raise exception 'Achievement points cannot be modified directly by clients.';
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

-- ============================================================================
-- 2. STUDY TRACKER (SESSIONS & GOALS)
-- ============================================================================

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  pathway_id uuid references public.pathways (id) on delete set null,
  subject_id uuid references public.subjects (id) on delete set null,
  topic_id uuid references public.topics (id) on delete set null,
  room_id uuid,
  session_type text not null default 'self_study'
    check (session_type in ('self_study', 'pomodoro', 'practice', 'lesson')),
  duration_minutes integer not null check (duration_minutes >= 1 and duration_minutes <= 360),
  notes text not null default '' check (char_length(notes) <= 500),
  completed_at timestamptz not null default timezone('utc', now()),
  npt_date date not null default ((timezone('Asia/Kathmandu', timezone('utc', now())))::date),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists study_sessions_user_date_idx
  on public.study_sessions (user_id, npt_date desc);
create index if not exists study_sessions_user_completed_idx
  on public.study_sessions (user_id, completed_at desc);

create or replace function public.set_study_session_npt_date()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user in ('authenticated', 'anon') then
    new.completed_at := timezone('utc', now());
  end if;
  new.npt_date := (timezone('Asia/Kathmandu', new.completed_at))::date;
  return new;
end;
$$;

drop trigger if exists study_sessions_set_npt_date on public.study_sessions;
create trigger study_sessions_set_npt_date
  before insert on public.study_sessions
  for each row
  execute function public.set_study_session_npt_date();

alter table public.study_sessions enable row level security;

drop policy if exists "Students read own study sessions" on public.study_sessions;
create policy "Students read own study sessions"
  on public.study_sessions
  for select
  to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

drop policy if exists "Students insert own study sessions" on public.study_sessions;
create policy "Students insert own study sessions"
  on public.study_sessions
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students delete own study sessions" on public.study_sessions;
create policy "Students delete own study sessions"
  on public.study_sessions
  for delete
  to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

create table if not exists public.study_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  pathway_id uuid references public.pathways (id) on delete set null,
  title text not null check (char_length(trim(title)) >= 2 and char_length(title) <= 160),
  period text not null default 'daily' check (period in ('daily', 'weekly')),
  target_minutes integer not null default 60 check (target_minutes >= 5 and target_minutes <= 3000),
  is_completed boolean not null default false,
  completed_at timestamptz,
  npt_date date not null default ((timezone('Asia/Kathmandu', timezone('utc', now())))::date),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists study_goals_user_idx
  on public.study_goals (user_id, is_completed, npt_date desc);

drop trigger if exists study_goals_set_updated_at on public.study_goals;
create trigger study_goals_set_updated_at
  before update on public.study_goals
  for each row
  execute function public.set_updated_at();

alter table public.study_goals enable row level security;

drop policy if exists "Students manage own study goals" on public.study_goals;
create policy "Students manage own study goals"
  on public.study_goals
  for all
  to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()))
  with check ((select auth.uid()) = user_id or (select public.is_admin()));

-- ============================================================================
-- 3. COMMUNITY DOUBT DISCUSSIONS (REAL BACKEND FOR COMMUNITY BADGES + AI)
-- ============================================================================

create table if not exists public.community_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  pathway_id uuid references public.pathways (id) on delete set null,
  subject_id uuid references public.subjects (id) on delete set null,
  title text not null check (char_length(trim(title)) >= 5 and char_length(title) <= 180),
  body text not null check (char_length(trim(body)) >= 10 and char_length(body) <= 4000),
  accepted_reply_id uuid,
  is_closed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists community_threads_pathway_idx
  on public.community_threads (pathway_id, created_at desc);
create index if not exists community_threads_user_idx
  on public.community_threads (user_id);

drop trigger if exists community_threads_set_updated_at on public.community_threads;
create trigger community_threads_set_updated_at
  before update on public.community_threads
  for each row
  execute function public.set_updated_at();

create table if not exists public.community_replies (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.community_threads (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(trim(body)) >= 2 and char_length(body) <= 3000),
  helpful_count integer not null default 0,
  is_accepted boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists community_replies_thread_idx
  on public.community_replies (thread_id, created_at asc);
create index if not exists community_replies_user_idx
  on public.community_replies (user_id);

drop trigger if exists community_replies_set_updated_at on public.community_replies;
create trigger community_replies_set_updated_at
  before update on public.community_replies
  for each row
  execute function public.set_updated_at();

create table if not exists public.community_helpful_votes (
  id uuid primary key default gen_random_uuid(),
  reply_id uuid not null references public.community_replies (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (reply_id, user_id)
);

create index if not exists community_helpful_votes_reply_idx
  on public.community_helpful_votes (reply_id);
create index if not exists community_helpful_votes_user_idx
  on public.community_helpful_votes (user_id);

alter table public.community_threads enable row level security;
alter table public.community_replies enable row level security;
alter table public.community_helpful_votes enable row level security;

drop policy if exists "Authenticated users read community threads" on public.community_threads;
create policy "Authenticated users read community threads"
  on public.community_threads for select to authenticated using (true);

drop policy if exists "Students insert own threads" on public.community_threads;
create policy "Students insert own threads"
  on public.community_threads for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Thread owners or admins update threads" on public.community_threads;
create policy "Thread owners or admins update threads"
  on public.community_threads for update to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()))
  with check ((select auth.uid()) = user_id or (select public.is_admin()));

drop policy if exists "Thread owners or admins delete threads" on public.community_threads;
create policy "Thread owners or admins delete threads"
  on public.community_threads for delete to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

drop policy if exists "Authenticated users read community replies" on public.community_replies;
create policy "Authenticated users read community replies"
  on public.community_replies for select to authenticated using (true);

drop policy if exists "Students insert own replies" on public.community_replies;
create policy "Students insert own replies"
  on public.community_replies for insert to authenticated
  with check ((select auth.uid()) = user_id and helpful_count = 0 and is_accepted = false);

drop policy if exists "Reply owners or admins delete replies" on public.community_replies;
create policy "Reply owners or admins delete replies"
  on public.community_replies for delete to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

drop policy if exists "Authenticated users read helpful votes" on public.community_helpful_votes;
create policy "Authenticated users read helpful votes"
  on public.community_helpful_votes for select to authenticated using (true);

drop policy if exists "Students vote helpful via non-self check" on public.community_helpful_votes;
create policy "Students vote helpful via non-self check"
  on public.community_helpful_votes for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.community_replies r
      where r.id = reply_id and r.user_id <> (select auth.uid())
    )
  );

drop policy if exists "Students remove own helpful vote" on public.community_helpful_votes;
create policy "Students remove own helpful vote"
  on public.community_helpful_votes for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Keep helpful_count synced automatically
create or replace function public.sync_reply_helpful_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_reply_id uuid;
begin
  v_reply_id := coalesce(new.reply_id, old.reply_id);
  update public.community_replies
  set helpful_count = (
    select count(*)::integer from public.community_helpful_votes where reply_id = v_reply_id
  )
  where id = v_reply_id;
  return null;
end;
$$;

drop trigger if exists community_helpful_votes_sync on public.community_helpful_votes;
create trigger community_helpful_votes_sync
  after insert or delete on public.community_helpful_votes
  for each row
  execute function public.sync_reply_helpful_count();

-- Accept solution RPC (only thread author or admin)
create or replace function public.accept_community_solution(p_thread_id uuid, p_reply_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := (select auth.uid());
  v_owner uuid;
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
  if not exists (select 1 from public.community_replies where id = p_reply_id and thread_id = p_thread_id) then
    raise exception 'Reply does not belong to this thread.';
  end if;

  update public.community_replies set is_accepted = false where thread_id = p_thread_id;
  update public.community_replies set is_accepted = true where id = p_reply_id;
  update public.community_threads set accepted_reply_id = p_reply_id where id = p_thread_id;
end;
$$;
grant execute on function public.accept_community_solution(uuid, uuid) to authenticated;

-- ============================================================================
-- 4. ACHIEVEMENTS AND REWARDS SYSTEM (23 BADGES + SERVER UNLOCKING)
-- ============================================================================

create table if not exists public.achievement_definitions (
  slug text primary key,
  category text not null check (category in ('consistency', 'mcq', 'study_time', 'academic', 'community')),
  title text not null,
  description text not null,
  unlock_condition text not null,
  icon_name text not null,
  rarity text not null check (rarity in ('common', 'uncommon', 'rare', 'epic', 'legendary')),
  points integer not null check (points > 0),
  threshold_value integer not null default 1,
  display_order integer not null default 0
);

insert into public.achievement_definitions (
  slug, category, title, description, unlock_condition, icon_name, rarity, points, threshold_value, display_order
) values
  -- A. Study consistency
  ('first-study-session', 'consistency', 'First Study Session', 'Completed your very first tracked study session or test.', 'Complete 1 study session or finalized test', 'Flame', 'common', 25, 1, 1),
  ('streak-3-day', 'consistency', '3-Day Streak', 'Maintained active study across 3 consecutive Nepal Standard Time days.', 'Study 3 consecutive days (NPT)', 'Flame', 'common', 50, 3, 2),
  ('streak-7-day', 'consistency', '7-Day Streak', 'Built a full week of uninterrupted daily preparation.', 'Study 7 consecutive days (NPT)', 'Zap', 'uncommon', 120, 7, 3),
  ('streak-30-day', 'consistency', '30-Day Streak', 'One full month of relentless daily exam discipline.', 'Study 30 consecutive days (NPT)', 'CalendarCheck', 'epic', 400, 30, 4),
  ('streak-100-day', 'consistency', '100-Day Streak', 'An elite 100-day streak of unstoppable medical & science preparation.', 'Study 100 consecutive days (NPT)', 'Crown', 'legendary', 1200, 100, 5),

  -- B. MCQ achievements
  ('mcq-100', 'mcq', 'First 100 MCQs', 'Answered 100 practice or mock examination MCQs.', 'Submit 100 answered MCQs', 'CheckCircle2', 'common', 50, 100, 6),
  ('mcq-500', 'mcq', '500 MCQs Completed', 'Completed 500 MCQs across practice sessions and tests.', 'Submit 500 answered MCQs', 'Target', 'uncommon', 150, 500, 7),
  ('mcq-1000', 'mcq', '1000 MCQs Completed', 'Reached 1,000 answered MCQs with verified test records.', 'Submit 1,000 answered MCQs', 'Medal', 'rare', 300, 1000, 8),
  ('mcq-5000', 'mcq', '5000 MCQs Completed', 'Solved 5,000 MCQs — serious entrance marathon endurance.', 'Submit 5,000 answered MCQs', 'Award', 'epic', 750, 5000, 9),
  ('mcq-10000', 'mcq', '10000 MCQs Completed', 'Solved 10,000 MCQs across the CEE Nepal question bank.', 'Submit 10,000 answered MCQs', 'Trophy', 'legendary', 1500, 10000, 10),

  -- C. Study-time achievements
  ('hours-10', 'study_time', '10 Study Hours', 'Logged 10 focused hours in Study Tracker or Study Rooms.', 'Accumulate 600 study minutes', 'Clock', 'common', 60, 600, 11),
  ('hours-50', 'study_time', '50 Study Hours', 'Logged 50 focused hours of deep science preparation.', 'Accumulate 3,000 study minutes', 'Hourglass', 'uncommon', 180, 3000, 12),
  ('hours-100', 'study_time', '100 Study Hours', 'Logged 100 focused study hours across sessions.', 'Accumulate 6,000 study minutes', 'BookOpenCheck', 'rare', 380, 6000, 13),
  ('hours-500', 'study_time', '500 Study Hours', 'Logged 500 focused study hours — true topper dedication.', 'Accumulate 30,000 study minutes', 'Sparkles', 'legendary', 1200, 30000, 14),

  -- D. Academic achievements
  ('accuracy-90-mcq', 'academic', '90% MCQ Accuracy', 'Achieved at least 90% overall MCQ accuracy across 50+ answered questions.', 'Maintain >= 90% accuracy with 50+ answered MCQs', 'Crosshair', 'rare', 250, 90, 15),
  ('first-mock-test', 'academic', 'First Mock Test', 'Completed your first timed practice or configured mock examination.', 'Complete 1 examination attempt', 'ClipboardCheck', 'common', 40, 1, 16),
  ('mock-80-score', 'academic', '80% Mock Test Score', 'Scored 80% or higher on a 10+ question timed test.', 'Score >= 80% in a 10+ MCQ test', 'TrendingUp', 'uncommon', 160, 80, 17),
  ('mock-90-score', 'academic', '90% Mock Test Score', 'Scored 90% or higher on a 10+ question timed test.', 'Score >= 90% in a 10+ MCQ test', 'Star', 'epic', 350, 90, 18),
  ('perfect-test-score', 'academic', 'Perfect Test Score', 'Achieved a 100% score on a 10+ question examination.', 'Score 100% in a 10+ MCQ test', 'Gem', 'legendary', 600, 100, 19),

  -- E. Community achievements
  ('first-discussion', 'community', 'First Discussion', 'Started or contributed to your first academic doubt thread.', 'Post 1 doubt thread or reply', 'MessageSquarePlus', 'common', 30, 1, 20),
  ('helpful-50', 'community', '50 Helpful Answers', 'Earned 50 helpful votes from peers across doubt discussions.', 'Receive 50 helpful votes on your replies', 'HeartHandshake', 'rare', 300, 50, 21),
  ('helpful-100', 'community', '100 Helpful Answers', 'Earned 100 helpful votes by guiding fellow students.', 'Receive 100 helpful votes on your replies', 'ShieldCheck', 'epic', 650, 100, 22),
  ('first-accepted-solution', 'community', 'First Accepted Doubt Solution', 'Had one of your doubt answers accepted as the solution.', 'Get 1 reply marked as accepted solution', 'BadgeCheck', 'uncommon', 120, 1, 23)
on conflict (slug) do update set
  category = excluded.category,
  title = excluded.title,
  description = excluded.description,
  unlock_condition = excluded.unlock_condition,
  icon_name = excluded.icon_name,
  rarity = excluded.rarity,
  points = excluded.points,
  threshold_value = excluded.threshold_value,
  display_order = excluded.display_order;

alter table public.achievement_definitions enable row level security;
drop policy if exists "Authenticated users read achievement definitions" on public.achievement_definitions;
create policy "Authenticated users read achievement definitions"
  on public.achievement_definitions for select to authenticated using (true);

create table if not exists public.student_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  achievement_slug text not null references public.achievement_definitions (slug) on delete cascade,
  points_awarded integer not null check (points_awarded > 0),
  unlocked_at timestamptz not null default timezone('utc', now()),
  unique (user_id, achievement_slug)
);

create index if not exists student_achievements_user_idx
  on public.student_achievements (user_id, unlocked_at desc);

alter table public.student_achievements enable row level security;
drop policy if exists "Authenticated users read student achievements" on public.student_achievements;
create policy "Authenticated users read student achievements"
  on public.student_achievements for select to authenticated using (true);

-- ============================================================================
-- 5. QUESTION OF THE DAY (PER PATHWAY, NPT SCHEDULING, ANSWER PROTECTION)
-- ============================================================================

create table if not exists public.daily_questions (
  id uuid primary key default gen_random_uuid(),
  pathway_id uuid not null references public.pathways (id) on delete cascade,
  subject_id uuid references public.subjects (id) on delete set null,
  chapter_id uuid references public.chapters (id) on delete set null,
  source_question_id uuid references public.questions (id) on delete set null,
  scheduled_date date not null,
  question_text text not null check (char_length(trim(question_text)) >= 5),
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  image_url text,
  difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  points_reward integer not null default 25 check (points_reward >= 5 and points_reward <= 200),
  opens_at timestamptz not null,
  closes_at timestamptz not null,
  is_published boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (closes_at > opens_at)
);

create unique index if not exists daily_questions_pathway_date_pub_uidx
  on public.daily_questions (pathway_id, scheduled_date)
  where is_published = true;
create index if not exists daily_questions_schedule_idx
  on public.daily_questions (scheduled_date desc, pathway_id, is_published);

drop trigger if exists daily_questions_set_updated_at on public.daily_questions;
create trigger daily_questions_set_updated_at
  before update on public.daily_questions
  for each row
  execute function public.set_updated_at();

create table if not exists public.daily_question_solutions (
  daily_question_id uuid primary key references public.daily_questions (id) on delete cascade,
  correct_label text not null check (correct_label in ('A', 'B', 'C', 'D')),
  explanation text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists daily_question_solutions_set_updated_at on public.daily_question_solutions;
create trigger daily_question_solutions_set_updated_at
  before update on public.daily_question_solutions
  for each row
  execute function public.set_updated_at();

create table if not exists public.qotd_views (
  daily_question_id uuid not null references public.daily_questions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  first_viewed_at timestamptz not null default timezone('utc', now()),
  primary key (daily_question_id, user_id)
);

create table if not exists public.qotd_submissions (
  id uuid primary key default gen_random_uuid(),
  daily_question_id uuid not null references public.daily_questions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  pathway_id uuid not null references public.pathways (id) on delete cascade,
  selected_label text not null check (selected_label in ('A', 'B', 'C', 'D')),
  is_correct boolean not null default false,
  points_awarded integer not null default 0,
  response_seconds integer not null default 0,
  submitted_at timestamptz not null default timezone('utc', now()),
  npt_date date not null default ((timezone('Asia/Kathmandu', timezone('utc', now())))::date),
  unique (daily_question_id, user_id)
);

create index if not exists qotd_submissions_dq_idx
  on public.qotd_submissions (daily_question_id, is_correct, response_seconds asc);
create index if not exists qotd_submissions_user_idx
  on public.qotd_submissions (user_id, submitted_at desc);

alter table public.daily_questions enable row level security;
alter table public.daily_question_solutions enable row level security;
alter table public.qotd_views enable row level security;
alter table public.qotd_submissions enable row level security;

drop policy if exists "Students read opened published daily questions" on public.daily_questions;
create policy "Students read opened published daily questions"
  on public.daily_questions for select to authenticated
  using (
    (is_published = true and opens_at <= timezone('utc', now()))
    or (select public.is_admin())
  );

drop policy if exists "Admins manage daily questions" on public.daily_questions;
create policy "Admins manage daily questions"
  on public.daily_questions for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- CRITICAL: Solution stays hidden until closes_at (no pre-close answer key leaks!)
drop policy if exists "Students read QOTD solution only after close" on public.daily_question_solutions;
create policy "Students read QOTD solution only after close"
  on public.daily_question_solutions for select to authenticated
  using (
    (select public.is_admin())
    or exists (
      select 1 from public.daily_questions dq
      where dq.id = daily_question_id
        and dq.is_published = true
        and dq.closes_at <= timezone('utc', now())
    )
  );

drop policy if exists "Admins manage QOTD solutions" on public.daily_question_solutions;
create policy "Admins manage QOTD solutions"
  on public.daily_question_solutions for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Students manage own QOTD views" on public.qotd_views;
create policy "Students manage own QOTD views"
  on public.qotd_views for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students read own QOTD submissions" on public.qotd_submissions;
create policy "Students read own QOTD submissions"
  on public.qotd_submissions for select to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

-- ============================================================================
-- 6. VIRTUAL STUDY ROOMS
-- ============================================================================

create table if not exists public.study_rooms (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) >= 3 and char_length(title) <= 100),
  description text not null default '',
  category text not null check (category in (
    'cee_prep', 'neb_11', 'neb_12', 'prc_prep',
    'physics', 'chemistry', 'biology', 'math_mat',
    'silent', 'general'
  )),
  pathway_id uuid references public.pathways (id) on delete set null,
  is_private boolean not null default false,
  is_silent boolean not null default false,
  invite_code text unique,
  created_by uuid references public.profiles (id) on delete set null,
  shared_target text not null default 'Complete 1 focused Pomodoro block together',
  timer_mode text not null default 'pomodoro' check (timer_mode in ('pomodoro', 'custom')),
  timer_duration_minutes integer not null default 25 check (timer_duration_minutes >= 5 and timer_duration_minutes <= 180),
  timer_started_at timestamptz,
  timer_ends_at timestamptz,
  timer_started_by uuid references public.profiles (id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists study_rooms_category_idx
  on public.study_rooms (category, is_private, is_active);

drop trigger if exists study_rooms_set_updated_at on public.study_rooms;
create trigger study_rooms_set_updated_at
  before update on public.study_rooms
  for each row
  execute function public.set_updated_at();

create table if not exists public.study_room_members (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.study_rooms (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member' check (role in ('moderator', 'member')),
  personal_target text not null default '',
  personal_progress_percent integer not null default 0 check (personal_progress_percent >= 0 and personal_progress_percent <= 100),
  completed_sessions integer not null default 0,
  is_muted boolean not null default false,
  joined_at timestamptz not null default timezone('utc', now()),
  last_seen_at timestamptz not null default timezone('utc', now()),
  unique (room_id, user_id)
);

create index if not exists study_room_members_room_idx
  on public.study_room_members (room_id, last_seen_at desc);
create index if not exists study_room_members_user_idx
  on public.study_room_members (user_id);

create table if not exists public.study_room_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.study_rooms (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  message text not null check (char_length(trim(message)) >= 1 and char_length(message) <= 600),
  is_deleted boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists study_room_messages_room_created_idx
  on public.study_room_messages (room_id, created_at desc);

create table if not exists public.study_room_reports (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.study_rooms (id) on delete cascade,
  message_id uuid references public.study_room_messages (id) on delete set null,
  reported_user_id uuid references public.profiles (id) on delete set null,
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  reason text not null check (char_length(trim(reason)) >= 4 and char_length(reason) <= 500),
  status text not null default 'open' check (status in ('open', 'reviewed', 'dismissed')),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists study_room_reports_status_idx
  on public.study_room_reports (status, created_at desc);

alter table public.study_rooms enable row level security;
alter table public.study_room_members enable row level security;
alter table public.study_room_messages enable row level security;
alter table public.study_room_reports enable row level security;

drop policy if exists "Students read public or joined study rooms" on public.study_rooms;
create policy "Students read public or joined study rooms"
  on public.study_rooms for select to authenticated
  using (
    (is_active = true and is_private = false)
    or created_by = (select auth.uid())
    or (select public.is_admin())
    or exists (
      select 1 from public.study_room_members m
      where m.room_id = id and m.user_id = (select auth.uid())
    )
  );

drop policy if exists "Students create study rooms" on public.study_rooms;
create policy "Students create study rooms"
  on public.study_rooms for insert to authenticated
  with check ((select auth.uid()) = created_by);

drop policy if exists "Room creators moderators or admins update room" on public.study_rooms;
create policy "Room creators moderators or admins update room"
  on public.study_rooms for update to authenticated
  using (
    created_by = (select auth.uid())
    or (select public.is_admin())
    or exists (
      select 1 from public.study_room_members m
      where m.room_id = id and m.user_id = (select auth.uid()) and m.role = 'moderator'
    )
  )
  with check (
    created_by = (select auth.uid())
    or (select public.is_admin())
    or exists (
      select 1 from public.study_room_members m
      where m.room_id = id and m.user_id = (select auth.uid()) and m.role = 'moderator'
    )
  );

drop policy if exists "Members read room participants" on public.study_room_members;
create policy "Members read room participants"
  on public.study_room_members for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.is_admin())
    or exists (
      select 1 from public.study_rooms r
      where r.id = room_id and (
        r.is_private = false
        or exists (select 1 from public.study_room_members m2 where m2.room_id = r.id and m2.user_id = (select auth.uid()))
      )
    )
  );

drop policy if exists "Students join public or own rooms" on public.study_room_members;
create policy "Students join public or own rooms"
  on public.study_room_members for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and is_muted = false
    and exists (
      select 1 from public.study_rooms r
      where r.id = room_id
        and r.is_active = true
        and (r.is_private = false or r.created_by = (select auth.uid()))
    )
  );

drop policy if exists "Members update own presence or moderators manage" on public.study_room_members;
create policy "Members update own presence or moderators manage"
  on public.study_room_members for update to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.is_admin())
    or exists (
      select 1 from public.study_room_members m2
      where m2.room_id = room_id and m2.user_id = (select auth.uid()) and m2.role = 'moderator'
    )
  )
  with check (
    user_id = (select auth.uid())
    or (select public.is_admin())
    or exists (
      select 1 from public.study_room_members m2
      where m2.room_id = room_id and m2.user_id = (select auth.uid()) and m2.role = 'moderator'
    )
  );

drop policy if exists "Members leave room" on public.study_room_members;
create policy "Members leave room"
  on public.study_room_members for delete to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.is_admin())
    or exists (
      select 1 from public.study_room_members m2
      where m2.room_id = room_id and m2.user_id = (select auth.uid()) and m2.role = 'moderator'
    )
  );

drop policy if exists "Room participants read messages" on public.study_room_messages;
create policy "Room participants read messages"
  on public.study_room_messages for select to authenticated
  using (
    is_deleted = false
    and (
      (select public.is_admin())
      or exists (
        select 1 from public.study_rooms r
        where r.id = room_id and (
          r.is_private = false
          or exists (select 1 from public.study_room_members m where m.room_id = r.id and m.user_id = (select auth.uid()))
        )
      )
    )
  );

drop policy if exists "Unmuted members post messages in non-silent rooms" on public.study_room_messages;
create policy "Unmuted members post messages in non-silent rooms"
  on public.study_room_messages for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and is_deleted = false
    and exists (
      select 1 from public.study_rooms r
      join public.study_room_members m on m.room_id = r.id and m.user_id = (select auth.uid())
      where r.id = room_id and r.is_active = true and r.is_silent = false and m.is_muted = false
    )
  );

drop policy if exists "Authors moderators or admins soft-delete messages" on public.study_room_messages;
create policy "Authors moderators or admins soft-delete messages"
  on public.study_room_messages for update to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.is_admin())
    or exists (
      select 1 from public.study_room_members m
      where m.room_id = room_id and m.user_id = (select auth.uid()) and m.role = 'moderator'
    )
  )
  with check (is_deleted = true or user_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "Students file room reports" on public.study_room_reports;
create policy "Students file room reports"
  on public.study_room_reports for insert to authenticated
  with check ((select auth.uid()) = reporter_id);

drop policy if exists "Reporters or admins view reports" on public.study_room_reports;
create policy "Reporters or admins view reports"
  on public.study_room_reports for select to authenticated
  using ((select auth.uid()) = reporter_id or (select public.is_admin()));

drop policy if exists "Admins update room reports" on public.study_room_reports;
create policy "Admins update room reports"
  on public.study_room_reports for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Seed default public study rooms (one per requested category)
insert into public.study_rooms (id, title, description, category, is_private, is_silent, shared_target, timer_duration_minutes)
values
  ('a1000000-0000-4000-8000-000000000001', 'CEE / MECEE-BL Preparation Room', 'Focused 25/5 Pomodoro sprints for medical entrance aspirants targeting MBBS, BDS & allied health.', 'cee_prep', false, false, 'Finish 50 CEE MCQs with post-test review', 25),
  ('a1000000-0000-4000-8000-000000000002', 'NEB Class 11 Study Room', 'Board fundamentals, numericals, and core Grade 11 science concept sessions.', 'neb_11', false, false, 'Revise 1 Class 11 chapter + formula notes', 25),
  ('a1000000-0000-4000-8000-000000000003', 'NEB Class 12 Study Room', 'Class 12 board prep and entrance bridge revision together.', 'neb_12', false, false, 'Complete 1 Class 12 topic + 30 MCQs', 25),
  ('a1000000-0000-4000-8000-000000000004', 'PRC Bridge Study Room', 'Dedicated study space for diploma & PCL students on the Pre-Requisite Course track.', 'prc_prep', false, false, 'Complete 2 PRC module exercises', 25),
  ('a1000000-0000-4000-8000-000000000005', 'Physics Problem Solving Room', 'Mechanics, optics, electricity, and modern physics numericals.', 'physics', false, false, 'Solve 20 Physics numericals cleanly', 30),
  ('a1000000-0000-4000-8000-000000000006', 'Chemistry Mechanism & Physical Room', 'Organic mechanisms, periodic trends, mole concept, and thermodynamics.', 'chemistry', false, false, 'Review 2 reaction mechanisms & 25 MCQs', 25),
  ('a1000000-0000-4000-8000-000000000007', 'Biology (Botany & Zoology) Room', 'Human physiology, genetics, plant anatomy, and classification sprints.', 'biology', false, false, 'Master 1 Biology unit & high-yield terms', 25),
  ('a1000000-0000-4000-8000-000000000008', 'Mathematics & MAT Room', 'Quantitative reasoning, mental agility puzzles, and PRC mathematics practice.', 'math_mat', false, false, 'Solve 25 MAT / Maths problems under time', 25),
  ('a1000000-0000-4000-8000-000000000009', 'Silent Deep Focus Room', 'Zero chat distractions — synchronized Pomodoro timer and personal targets only.', 'silent', false, true, '50 minutes uninterrupted deep focus', 50),
  ('a1000000-0000-4000-8000-000000000010', 'General Study & Accountability Lounge', 'Check in, share daily study goals, and stay consistent with peers.', 'general', false, false, 'Set and complete today''s study goal', 25)
on conflict (id) do nothing;

-- ============================================================================
-- 7. GEMINI AI ASSISTANT TABLES & SUPPORT TICKETS
-- ============================================================================

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null default 'New Study Conversation',
  mode text not null default 'academic' check (mode in ('academic', 'support_motivation', 'tech_support', 'study_mentor')),
  pathway_slug text,
  context_ref text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists ai_conversations_user_updated_idx
  on public.ai_conversations (user_id, updated_at desc);

drop trigger if exists ai_conversations_set_updated_at on public.ai_conversations;
create trigger ai_conversations_set_updated_at
  before update on public.ai_conversations
  for each row
  execute function public.set_updated_at();

create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  has_image boolean not null default false,
  model_used text,
  tokens_used integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists ai_messages_conv_created_idx
  on public.ai_messages (conversation_id, created_at asc);
create index if not exists ai_messages_user_idx
  on public.ai_messages (user_id);

create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  model text not null,
  mode text not null,
  prompt_tokens integer not null default 0,
  completion_tokens integer not null default 0,
  status text not null default 'success' check (status in ('success', 'rate_limited', 'error')),
  npt_date date not null default ((timezone('Asia/Kathmandu', timezone('utc', now())))::date),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists ai_usage_logs_user_date_idx
  on public.ai_usage_logs (user_id, npt_date desc);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  category text not null default 'technical' check (category in ('login', 'exam', 'content', 'study_tracker', 'community', 'technical', 'other')),
  subject text not null check (char_length(trim(subject)) >= 4 and char_length(subject) <= 160),
  description text not null check (char_length(trim(description)) >= 10 and char_length(description) <= 3000),
  status text not null default 'open' check (status in ('open', 'in_review', 'resolved')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists support_tickets_user_idx
  on public.support_tickets (user_id, created_at desc);

drop trigger if exists support_tickets_set_updated_at on public.support_tickets;
create trigger support_tickets_set_updated_at
  before update on public.support_tickets
  for each row
  execute function public.set_updated_at();

alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.ai_usage_logs enable row level security;
alter table public.support_tickets enable row level security;

drop policy if exists "Students manage own AI conversations" on public.ai_conversations;
create policy "Students manage own AI conversations"
  on public.ai_conversations for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students manage own AI messages" on public.ai_messages;
create policy "Students manage own AI messages"
  on public.ai_messages for all to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.ai_conversations c where c.id = conversation_id and c.user_id = (select auth.uid())
    )
  );

drop policy if exists "Students read and log own AI usage" on public.ai_usage_logs;
create policy "Students read and log own AI usage"
  on public.ai_usage_logs for select to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

drop policy if exists "Students insert own AI usage log" on public.ai_usage_logs;
create policy "Students insert own AI usage log"
  on public.ai_usage_logs for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students manage own support tickets" on public.support_tickets;
create policy "Students manage own support tickets"
  on public.support_tickets for select to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

drop policy if exists "Students create support tickets" on public.support_tickets;
create policy "Students create support tickets"
  on public.support_tickets for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'open');

drop policy if exists "Admins update support tickets" on public.support_tickets;
create policy "Admins update support tickets"
  on public.support_tickets for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ============================================================================
-- 8. LEADERBOARD SNAPSHOTS TABLE
-- ============================================================================

create table if not exists public.leaderboard_snapshots (
  id uuid primary key default gen_random_uuid(),
  period_type text not null check (period_type in ('weekly', 'monthly')),
  period_key text not null,
  scope_key text not null check (scope_key in ('cee-mecee-bl', 'neb-11', 'neb-12', 'prc')),
  user_id uuid not null references public.profiles (id) on delete cascade,
  display_handle text not null,
  avatar_url text,
  rank integer not null,
  total_points numeric(8,2) not null,
  mcq_accuracy numeric(5,2) not null default 0,
  mock_average numeric(5,2) not null default 0,
  consistency_days integer not null default 0,
  achievement_points integer not null default 0,
  captured_at timestamptz not null default timezone('utc', now()),
  unique (period_type, period_key, scope_key, user_id)
);

create index if not exists leaderboard_snapshots_lookup_idx
  on public.leaderboard_snapshots (period_type, period_key, scope_key, rank asc);

alter table public.leaderboard_snapshots enable row level security;
drop policy if exists "Authenticated users read leaderboard snapshots" on public.leaderboard_snapshots;
create policy "Authenticated users read leaderboard snapshots"
  on public.leaderboard_snapshots for select to authenticated using (true);
