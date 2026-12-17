-- CEE Nepal - Milestone 5 Migration: MCQ Question Bank, Exams, Attempts & Secure Server Scoring
-- Run after migrations 0001, 0002, and 0003.

-- 1. Questions Bank (NO answer key column stored on this table)
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  pathway_id uuid not null references public.pathways (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  chapter_id uuid references public.chapters (id) on delete set null,
  topic_id uuid references public.topics (id) on delete set null,
  question_text text not null check (char_length(trim(question_text)) >= 4),
  image_url text,
  difficulty text not null default 'medium'
    check (difficulty in ('easy', 'medium', 'hard')),
  question_type text not null default 'single_choice'
    check (question_type in ('single_choice')),
  marks numeric(6,2) not null default 1.00 check (marks > 0),
  negative_marks numeric(6,2) not null default 0.25 check (negative_marks >= 0),
  is_published boolean not null default false,
  is_archived boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists questions_filter_idx
  on public.questions (pathway_id, subject_id, difficulty, is_published, is_archived);

create index if not exists questions_chapter_idx
  on public.questions (chapter_id);

create index if not exists questions_topic_idx
  on public.questions (topic_id);

drop trigger if exists questions_set_updated_at on public.questions;
create trigger questions_set_updated_at
  before update on public.questions
  for each row
  execute function public.set_updated_at();

-- 2. Question Options (A, B, C, D — intentionally omits correctness flag)
create table if not exists public.question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  option_label text not null check (option_label in ('A', 'B', 'C', 'D')),
  option_text text not null check (char_length(trim(option_text)) >= 1),
  display_order integer not null check (display_order between 1 and 4),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (question_id, option_label)
);

create index if not exists question_options_question_idx
  on public.question_options (question_id, display_order);

drop trigger if exists question_options_set_updated_at on public.question_options;
create trigger question_options_set_updated_at
  before update on public.question_options
  for each row
  execute function public.set_updated_at();

-- 3. Question Solutions (Answer key & explanation — strictly isolated by RLS)
create table if not exists public.question_solutions (
  question_id uuid primary key references public.questions (id) on delete cascade,
  correct_label text not null check (correct_label in ('A', 'B', 'C', 'D')),
  explanation text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists question_solutions_set_updated_at on public.question_solutions;
create trigger question_solutions_set_updated_at
  before update on public.question_solutions
  for each row
  execute function public.set_updated_at();

-- 4. Examinations (Topic, Chapter, Subject, and Full Mock configs)
create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) >= 2),
  description text not null default '',
  exam_type text not null
    check (exam_type in ('topic_practice', 'chapter_test', 'subject_test', 'full_mock')),
  pathway_id uuid not null references public.pathways (id) on delete cascade,
  subject_id uuid references public.subjects (id) on delete set null,
  subject_ids uuid[] not null default '{}',
  chapter_id uuid references public.chapters (id) on delete set null,
  topic_id uuid references public.topics (id) on delete set null,
  total_questions integer not null default 10 check (total_questions > 0),
  duration_minutes integer not null default 15 check (duration_minutes > 0),
  marks_per_correct numeric(6,2) not null default 1.00 check (marks_per_correct > 0),
  negative_marks_per_wrong numeric(6,2) not null default 0.25 check (negative_marks_per_wrong >= 0),
  max_marks numeric(8,2) not null default 10.00 check (max_marks > 0),
  is_practice_mode boolean not null default false,
  is_published boolean not null default false,
  available_from timestamptz,
  available_until timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists exams_pathway_published_idx
  on public.exams (pathway_id, is_published, exam_type);

drop trigger if exists exams_set_updated_at on public.exams;
create trigger exams_set_updated_at
  before update on public.exams
  for each row
  execute function public.set_updated_at();

-- 5. Exam Questions Mapping
create table if not exists public.exam_questions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  display_order integer not null default 1,
  created_at timestamptz not null default timezone('utc', now()),
  unique (exam_id, question_id)
);

create index if not exists exam_questions_exam_order_idx
  on public.exam_questions (exam_id, display_order);

create index if not exists exam_questions_question_idx
  on public.exam_questions (question_id);

