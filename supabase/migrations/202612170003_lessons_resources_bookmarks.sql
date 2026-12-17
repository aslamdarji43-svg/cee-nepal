-- CEE Nepal - Milestone 4 Migration: Lessons, Private PDF Resources, Lesson Progress & Bookmarks
-- Run after 202612170001_initial_auth_profiles.sql and 202612170002_curriculum_and_progress.sql.

-- 1. Lessons (multiple lessons per topic)
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics (id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(trim(title)) >= 2),
  description text not null default '',
  written_content text not null default '',
  video_url text,
  duration_minutes integer check (duration_minutes is null or duration_minutes > 0),
  display_order integer not null default 1,
  is_published boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (topic_id, slug)
);

create index if not exists lessons_topic_order_idx
  on public.lessons (topic_id, display_order);

create index if not exists lessons_published_topic_idx
  on public.lessons (is_published, topic_id);

drop trigger if exists lessons_set_updated_at on public.lessons;
create trigger lessons_set_updated_at
  before update on public.lessons
  for each row
  execute function public.set_updated_at();

-- 2. Lesson Resources (PDF notes, summaries, formula sheets, revision guides)
create table if not exists public.lesson_resources (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 2),
  resource_type text not null default 'pdf_notes'
    check (resource_type in ('pdf_notes', 'chapter_summary', 'formula_sheet', 'revision_material', 'other')),
  storage_path text not null,
  file_name text not null,
  file_size_bytes bigint not null check (file_size_bytes > 0 and file_size_bytes <= 20971520),
  mime_type text not null default 'application/pdf' check (mime_type = 'application/pdf'),
  is_published boolean not null default true,
  display_order integer not null default 1,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists lesson_resources_lesson_order_idx
  on public.lesson_resources (lesson_id, display_order);

create index if not exists lesson_resources_storage_path_idx
  on public.lesson_resources (storage_path);

drop trigger if exists lesson_resources_set_updated_at on public.lesson_resources;
create trigger lesson_resources_set_updated_at
  before update on public.lesson_resources
  for each row
  execute function public.set_updated_at();

-- 3. Student Lesson Progress (unique per student + lesson)
create table if not exists public.student_lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  pathway_id uuid not null references public.pathways (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  chapter_id uuid not null references public.chapters (id) on delete cascade,
  topic_id uuid not null references public.topics (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  status text not null default 'in_progress'
    check (status in ('in_progress', 'completed')),
  last_accessed_at timestamptz not null default timezone('utc', now()),
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, lesson_id)
);

create index if not exists student_lesson_progress_user_last_idx
  on public.student_lesson_progress (user_id, last_accessed_at desc);

create index if not exists student_lesson_progress_user_pathway_idx
  on public.student_lesson_progress (user_id, pathway_id, status);

create index if not exists student_lesson_progress_lesson_idx
  on public.student_lesson_progress (lesson_id);

drop trigger if exists student_lesson_progress_set_updated_at on public.student_lesson_progress;
create trigger student_lesson_progress_set_updated_at
  before update on public.student_lesson_progress
  for each row
  execute function public.set_updated_at();

-- 4. Student Lesson Bookmarks (unique per student + lesson)
create table if not exists public.lesson_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, lesson_id)
);

create index if not exists lesson_bookmarks_user_created_idx
  on public.lesson_bookmarks (user_id, created_at desc);

create index if not exists lesson_bookmarks_lesson_idx
  on public.lesson_bookmarks (lesson_id);

-- 5. Helper function to verify whether a lesson is fully published up the hierarchy
create or replace function public.is_lesson_published(target_lesson_id uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.lessons l
    join public.topics t on t.id = l.topic_id
    join public.chapters c on c.id = t.chapter_id
    join public.subjects s on s.id = c.subject_id
    join public.pathways p on p.id = s.pathway_id
    where l.id = target_lesson_id
      and l.is_published = true
      and t.is_published = true
      and c.is_published = true
      and s.is_published = true
      and p.is_published = true
  );
$$;

-- 6. Enable Row Level Security
alter table public.lessons enable row level security;
alter table public.lesson_resources enable row level security;
alter table public.student_lesson_progress enable row level security;
alter table public.lesson_bookmarks enable row level security;

-- Lessons RLS
drop policy if exists "Anyone can read published lessons" on public.lessons;
create policy "Anyone can read published lessons"
  on public.lessons
  for select
  to anon, authenticated
  using (public.is_lesson_published(id));

