-- CEE Nepal - Admin Content Upload & Management Migration
-- Extends lesson_resources for Study Materials, adds verification/source/year/class to questions,
-- and adds student question_bookmarks without duplicating tables.

-- 1. Extend public.lesson_resources into unified Study Materials table
alter table public.lesson_resources
  alter column lesson_id drop not null,
  add column if not exists pathway_id uuid references public.pathways (id) on delete cascade,
  add column if not exists level_id uuid references public.program_levels (id) on delete set null,
  add column if not exists subject_id uuid references public.subjects (id) on delete cascade,
  add column if not exists chapter_id uuid references public.chapters (id) on delete set null,
  add column if not exists topic_id uuid references public.topics (id) on delete set null,
  add column if not exists description text not null default '',
  add column if not exists source text not null default '',
  add column if not exists author text not null default '',
  add column if not exists uploaded_by uuid references public.profiles (id) on delete set null;

-- Backfill hierarchy IDs for any existing lesson-linked PDFs
update public.lesson_resources r
set
  topic_id = coalesce(r.topic_id, l.topic_id),
  chapter_id = coalesce(r.chapter_id, t.chapter_id),
  subject_id = coalesce(r.subject_id, c.subject_id),
  level_id = coalesce(r.level_id, s.level_id),
  pathway_id = coalesce(r.pathway_id, s.pathway_id)
from public.lessons l
join public.topics t on t.id = l.topic_id
join public.chapters c on c.id = t.chapter_id
join public.subjects s on s.id = c.subject_id
where r.lesson_id = l.id
  and (r.pathway_id is null or r.subject_id is null);

create index if not exists lesson_resources_hierarchy_idx
  on public.lesson_resources (pathway_id, subject_id, chapter_id, is_published);

create index if not exists lesson_resources_created_idx
  on public.lesson_resources (created_at desc);

-- Non-recursive accessibility helper supporting both lesson-attached & hierarchy-attached PDFs
create or replace function public.is_study_material_accessible(
  p_lesson_id uuid,
  p_pathway_id uuid,
  p_level_id uuid,
  p_subject_id uuid,
  p_chapter_id uuid,
  p_topic_id uuid
)
returns boolean
language sql
stable
set search_path = public
as $$
  select case
    when p_lesson_id is not null then public.is_lesson_published(p_lesson_id)
    else (
      p_pathway_id is not null
      and p_subject_id is not null
      and exists (
        select 1
        from public.pathways p
        join public.subjects s on s.id = p_subject_id and s.pathway_id = p.id
        left join public.program_levels lv on lv.id = coalesce(p_level_id, s.level_id)
        left join public.chapters c on c.id = p_chapter_id and c.subject_id = s.id
        left join public.topics t on t.id = p_topic_id and t.chapter_id = c.id
        where p.id = p_pathway_id
          and p.is_published = true
          and s.is_published = true
          and (coalesce(p_level_id, s.level_id) is null or lv.is_published = true)
          and (p_chapter_id is null or (c.id is not null and c.is_published = true))
          and (p_topic_id is null or (t.id is not null and t.is_published = true))
      )
    )
  end;
$$;

drop policy if exists "Authenticated students can read published lesson resources" on public.lesson_resources;
create policy "Authenticated students can read published lesson resources"
  on public.lesson_resources
  for select
  to authenticated
  using (
    is_published = true
    and public.is_study_material_accessible(
      lesson_id,
      pathway_id,
      level_id,
      subject_id,
      chapter_id,
      topic_id
    )
  );

drop policy if exists "Authenticated students can read published lesson PDFs" on storage.objects;
create policy "Authenticated students can read published lesson PDFs"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'lesson-resources'
    and (
      (select public.is_admin())
      or exists (
        select 1
        from public.lesson_resources r
        where r.storage_path = name
          and r.is_published = true
          and public.is_study_material_accessible(
            r.lesson_id,
            r.pathway_id,
            r.level_id,
            r.subject_id,
            r.chapter_id,
            r.topic_id
          )
      )
    )
  );

-- 2. Extend public.questions with class/level, source, year, and verification workflow
alter table public.questions
  add column if not exists level_id uuid references public.program_levels (id) on delete set null,
  add column if not exists source text not null default '',
  add column if not exists source_year integer check (source_year is null or source_year between 1980 and 2100),
  add column if not exists is_verified boolean not null default false,
  add column if not exists verified_at timestamptz,
  add column if not exists verified_by uuid references public.profiles (id) on delete set null;

-- Preserve existing seeded sample published questions as verified
update public.questions
set
  is_verified = true,
  verified_at = coalesce(verified_at, created_at)
where is_published = true
  and is_verified = false;

-- Auto-populate level_id for existing questions from their subject
update public.questions q
set level_id = s.level_id
from public.subjects s
where q.subject_id = s.id
  and q.level_id is null
  and s.level_id is not null;

-- Enforce at database level: unverified questions can never be published
alter table public.questions
  drop constraint if exists questions_publish_requires_verified;
alter table public.questions
  add constraint questions_publish_requires_verified
  check (not is_published or is_verified);

create index if not exists questions_verified_status_idx
  on public.questions (is_verified, is_published, is_archived, created_at desc);

drop policy if exists "Students can read published non-archived questions" on public.questions;
create policy "Students can read published non-archived questions"
  on public.questions
  for select
  to authenticated
  using (
    is_published = true
    and is_archived = false
    and is_verified = true
  );

-- 3. Student Question Bookmarks (strictly per-student RLS)
create table if not exists public.question_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, question_id)
);

create index if not exists question_bookmarks_user_created_idx
  on public.question_bookmarks (user_id, created_at desc);

create index if not exists question_bookmarks_question_idx
  on public.question_bookmarks (question_id);

alter table public.question_bookmarks enable row level security;

drop policy if exists "Students can read own question bookmarks" on public.question_bookmarks;
create policy "Students can read own question bookmarks"
  on public.question_bookmarks
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Students can insert own question bookmarks" on public.question_bookmarks;
create policy "Students can insert own question bookmarks"
  on public.question_bookmarks
  for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.questions q
      where q.id = question_id
        and q.is_published = true
        and q.is_archived = false
    )
  );

drop policy if exists "Students can delete own question bookmarks" on public.question_bookmarks;
create policy "Students can delete own question bookmarks"
  on public.question_bookmarks
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