-- 6. Exam Attempts (Server-authoritative start/expiry and scores)
create table if not exists public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  exam_id uuid references public.exams (id) on delete set null,
  attempt_mode text not null
    check (attempt_mode in ('custom_practice', 'configured_exam')),
  title text not null,
  pathway_id uuid not null references public.pathways (id) on delete cascade,
  subject_id uuid references public.subjects (id) on delete set null,
  chapter_id uuid references public.chapters (id) on delete set null,
  topic_id uuid references public.topics (id) on delete set null,
  status text not null default 'in_progress'
    check (status in ('in_progress', 'submitted', 'expired')),
  total_questions integer not null check (total_questions > 0),
  duration_minutes integer not null check (duration_minutes > 0),
  marks_per_correct numeric(6,2) not null default 1.00 check (marks_per_correct > 0),
  negative_marks_per_wrong numeric(6,2) not null default 0.25 check (negative_marks_per_wrong >= 0),
  max_marks numeric(8,2) not null check (max_marks > 0),
  marks_obtained numeric(8,2) not null default 0,
  correct_count integer not null default 0,
  incorrect_count integer not null default 0,
  unanswered_count integer not null default 0,
  accuracy_percent numeric(5,2) not null default 0,
  started_at timestamptz not null default timezone('utc', now()),
  expires_at timestamptz not null,
  submitted_at timestamptz,
  time_taken_seconds integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists exam_attempts_user_created_idx
  on public.exam_attempts (user_id, created_at desc);

create index if not exists exam_attempts_user_exam_status_idx
  on public.exam_attempts (user_id, exam_id, status);

drop trigger if exists exam_attempts_set_updated_at on public.exam_attempts;
create trigger exam_attempts_set_updated_at
  before update on public.exam_attempts
  for each row
  execute function public.set_updated_at();

-- 7. Attempt Answers (Autosaved student selections + review flags + post-grading marks)
create table if not exists public.attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.exam_attempts (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  display_order integer not null,
  selected_label text check (selected_label in ('A', 'B', 'C', 'D')),
  marked_for_review boolean not null default false,
  is_correct boolean,
  marks_awarded numeric(6,2) not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (attempt_id, question_id)
);

create index if not exists attempt_answers_attempt_order_idx
  on public.attempt_answers (attempt_id, display_order);

create index if not exists attempt_answers_question_idx
  on public.attempt_answers (question_id);

drop trigger if exists attempt_answers_set_updated_at on public.attempt_answers;
create trigger attempt_answers_set_updated_at
  before update on public.attempt_answers
  for each row
  execute function public.set_updated_at();

-- Guard: prevent client requests from setting grading fields directly on attempt_answers
create or replace function public.prevent_client_answer_grading()
returns trigger
language plpgsql
as $$
begin
  if coalesce(current_setting('request.jwt.claim.role', true), '') in ('authenticated', 'anon')
     and current_user <> 'postgres' then
    if new.is_correct is distinct from old.is_correct
       or new.marks_awarded is distinct from old.marks_awarded then
      raise exception 'Scoring fields cannot be modified directly by clients.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists attempt_answers_guard_grading on public.attempt_answers;
create trigger attempt_answers_guard_grading
  before update on public.attempt_answers
  for each row
  execute function public.prevent_client_answer_grading();

-- 8. Server-Side Scoring & Finalization Function (Atomic, Idempotent, Expiry-Aware)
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

  -- Idempotent guard against duplicate submissions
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

  return v_attempt;
end;
$$;

grant execute on function public.finalize_exam_attempt(uuid) to authenticated;

-- 9. Enable Row Level Security
alter table public.questions enable row level security;
alter table public.question_options enable row level security;
alter table public.question_solutions enable row level security;
alter table public.exams enable row level security;
alter table public.exam_questions enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.attempt_answers enable row level security;

-- Questions RLS
drop policy if exists "Students can read published non-archived questions" on public.questions;
create policy "Students can read published non-archived questions"
  on public.questions
  for select
  to authenticated
  using (is_published = true and is_archived = false);