drop policy if exists "Admins can read all lessons" on public.lessons;
create policy "Admins can read all lessons"
  on public.lessons
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert lessons" on public.lessons;
create policy "Admins can insert lessons"
  on public.lessons
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update lessons" on public.lessons;
create policy "Admins can update lessons"
  on public.lessons
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete lessons" on public.lessons;
create policy "Admins can delete lessons"
  on public.lessons
  for delete
  to authenticated
  using ((select public.is_admin()));

-- Lesson Resources RLS
drop policy if exists "Authenticated students can read published lesson resources" on public.lesson_resources;
create policy "Authenticated students can read published lesson resources"
  on public.lesson_resources
  for select
  to authenticated
  using (
    is_published = true
    and public.is_lesson_published(lesson_id)
  );

drop policy if exists "Admins can read all lesson resources" on public.lesson_resources;
create policy "Admins can read all lesson resources"
  on public.lesson_resources
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert lesson resources" on public.lesson_resources;
create policy "Admins can insert lesson resources"
  on public.lesson_resources
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update lesson resources" on public.lesson_resources;
create policy "Admins can update lesson resources"
  on public.lesson_resources
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete lesson resources" on public.lesson_resources;
create policy "Admins can delete lesson resources"
  on public.lesson_resources
  for delete
  to authenticated
  using ((select public.is_admin()));

-- Student Lesson Progress RLS
drop policy if exists "Students can read own lesson progress" on public.student_lesson_progress;
create policy "Students can read own lesson progress"
  on public.student_lesson_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

drop policy if exists "Students can insert own lesson progress" on public.student_lesson_progress;
create policy "Students can insert own lesson progress"
  on public.student_lesson_progress
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students can update own lesson progress" on public.student_lesson_progress;
create policy "Students can update own lesson progress"
  on public.student_lesson_progress
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students can delete own lesson progress" on public.student_lesson_progress;
create policy "Students can delete own lesson progress"
  on public.student_lesson_progress
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Lesson Bookmarks RLS
drop policy if exists "Students can read own bookmarks" on public.lesson_bookmarks;
create policy "Students can read own bookmarks"
  on public.lesson_bookmarks
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Students can insert own bookmarks" on public.lesson_bookmarks;
create policy "Students can insert own bookmarks"
  on public.lesson_bookmarks
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students can delete own bookmarks" on public.lesson_bookmarks;
create policy "Students can delete own bookmarks"
  on public.lesson_bookmarks
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 7. Private Storage Bucket for PDF Resources (20 MB limit, PDF only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lesson-resources', 'lesson-resources', false, 20971520, array['application/pdf'])
on conflict (id) do update
set
  public = false,
  file_size_limit = 20971520,
  allowed_mime_types = array['application/pdf'];

drop policy if exists "Admins can upload lesson resource PDFs" on storage.objects;
create policy "Admins can upload lesson resource PDFs"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'lesson-resources'
    and (select public.is_admin())
  );

drop policy if exists "Admins can update lesson resource PDFs" on storage.objects;
create policy "Admins can update lesson resource PDFs"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'lesson-resources'
    and (select public.is_admin())
  );

drop policy if exists "Admins can delete lesson resource PDFs" on storage.objects;
create policy "Admins can delete lesson resource PDFs"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'lesson-resources'
    and (select public.is_admin())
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
          and public.is_lesson_published(r.lesson_id)
      )
    )
  );

-- 8. Seed sample starter lessons for existing sample topics (Idempotent)
insert into public.lessons (topic_id, slug, title, description, written_content, duration_minutes, display_order, is_published)
select
  t.id,
  'sample-lesson-1',
  'Sample Lesson: Introduction & Key Concepts',
  'Sample starter lesson connected to ' || t.title || '. Replace with verified study material in Admin Curriculum Manager.',
  E'Overview\nThis is a clearly labelled sample lesson created during Milestone 4 setup so you can explore the CEE Nepal lesson interface.\n\nKey Study Points\n• Use the sidebar to switch between lessons and chapters.\n• Watch the embedded lesson video when attached by an instructor.\n• Download attached PDF notes, formula sheets, or chapter summaries below.\n• Click "Mark Lesson Completed" to save your progress and bookmark lessons for quick revision.',
  coalesce(t.estimated_minutes, 15),
  1,
  true
from public.topics t
where not exists (
  select 1 from public.lessons l where l.topic_id = t.id
);