drop policy if exists "Admins can manage all questions" on public.questions;
create policy "Admins can manage all questions"
  on public.questions
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Question Options RLS
drop policy if exists "Students can read options of published questions" on public.question_options;
create policy "Students can read options of published questions"
  on public.question_options
  for select
  to authenticated
  using (
    exists (
      select 1 from public.questions q
      where q.id = question_id
        and q.is_published = true
        and q.is_archived = false
    )
  );

drop policy if exists "Admins can manage all question options" on public.question_options;
create policy "Admins can manage all question options"
  on public.question_options
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Question Solutions RLS (CRITICAL: Released ONLY after attempt submission/expiry)
drop policy if exists "Students can read solutions only after finalizing an attempt" on public.question_solutions;
create policy "Students can read solutions only after finalizing an attempt"
  on public.question_solutions
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.attempt_answers aa
      join public.exam_attempts ea on ea.id = aa.attempt_id
      where aa.question_id = question_solutions.question_id
        and ea.user_id = (select auth.uid())
        and ea.status in ('submitted', 'expired')
    )
  );

drop policy if exists "Admins can manage all question solutions" on public.question_solutions;
create policy "Admins can manage all question solutions"
  on public.question_solutions
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Exams RLS
drop policy if exists "Students can read published exams" on public.exams;
create policy "Students can read published exams"
  on public.exams
  for select
  to authenticated
  using (
    is_published = true
    and (available_from is null or available_from <= timezone('utc', now()))
    and (available_until is null or available_until >= timezone('utc', now()))
  );

drop policy if exists "Admins can manage all exams" on public.exams;
create policy "Admins can manage all exams"
  on public.exams
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Exam Questions RLS
drop policy if exists "Students can read questions of published exams" on public.exam_questions;
create policy "Students can read questions of published exams"
  on public.exam_questions
  for select
  to authenticated
  using (
    exists (
      select 1 from public.exams e
      where e.id = exam_id and e.is_published = true
    )
  );

drop policy if exists "Admins can manage exam questions" on public.exam_questions;
create policy "Admins can manage exam questions"
  on public.exam_questions
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Exam Attempts RLS (Students can create & read own attempts; updates happen only via finalize_exam_attempt RPC)
drop policy if exists "Students can read own attempts" on public.exam_attempts;
create policy "Students can read own attempts"
  on public.exam_attempts
  for select
  to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

drop policy if exists "Students can start own attempts" on public.exam_attempts;
create policy "Students can start own attempts"
  on public.exam_attempts
  for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and status = 'in_progress'
    and marks_obtained = 0
    and correct_count = 0
    and incorrect_count = 0
  );

-- Attempt Answers RLS
drop policy if exists "Students can read own attempt answers" on public.attempt_answers;
create policy "Students can read own attempt answers"
  on public.attempt_answers
  for select
  to authenticated
  using (
    exists (
      select 1 from public.exam_attempts ea
      where ea.id = attempt_id
        and (ea.user_id = (select auth.uid()) or (select public.is_admin()))
    )
  );

drop policy if exists "Students can initialize own attempt answers" on public.attempt_answers;
create policy "Students can initialize own attempt answers"
  on public.attempt_answers
  for insert
  to authenticated
  with check (
    is_correct is null
    and marks_awarded = 0
    and exists (
      select 1 from public.exam_attempts ea
      where ea.id = attempt_id
        and ea.user_id = (select auth.uid())
        and ea.status = 'in_progress'
    )
  );

drop policy if exists "Students can autosave answers while attempt is active" on public.attempt_answers;
create policy "Students can autosave answers while attempt is active"
  on public.attempt_answers
  for update
  to authenticated
  using (
    exists (
      select 1 from public.exam_attempts ea
      where ea.id = attempt_id
        and ea.user_id = (select auth.uid())
        and ea.status = 'in_progress'
        and timezone('utc', now()) <= ea.expires_at + interval '10 seconds'
    )
  )
  with check (
    is_correct is null
    and marks_awarded = 0
    and exists (
      select 1 from public.exam_attempts ea
      where ea.id = attempt_id
        and ea.user_id = (select auth.uid())
        and ea.status = 'in_progress'
        and timezone('utc', now()) <= ea.expires_at + interval '10 seconds'
    )
  );

-- 10. Storage bucket for question diagram images (admin-only write)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'question-images',
  'question-images',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do nothing;

drop policy if exists "Question images are publicly readable" on storage.objects;
create policy "Question images are publicly readable"
  on storage.objects
  for select
  using (bucket_id = 'question-images');

drop policy if exists "Admins can upload question images" on storage.objects;
create policy "Admins can upload question images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'question-images' and (select public.is_admin()));

drop policy if exists "Admins can delete question images" on storage.objects;
create policy "Admins can delete question images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'question-images' and (select public.is_admin()));

-- 11. Seed Clearly Labelled Original Sample Questions & Sample Exams (Idempotent)
do $$
declare
  v_cee_id uuid;
  v_neb_id uuid;
  v_prc_id uuid;
  v_phy_id uuid;
  v_chem_id uuid;
  v_bio_id uuid;
  v_mat_id uuid;
  v_neb_phy_id uuid;
  v_prc_sub_id uuid;
  v_q_id uuid;
  v_exam_id uuid;
  v_q_ids uuid[] := '{}';
begin
  select id into v_cee_id from public.pathways where slug = 'cee-mecee-bl';
  select id into v_neb_id from public.pathways where slug = 'neb-pcb';
  select id into v_prc_id from public.pathways where slug = 'prc';

  if v_cee_id is not null and not exists (select 1 from public.questions) then
    select id into v_phy_id from public.subjects where pathway_id = v_cee_id and slug = 'physics' limit 1;
    select id into v_chem_id from public.subjects where pathway_id = v_cee_id and slug = 'chemistry' limit 1;
    select id into v_bio_id from public.subjects where pathway_id = v_cee_id and slug = 'biology' limit 1;
    select id into v_mat_id from public.subjects where pathway_id = v_cee_id and slug = 'mat' limit 1;

    -- Sample Physics Q1
    if v_phy_id is not null then
      insert into public.questions (pathway_id, subject_id, question_text, difficulty, marks, negative_marks, is_published)
      values (
        v_cee_id,
        v_phy_id,
        '[Sample Question] A particle moves from rest with constant acceleration $a = 2\text{ m/s}^2$. What distance $s$ does it cover in $t = 5\text{ s}$?',
        'easy', 1.00, 0.25, true
      ) returning id into v_q_id;
      v_q_ids := array_append(v_q_ids, v_q_id);
      insert into public.question_options (question_id, option_label, option_text, display_order) values
        (v_q_id, 'A', '$10\text{ m}$', 1),
        (v_q_id, 'B', '$20\text{ m}$', 2),
        (v_q_id, 'C', '$25\text{ m}$', 3),
        (v_q_id, 'D', '$50\text{ m}$', 4);
      insert into public.question_solutions (question_id, correct_label, explanation) values
        (v_q_id, 'C', 'Using $s = ut + \frac{1}{2}at^2$ with $u = 0$, $s = \frac{1}{2}(2)(5^2) = 25\text{ m}$.');

      -- Sample Physics Q2
      insert into public.questions (pathway_id, subject_id, question_text, difficulty, marks, negative_marks, is_published)
      values (
        v_cee_id,
        v_phy_id,
        '[Sample Question] What is the dimensional formula of kinetic energy $K = \frac{1}{2}mv^2$?',
        'medium', 1.00, 0.25, true
      ) returning id into v_q_id;
      v_q_ids := array_append(v_q_ids, v_q_id);
      insert into public.question_options (question_id, option_label, option_text, display_order) values
        (v_q_id, 'A', '$[\text{M}^1\text{L}^1\text{T}^{-2}]$', 1),
        (v_q_id, 'B', '$[\text{M}^1\text{L}^2\text{T}^{-2}]$', 2),
        (v_q_id, 'C', '$[\text{M}^1\text{L}^2\text{T}^{-1}]$', 3),
        (v_q_id, 'D', '$[\text{M}^2\text{L}^1\text{T}^{-2}]$', 4);
      insert into public.question_solutions (question_id, correct_label, explanation) values
        (v_q_id, 'B', 'Mass has dimension $[\text{M}]$ and velocity squared has $[\text{L}\text{T}^{-1}]^2 = [\text{L}^2\text{T}^{-2}]$, giving $[\text{M}^1\text{L}^2\text{T}^{-2}]$.');
    end if;

    -- Sample Chemistry Q1 & Q2
    if v_chem_id is not null then
      insert into public.questions (pathway_id, subject_id, question_text, difficulty, marks, negative_marks, is_published)
      values (
        v_cee_id,
        v_chem_id,
        '[Sample Question] What is the $\text{pH}$ of a $0.001\text{ M}$ aqueous $\ce{HCl}$ solution at $25^\circ\text{C}$ assuming complete dissociation?',
        'easy', 1.00, 0.25, true
      ) returning id into v_q_id;
      v_q_ids := array_append(v_q_ids, v_q_id);
      insert into public.question_options (question_id, option_label, option_text, display_order) values
        (v_q_id, 'A', '$1$', 1),
        (v_q_id, 'B', '$2$', 2),
        (v_q_id, 'C', '$3$', 3),
        (v_q_id, 'D', '$4$', 4);
      insert into public.question_solutions (question_id, correct_label, explanation) values
        (v_q_id, 'C', 'Since $[\text{H}^+] = 10^{-3}\text{ M}$, $\text{pH} = -\log_{10}(10^{-3}) = 3$.');

      insert into public.questions (pathway_id, subject_id, question_text, difficulty, marks, negative_marks, is_published)
      values (
        v_cee_id,
        v_chem_id,
        '[Sample Question] In the reaction $\ce{2H2 + O2 -> 2H2O}$, how many moles of $\ce{O2}$ are required to react completely with $4\text{ mol}$ of $\ce{H2}$?',
        'medium', 1.00, 0.25, true
      ) returning id into v_q_id;
      v_q_ids := array_append(v_q_ids, v_q_id);
      insert into public.question_options (question_id, option_label, option_text, display_order) values
        (v_q_id, 'A', '$1\text{ mol}$', 1),
        (v_q_id, 'B', '$2\text{ mol}$', 2),
        (v_q_id, 'C', '$4\text{ mol}$', 3),
        (v_q_id, 'D', '$8\text{ mol}$', 4);
      insert into public.question_solutions (question_id, correct_label, explanation) values
        (v_q_id, 'B', 'The balanced equation requires $1\text{ mol}$ of $\ce{O2}$ per $2\text{ mol}$ of $\ce{H2}$, so $4\text{ mol}$ of $\ce{H2}$ reacts with $2\text{ mol}$ of $\ce{O2}$.');
    end if;

    -- Sample Biology Q1 & Q2
    if v_bio_id is not null then
      insert into public.questions (pathway_id, subject_id, question_text, difficulty, marks, negative_marks, is_published)
      values (
        v_cee_id,
        v_bio_id,
        '[Sample Question] Which eukaryotic organelle is primarily responsible for oxidative phosphorylation and $\text{ATP}$ synthesis?',
        'easy', 1.00, 0.25, true
      ) returning id into v_q_id;
      v_q_ids := array_append(v_q_ids, v_q_id);
      insert into public.question_options (question_id, option_label, option_text, display_order) values
        (v_q_id, 'A', 'Golgi apparatus', 1),
        (v_q_id, 'B', 'Mitochondrion', 2),
        (v_q_id, 'C', 'Lysosome', 3),
        (v_q_id, 'D', 'Peroxisome', 4);
      insert into public.question_solutions (question_id, correct_label, explanation) values
        (v_q_id, 'B', 'Mitochondria house the electron transport chain and ATP synthase along the inner mitochondrial membrane.');
    end if;

    -- Sample MAT Q1
    if v_mat_id is not null then
      insert into public.questions (pathway_id, subject_id, question_text, difficulty, marks, negative_marks, is_published)
      values (
        v_cee_id,
        v_mat_id,
        '[Sample Question] Find the next term in the sequence: $2, 6, 12, 20, 30, \dots$',
        'medium', 1.00, 0.25, true
      ) returning id into v_q_id;
      v_q_ids := array_append(v_q_ids, v_q_id);
      insert into public.question_options (question_id, option_label, option_text, display_order) values
        (v_q_id, 'A', '$38$', 1),
        (v_q_id, 'B', '$40$', 2),
        (v_q_id, 'C', '$42$', 3),
        (v_q_id, 'D', '$44$', 4);
      insert into public.question_solutions (question_id, correct_label, explanation) values
        (v_q_id, 'C', 'Differences increase by $2$ each step ($+4, +6, +8, +10, +12$), so $30 + 12 = 42$ (also $n(n+1)$ for $n=6$).');
    end if;

    -- Seed a Sample CEE Mini Mock Exam
    if array_length(v_q_ids, 1) >= 4 then
      insert into public.exams (
        title, description, exam_type, pathway_id, total_questions, duration_minutes,
        marks_per_correct, negative_marks_per_wrong, max_marks, is_practice_mode, is_published
      ) values (
        'Sample CEE Mini Mock Test',
        'Original sample multi-subject mock examination (+1 for correct, -0.25 for incorrect) for testing timed exam navigation and scoring.',
        'full_mock',
        v_cee_id,
        array_length(v_q_ids, 1),
        10,
        1.00,
        0.25,
        array_length(v_q_ids, 1)::numeric,
        false,
        true
      ) returning id into v_exam_id;

      for i in 1..array_length(v_q_ids, 1) loop
        insert into public.exam_questions (exam_id, question_id, display_order)
        values (v_exam_id, v_q_ids[i], i);
      end loop;
    end if;
  end if;

  -- Seed 1 sample question for NEB & PRC so all 3 pathways work out of the box
  if v_neb_id is not null and not exists (select 1 from public.questions where pathway_id = v_neb_id) then
    select id into v_neb_phy_id from public.subjects where pathway_id = v_neb_id and slug = 'physics' limit 1;
    if v_neb_phy_id is not null then
      insert into public.questions (pathway_id, subject_id, question_text, difficulty, marks, negative_marks, is_published)
      values (
        v_neb_id,
        v_neb_phy_id,
        '[Sample NEB Question] Which SI unit measures thermodynamic temperature?',
        'easy', 1.00, 0.00, true
      ) returning id into v_q_id;
      insert into public.question_options (question_id, option_label, option_text, display_order) values
        (v_q_id, 'A', 'Celsius ($^\circ\text{C}$)', 1),
        (v_q_id, 'B', 'Kelvin ($\text{K}$)', 2),
        (v_q_id, 'C', 'Fahrenheit ($^\circ\text{F}$)', 3),
        (v_q_id, 'D', 'Joule ($\text{J}$)', 4);
      insert into public.question_solutions (question_id, correct_label, explanation) values
        (v_q_id, 'B', 'Kelvin ($\text{K}$) is the SI base unit of thermodynamic temperature.');
    end if;
  end if;

  if v_prc_id is not null and not exists (select 1 from public.questions where pathway_id = v_prc_id) then
    select id into v_prc_sub_id from public.subjects where pathway_id = v_prc_id limit 1;
    if v_prc_sub_id is not null then
      insert into public.questions (pathway_id, subject_id, question_text, difficulty, marks, negative_marks, is_published)
      values (
        v_prc_id,
        v_prc_sub_id,
        '[Sample PRC Question] What is the molar mass of water ($\ce{H2O}$) given $H = 1\text{ g/mol}$ and $O = 16\text{ g/mol}$?',
        'easy', 1.00, 0.00, true
      ) returning id into v_q_id;
      insert into public.question_options (question_id, option_label, option_text, display_order) values
        (v_q_id, 'A', '$16\text{ g/mol}$', 1),
        (v_q_id, 'B', '$17\text{ g/mol}$', 2),
        (v_q_id, 'C', '$18\text{ g/mol}$', 3),
        (v_q_id, 'D', '$20\text{ g/mol}$', 4);
      insert into public.question_solutions (question_id, correct_label, explanation) values
        (v_q_id, 'C', '$2(1) + 16 = 18\text{ g/mol}$.');
    end if;
  end if;
end $$;
